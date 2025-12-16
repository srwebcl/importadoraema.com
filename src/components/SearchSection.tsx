import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import productsData from '../data/products.json';
import { ProductCard } from './ProductCard';

export const SearchSection = () => {
    const [query, setQuery] = useState('');

    const results = useMemo(() => {
        if (!query) return [];

        const lowerQuery = query.toLowerCase();
        const allItems: { item: string; category: string }[] = [];

        productsData.forEach(category => {
            // Check if category matches
            if (category.title.toLowerCase().includes(lowerQuery)) {
                category.items.forEach(item => {
                    allItems.push({ item, category: category.title });
                });
                return; // add all items if category matches
            }

            // Check items individually
            category.items.forEach(item => {
                if (item.toLowerCase().includes(lowerQuery)) {
                    allItems.push({ item, category: category.title });
                }
            });
        });

        // Remove duplicates if any (though logic above might duplicate if category matches AND item matches, let's simple fix)
        // Actually, distinct set is safer.
        return Array.from(new Set(allItems.map(i => JSON.stringify(i)))).map(s => JSON.parse(s));

    }, [query]);

    return (
        <div className="w-full max-w-4xl mx-auto px-4 -mt-8 relative z-20">
            <div className="bg-white p-2 rounded-2xl shadow-xl flex items-center gap-2 border border-gray-100">
                <div className="pl-4 text-gray-400">
                    <Search className="w-6 h-6" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Busca tu repuesto... (Ej: Filtros, Baterías, Jeep)"
                    className="flex-1 w-full p-4 text-lg outline-none text-gray-700 placeholder-gray-400 bg-transparent"
                />
                <button className="bg-ema-blue text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors hidden sm:block">
                    Buscar
                </button>
            </div>

            {/* Results Grid */}
            {query && (
                <div className="mt-8 bg-gray-50 p-6 rounded-2xl shadow-inner min-h-[200px]">
                    <h2 className="text-xl font-bold mb-4 text-gray-700">
                        {results.length} resultados encontrados para "{query}"
                    </h2>
                    {results.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {results.map((res: any, idx: number) => (
                                <ProductCard key={idx} item={res.item} category={res.category} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-12">
                            No encontramos repuestos con ese nombre. <br />
                            <a href="https://wa.me/56957191271" className="text-ema-orange hover:underline">Contáctanos por WhatsApp</a> para una atención personalizada.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
