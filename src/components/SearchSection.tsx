import { useState, useMemo, useEffect } from 'react';
import { Search, X, MessageCircle } from 'lucide-react';
import productsData from '../data/products.json';
import { ProductCard } from './ProductCard';

export const SearchSection = () => {
    const [query, setQuery] = useState('');
    const [showNoResultsModal, setShowNoResultsModal] = useState(false);

    // Debounce logic for modal trigger to avoid flashing it while typing
    useEffect(() => {
        if (query && results.length === 0) {
            const timer = setTimeout(() => setShowNoResultsModal(true), 1500); // Show popup after 1.5s of no results
            return () => clearTimeout(timer);
        } else {
            setShowNoResultsModal(false);
        }
    }, [query]); // Add results dependency via useMemo below logic connection

    const results = useMemo(() => {
        if (!query) return [];

        const lowerQuery = query.toLowerCase();
        const allItems: { item: string; category: string }[] = [];

        productsData.forEach(category => {
            if (category.title.toLowerCase().includes(lowerQuery)) {
                category.items.forEach(item => {
                    allItems.push({ item, category: category.title });
                });
                return;
            }
            category.items.forEach(item => {
                if (item.toLowerCase().includes(lowerQuery)) {
                    allItems.push({ item, category: category.title });
                }
            });
        });

        return Array.from(new Set(allItems.map(i => JSON.stringify(i)))).map(s => JSON.parse(s));
    }, [query]);

    // Force modal logic hook connection again if cleaner
    useEffect(() => {
        if (query.length > 2 && results.length === 0) {
            // Simple delay before "giving up" and showing modal
            const timer = setTimeout(() => setShowNoResultsModal(true), 1000);
            return () => clearTimeout(timer);
        } else {
            setShowNoResultsModal(false);
        }
    }, [query, results.length]);


    return (
        <div className="w-full max-w-5xl mx-auto px-4 -mt-10 relative z-20">

            {/* Search Input Bar */}
            <div className="bg-white p-3 rounded-2xl shadow-2xl flex items-center gap-2 border-4 border-white/50 backdrop-blur-sm transform transition-all hover:scale-[1.01]">
                <div className="pl-4 text-ema-red">
                    <Search className="w-6 h-6" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="¿Qué repuesto buscas hoy? (Ej: Filtros, Baterías, Jeep)"
                    className="flex-1 w-full p-4 text-lg outline-none text-gray-800 placeholder-gray-400 bg-transparent font-medium"
                />
                <button className="bg-ema-red text-white px-8 py-4 rounded-xl font-bold hover:bg-red-800 transition-colors hidden sm:block shadow-lg hover:shadow-red-500/30">
                    BUSCAR
                </button>
            </div>

            {/* Results Grid */}
            {query && results.length > 0 && (
                <div className="mt-8 bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 min-h-[200px] animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">
                        Resultados para "<span className="text-ema-red">{query}</span>"
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {results.map((res: any, idx: number) => (
                            <ProductCard key={idx} item={res.item} category={res.category} />
                        ))}
                    </div>
                </div>
            )}

            {/* No Results Modal Popup */}
            {showNoResultsModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative animate-in zoom-in-95 duration-300 border-t-8 border-ema-red">
                        <button onClick={() => setShowNoResultsModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <X className="w-6 h-6" />
                        </button>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-ema-red">
                                <Search className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-black text-gray-800 mb-2">
                                ¿No encuentras lo que buscas?
                            </h3>
                            <p className="text-gray-600 mb-6">
                                El repuesto "<strong>{query}</strong>" podría no estar catalogado en la web, ¡pero seguro lo tenemos en stock o podemos importarlo!
                            </p>

                            <a
                                href={`https://wa.me/56957191271?text=Hola, busqué "${query}" en la web y no apareció. ¿Lo tienen disponible?`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-[#25D366] hover:bg-[#20bd5a] text-white w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/30 transition-all transform hover:-translate-y-1"
                            >
                                <MessageCircle className="w-5 h-5 fill-current" />
                                PREGUNTAR POR WHATSAPP
                            </a>

                            <button
                                onClick={() => {
                                    setShowNoResultsModal(false);
                                    const quoteForm = document.getElementById('cotizar');
                                    quoteForm?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="mt-4 text-sm text-gray-500 hover:text-ema-red font-semibold underline"
                            >
                                O completa el formulario de cotización
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};
