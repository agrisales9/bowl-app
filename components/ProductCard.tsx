import React from 'react';
import { Plus, Heart, Eye } from 'lucide-react';
import { Product } from '../types';
import { PLACEHOLDER_IMAGE } from '../constants';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onAdd: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onClick: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, isWishlisted, onAdd, onToggleWishlist, onClick }) => {
  return (
    <div 
        className="group cursor-pointer flex flex-col"
        onClick={() => onClick(product)}
    >
      <div className="relative overflow-hidden aspect-[4/5] bg-gray-200 mb-6 rounded-sm">
        <img 
            src={product.image || PLACEHOLDER_IMAGE} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
            onError={(e) => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
        />
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
        
        {/* Wishlist */}
        <button 
            onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
            className="absolute top-3 right-3 z-10 p-2 rounded-full text-white/70 hover:text-red-500 transition-colors"
        >
            <Heart size={20} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
        </button>

        {/* Hover Action */}
        <button 
            className="absolute bottom-6 left-1/2 -translate-x-1/2 translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 bg-white text-secondary px-6 py-3 text-sm uppercase tracking-widest shadow-lg transition-all duration-500 font-bold hover:bg-primary hover:text-white"
            onClick={(e) => { e.stopPropagation(); onClick(product); }}
        >
            Ver Detalle
        </button>
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="font-display text-base md:text-2xl text-secondary group-hover:text-primary transition-colors leading-tight">{product.name}</h3>
        {product.includes && (
            <p className="text-xs md:text-sm text-secondary/60 line-clamp-2 px-1 md:px-4 font-light">{product.includes}</p>
        )}
        <div className="flex items-center justify-center gap-2 md:gap-4 pt-1">
            <p className="font-body text-sm md:text-lg font-bold text-primary">${product.price.toLocaleString('es-CO')}</p>
            <button 
                onClick={(e) => { e.stopPropagation(); onAdd(product); }}
                className="w-8 h-8 rounded-full border border-primary/30 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors"
                title="Agregar rápido"
            >
                <Plus size={16}/>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;