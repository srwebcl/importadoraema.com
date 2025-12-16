import type { FC } from 'react';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  item: string;
  category: string;
}

export const ProductCard: FC<ProductCardProps> = ({ item, category }) => {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col justify-between group h-full hover:-translate-y-1 duration-300">
      <div>
        <span className="text-[10px] font-black tracking-widest text-ema-red uppercase bg-red-50 px-2 py-1 rounded mb-3 inline-block border border-red-100">
          {category}
        </span>
        <h3 className="text-lg font-bold text-gray-800 group-hover:text-ema-red transition-colors leading-tight">
          {item}
        </h3>
      </div>
      <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
        <a
          href={`https://wa.me/56957191271?text=Hola, estoy interesado en cotizar: ${item} (${category})`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-bold text-white bg-ema-red hover:bg-red-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors w-full justify-center"
        >
          <ShoppingBag className="w-4 h-4" />
          Cotizar Ahora
        </a>
      </div>
    </div>
  );
};
