import type { FC } from 'react';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  item: string;
  category: string;
}

export const ProductCard: FC<ProductCardProps> = ({ item, category }) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 flex flex-col justify-between group">
      <div>
        <span className="text-xs font-semibold text-ema-blue bg-blue-50 px-2 py-1 rounded inline-block mb-2">
          {category}
        </span>
        <h3 className="text-lg font-bold text-gray-800 group-hover:text-ema-blue transition-colors">
          {item}
        </h3>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
        <a 
          href={`https://wa.me/56957191271?text=Hola, busco cotizar: ${item} (${category})`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-ema-orange flex items-center gap-1 hover:underline"
        >
          <ShoppingBag className="w-4 h-4" />
          Cotizar
        </a>
      </div>
    </div>
  );
};
