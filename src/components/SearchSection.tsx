import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, ArrowRight, MessageCircle, FileText, AlertTriangle, CheckCircle2, History, Sparkles } from 'lucide-react';
import marketData from '../data/marketData.json';

const QUICK_TAGS = ["L200", "Rexton", "Grand Cherokee", "Navara", "Hilux", "Terrano"];

export const SearchSection = () => {
    const [query, setQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Derived Data for quick lookups
    const derivedData = useMemo(() => {
        // Safe access in case json is weird, though we just verified it
        const supported = (marketData.supportedBrands || []).map(b => b.toLowerCase());
        const unsupported = Object.keys(marketData.compatibilityMap || {}).map(b => b.toLowerCase());
        const commonParts = (marketData.commonParts || []).map(p => p.toLowerCase());

        // All Models Flattened map: "model" -> "brand"
        const modelMap = new Map<string, { brand: string, supported: boolean }>();

        if (marketData.models) {
            Object.entries(marketData.models).forEach(([brand, models]) => {
                const isSupported = supported.includes(brand.toLowerCase());
                (models as string[]).forEach(m => {
                    modelMap.set(m.toLowerCase(), { brand, supported: isSupported });
                });
            });
        }

        return { supported, unsupported, commonParts, modelMap };
    }, []);

    // Generate Suggestions based on input (Massive Data)
    const suggestions = useMemo(() => {
        if (!query || query.length < 2) return [];

        const lowerQuery = query.toLowerCase();
        let matches: string[] = [];

        // 1. Match against Models (Highest Priority)
        for (const [modelName, info] of derivedData.modelMap.entries()) {
            if (modelName.includes(lowerQuery) && !matches.includes(info.brand + ' ' + modelName)) {
                // Beautify: Capitalize model
                const displayModel = modelName.charAt(0).toUpperCase() + modelName.slice(1);
                matches.push(`${info.brand} ${displayModel}`);
            }
            if (matches.length >= 3) break; // Limit model matches
        }

        // 2. Match against Brands (Supported & Unsupported)
        const allBrands = [...marketData.supportedBrands, ...Object.keys(marketData.compatibilityMap || {})];
        allBrands.forEach(b => {
            if (b.toLowerCase().includes(lowerQuery) && !matches.includes(b)) {
                matches.push(b);
            }
        });

        // 3. Match against Parts
        marketData.commonParts.forEach(part => {
            if (part.toLowerCase().includes(lowerQuery)) {
                if (!matches.includes(part)) matches.push(part);

                // Contextual Suggestion: Part + Top Supported Model or Part + Current Query matches
                // If they typed a brand, suggest Part + Brand
                const foundBrand = allBrands.find(b => lowerQuery.includes(b.toLowerCase()));
                if (foundBrand) {
                    const combo = `${part} ${foundBrand}`;
                    if (!matches.includes(combo)) matches.push(combo);
                }
            }
        });

        return matches.slice(0, 5);
    }, [query, derivedData]);

    // ADVANCED LOGIC: Intent Parsing & Conflict Resolution
    const analysis = useMemo(() => {
        if (!query || query.length < 3) return null;
        const lowerQuery = query.toLowerCase();

        // Identify Entities
        // Check Brands
        const foundSupportedBrand = derivedData.supported.find(b => lowerQuery.includes(b));
        const foundUnsupportedBrand = derivedData.unsupported.find(b => lowerQuery.includes(b));
        const anyGenericBrand = foundSupportedBrand || foundUnsupportedBrand;

        // Check Models
        let foundModelInfo = null;
        let foundModelName = "";

        // Iterating map for model match
        for (const [modelName, info] of derivedData.modelMap.entries()) {
            if (lowerQuery.includes(modelName)) {
                foundModelInfo = info;
                foundModelName = modelName;
                break;
            }
        }

        const foundPart = marketData.commonParts.find(part => lowerQuery.includes(part.toLowerCase()));
        // Note: foundPart variable from raw list for display capitalization, but comparison needs casing if strictly matching?
        // Actually let's just use the raw string if flexible lookup

        // Construct Messaging
        let status: 'success' | 'warning' | 'neutral' = 'neutral';
        let title = `Resultado para "${query}"`;
        let message = "Consulta entrega de 2 a 3 días o importación.";

        // Logic Tree

        // 1. BRAND / MODEL MISMATCH CHECK (User says "Mitsubishi Yaris")
        if (anyGenericBrand && foundModelInfo && foundModelInfo.brand.toLowerCase() !== anyGenericBrand.toLowerCase()) {
            // Mismatch Detected
            const queriedBrand = anyGenericBrand.toUpperCase(); // The brand user TYPED
            const realBrand = foundModelInfo.brand.toUpperCase(); // The brand the model ACTUALLY belongs to
            const modelDisplay = foundModelName.charAt(0).toUpperCase() + foundModelName.slice(1);

            status = 'warning'; // Default to warning for confusion
            title = `¿Buscas repuestos para ${modelDisplay}?`;

            if (foundModelInfo.supported) {
                // The model is actually supported (e.g. user typed "Toyota L200")
                status = 'success';
                message = `Ojo: El **${modelDisplay}** es de **${realBrand}** (No ${queriedBrand}), y ¡SÍ trabajamos esa marca! Cotiza con confianza.`;
            } else {
                // The model is NOT supported (e.g. "Mitsubishi Yaris")
                message = `Trabajamos con **${queriedBrand}**, pero el **${modelDisplay}** es un modelo de **${realBrand}** (Marca que NO trabajamos).`;
            }

        }
        // 2. STANDARD SUCCESS (Supported Brand or Supported Model detected)
        else if (foundSupportedBrand || (foundModelInfo && foundModelInfo.supported)) {
            status = 'success';
            const brandName = (foundSupportedBrand || foundModelInfo?.brand || "").toUpperCase();
            const partName = foundPart ? foundPart : "Repuestos";

            title = `¡Excelente! Tenemos cobertura para ${brandName}`;
            message = `Especialistas en ${brandName}. Cotiza tus ${partName} ahora mismo.`;

            // Sub-case: Brand Conflict (Jeep + Toyota, but no model mismatch)
            if (foundUnsupportedBrand) {
                const badBrand = foundUnsupportedBrand.toUpperCase();
                message = `Cubrimos la línea **${brandName}**. (Nota: No trabajamos ${badBrand}, pero cotiza lo que sí tenemos).`;
            }

        }
        // 3. UNSUPPORTED (Unsupported Brand or Model detected)
        else if (foundUnsupportedBrand || (foundModelInfo && !foundModelInfo.supported)) {
            status = 'warning';
            const brandName = (foundUnsupportedBrand || foundModelInfo?.brand || "").toUpperCase();
            title = `Lo sentimos, no trabajamos ${brandName}`;

            // Custom message from map if available
            // @ts-ignore
            const specificMsg = marketData.compatibilityMap[foundUnsupportedBrand] || marketData.compatibilityMap[foundModelInfo?.brand];

            if (specificMsg) {
                message = specificMsg;
            } else {
                message = `Solo comercializamos Mitsubishi, SsangYong, Jeep, Dodge, Ram, Fiat, Chery, JMC y Omoda. No contamos con repuestos para ${brandName}.`;
            }
        }
        // 4. NEUTRAL (Part only, or gibberish)
        else {
            if (foundPart) {
                status = 'neutral';
                title = `Cotizar ${foundPart}`;
                message = "Indícanos la marca y modelo por WhatsApp para confirmar.";
            }
        }

        return { status, title, message };
    }, [query, derivedData]);

    const handleWhatsApp = (text: string = query) => {
        const url = `https://wa.me/56957191271?text=Hola, busco disponibilidad de: *${text}*.`;
        window.open(url, '_blank');
        setShowSuggestions(false);
    };

    const handleScrollToForm = () => {
        const form = document.getElementById('cotizar-form');
        if (form) form.scrollIntoView({ behavior: 'smooth' });
    };

    const selectSuggestion = (suggestion: string) => {
        setQuery(suggestion);
        setShowSuggestions(false);
    };

    // Close suggestions on click outside
    useEffect(() => {
        const clickHandler = () => setTimeout(() => setShowSuggestions(false), 200);
        window.addEventListener('click', clickHandler);
        return () => window.removeEventListener('click', clickHandler);
    }, []);

    return (
        <div className="w-full max-w-5xl mx-auto px-4 relative z-20 group" onClick={(e) => e.stopPropagation()}>

            {/* Search Input Bar */}
            <div className="relative">
                <div className="bg-white p-3 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex items-center gap-2 border-4 border-white/50 backdrop-blur-sm transition-all relative z-30 transform hover:-translate-y-1 duration-300">
                    <div className={`pl-4 ${analysis?.status === 'success' ? 'text-green-500' : analysis?.status === 'warning' ? 'text-ema-red' : 'text-ema-red'} animate-pulse`}>
                        {analysis?.status === 'warning' ? <AlertTriangle className="w-6 h-6" /> : <Search className="w-6 h-6" />}
                    </div>
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                if (analysis?.status !== 'warning') handleWhatsApp();
                                setShowSuggestions(false);
                            }
                        }}
                        placeholder="Escribe el repuesto... (Ej: Hilux, L200, Pastillas...)"
                        className="flex-1 w-full p-4 text-lg outline-none text-gray-800 placeholder-gray-400 bg-transparent font-medium"
                        autoComplete="off"
                    />
                    {analysis?.status !== 'warning' && (
                        <button
                            onClick={() => handleWhatsApp()}
                            className="bg-ema-red text-white px-8 py-4 rounded-xl font-bold hover:bg-red-800 transition-all hidden sm:flex items-center gap-2 shadow-lg hover:shadow-red-500/30 whitespace-nowrap"
                        >
                            CONSULTAR ENTREGA
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* Predictive Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-40 animate-in fade-in zoom-in-95 duration-200 text-left">
                        <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <Sparkles className="w-3 h-3 text-yellow-500" /> Sugerencias
                        </div>
                        {suggestions.slice(0, 3).map((s, i) => (
                            <div
                                key={i}
                                onClick={() => selectSuggestion(s)}
                                className="px-6 py-3 hover:bg-red-50 cursor-pointer text-gray-700 font-medium flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                            >
                                <History className="w-4 h-4 text-gray-300" />
                                {s}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Tags */}
            {!query && (
                <div className="mt-4 flex flex-wrap gap-2 justify-center animate-in fade-in slide-in-from-top-2">
                    <span className="text-white/80 text-sm font-medium mr-2 self-center drop-shadow-md">Populares:</span>
                    {QUICK_TAGS.map(tag => (
                        <button
                            key={tag}
                            onClick={() => setQuery(tag)}
                            className="bg-white/20 hover:bg-white/40 text-white backdrop-blur-md border border-white/30 px-3 py-1 rounded-full text-sm font-bold transition-all hover:scale-105 shadow-sm"
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            )}

            {/* Dynamic Results Area (Advanced Logic) */}
            {!showSuggestions && query.length > 2 && analysis && (
                <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10">

                    <div className={`p-6 rounded-2xl shadow-xl border-l-8 ${analysis.status === 'success' ? 'border-green-500 bg-white' : analysis.status === 'warning' ? 'border-gray-300 bg-gray-50' : 'border-gray-400 bg-white'} flex flex-col md:flex-row items-center justify-between gap-6 transition-colors`}>

                        {/* Result Message */}
                        <div className="flex items-start gap-4">
                            <div className={`p-4 rounded-full ${analysis.status === 'success' ? 'bg-green-100 text-green-600' : analysis.status === 'warning' ? 'bg-gray-200 text-gray-500' : 'bg-gray-100 text-gray-600'}`}>
                                {analysis.status === 'success' ? <CheckCircle2 className="w-8 h-8" /> : analysis.status === 'warning' ? <AlertTriangle className="w-8 h-8" /> : <Search className="w-8 h-8" />}
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-gray-800 mb-1">
                                    {analysis.title}
                                </h3>
                                <div className="text-gray-500 font-medium whitespace-pre-line">
                                    {analysis.message}
                                </div>
                            </div>
                        </div>

                        {/* Dual Buttons - Hidden if Warning/Unsupported */}
                        {analysis.status !== 'warning' && (
                            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                                <button
                                    onClick={() => handleWhatsApp()}
                                    className={`text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 flex-1 whitespace-nowrap transform hover:-translate-y-1 bg-[#25D366] hover:bg-[#20bd5a]`}
                                >
                                    <MessageCircle className="w-5 h-5 fill-current" />
                                    Consultar x WhatsApp
                                </button>

                                <button
                                    onClick={handleScrollToForm}
                                    className="bg-ema-dark hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 flex-1 whitespace-nowrap transform hover:-translate-y-1"
                                >
                                    <FileText className="w-5 h-5" />
                                    Formulario
                                </button>
                            </div>
                        )}

                    </div>

                </div>
            )}

        </div>
    );
};
