import React from 'react';
import { Product } from '../types';
import { Eye, Plus } from 'lucide-react';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
}

export default function ProductCard({ product, onQuickView, onAddToCart }: ProductCardProps) {
  return (
    <div
      onClick={() => onQuickView(product)}
      className="group bg-white rounded-3xl border border-[#eef1f6] overflow-hidden p-6 hover:shadow-xl hover:shadow-slate-100/50 hover:border-[#e2e8f0] cursor-pointer transition-all duration-300 flex flex-col justify-between relative h-[440px]"
      id={`product-card-${product.id}`}
    >
      {/* Top action layout: NEW tag */}
      <div className="flex justify-between items-center z-10">
        {product.isNew && (
          <span className="bg-[#5848ff] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider select-none animate-fade-in">
            NEW
          </span>
        )}
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute top-6 right-6 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="p-2 bg-white/90 backdrop-blur-sm border border-[#eef1f6] rounded-full hover:bg-white text-[#555a64] hover:text-[#0a0d14] shadow-md hover:scale-105 active:scale-95 transition-all"
            title="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product, e);
            }}
            className="p-2 bg-[#5848ff] rounded-full hover:bg-[#4737eb] text-white shadow-md hover:scale-105 active:scale-95 transition-all"
            title="Add to Cart"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main image container */}
      <div className="flex-1 flex items-center justify-center p-4 relative min-h-[220px]">
        {/* Soft background glow */}
        <div className="absolute inset-0 bg-[#f8fafc] rounded-2xl opacity-50 group-hover:opacity-80 transition-opacity duration-300" />
        
        <img
          src={product.image}
          alt={product.name}
          className="max-h-[170px] w-auto object-contain drop-shadow-xl group-hover:scale-110 transition-transform duration-500 z-10"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Content Info */}
      <div className="mt-5 pt-3 border-t border-[#f8fafc] z-10">
        <span className="text-[10px] font-bold text-[#8e95a5] uppercase tracking-widest block mb-1">
          {product.category}
        </span>
        
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1">
            <h3 className="font-display text-[15px] font-semibold text-[#0a0d14] tracking-tight leading-tight group-hover:text-[#5848ff] transition-colors">
              {product.name}
            </h3>
            <p className="text-xs text-[#8e95a5] font-sans mt-1 line-clamp-2 min-h-[32px] leading-relaxed">
              {product.description}
            </p>
          </div>
          <div className="text-right">
            <span className="font-display text-[15px] font-bold text-[#0a0d14]">
              ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
