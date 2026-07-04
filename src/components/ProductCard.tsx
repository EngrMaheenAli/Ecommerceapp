import React from 'react';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: any;
  product: Product;
  onSelect: (productId: string) => any;
  onAddToCart: (product: Product, quantity: number, size?: string, color?: string, e?: any) => any;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string, e: any) => any;
}

export default function ProductCard({ product, onSelect, onAddToCart, isWishlisted, onToggleWishlist }: ProductCardProps) {
  // Render star ratings
  const renderStars = (rating: number) => {
    const rounded = Math.round(rating);
    return (
      <div className="flex items-center space-x-0.5 text-amber-400">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i < rounded ? 'fill-current text-amber-400' : 'text-gray-200'}`}
          />
        ))}
        <span className="text-gray-400 text-[11px] font-medium ml-1">({product.reviewCount})</span>
      </div>
    );
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      onClick={() => onSelect(product.id)}
      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-red-100 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col h-full relative"
      id={`product-card-${product.id}`}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.isFeatured && (
          <span className="bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
            Featured
          </span>
        )}
        {isOutOfStock ? (
          <span className="bg-gray-800 text-white text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
            Sold Out
          </span>
        ) : product.stock < 5 ? (
          <span className="bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
            Only {product.stock} Left!
          </span>
        ) : null}
      </div>

      {/* Wishlist Button */}
      {onToggleWishlist && (
        <button
          onClick={(e) => onToggleWishlist(product.id, e)}
          className="absolute top-3 right-3 z-20 p-2.5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-600 shadow-sm transition-all duration-200 cursor-pointer focus:outline-none hover:scale-110 active:scale-95"
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          id={`wishlist-btn-${product.id}`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-600 text-red-600' : 'text-gray-500'}`} />
        </button>
      )}

      {/* Product Image Frame */}
      <div className="aspect-square bg-gray-50 overflow-hidden relative group-hover:opacity-95 transition-opacity">
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        {/* Quick hover overlay */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <span className="bg-white/95 text-gray-900 text-xs font-bold py-2 px-4 rounded-full shadow-sm tracking-wide">
            View Details
          </span>
        </div>
      </div>

      {/* Content Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Rating stars */}
        <div className="mb-2">
          {renderStars(product.rating)}
        </div>

        {/* Title */}
        <h3 className="text-gray-900 font-bold text-sm sm:text-base tracking-tight leading-snug hover:text-red-600 transition group-hover:text-red-600 line-clamp-1 mb-1">
          {product.name}
        </h3>

        {/* Short description preview */}
        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed mb-4">
          {product.description}
        </p>

        {/* Footer actions of card */}
        <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Price</span>
            <span className="text-lg font-extrabold text-red-600">${product.price.toFixed(2)}</span>
          </div>

          <button
            disabled={isOutOfStock}
            onClick={(e) => onAddToCart(product, 1, undefined, undefined, e)}
            className={`p-2.5 rounded-xl transition-all duration-200 cursor-pointer focus:outline-none flex items-center justify-center ${
              isOutOfStock 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white hover:shadow-md'
            }`}
            title={isOutOfStock ? "Sold Out" : "Add to Cart"}
            id={`add-to-cart-quick-${product.id}`}
          >
            <ShoppingCart className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
