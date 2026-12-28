import React, { useState } from 'react';
import type { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { Heart, GitCompare, Eye, Check, ShieldCheck, Edit2, ShoppingCart } from 'lucide-react';
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from '../../lib/api';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    addToCompare,
    isInCompare,
    setQuickViewProduct,
    openProductDetail,
    setCurrentView,
    language
  } = useStore();

  const isAdmin = typeof window !== 'undefined' && !!(localStorage.getItem('mc_admin_token') || sessionStorage.getItem('mc_admin_token'));

  const [addedPulse, setAddedPulse] = useState(false);
  const inWish = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);

  const handleAddToCart = () => {
    addToCart(product, 1);
    setAddedPulse(true);
    setTimeout(() => setAddedPulse(false), 700);
  };

  // Pure selling price (No discount percentage or fake strike-through)
  const displayPrice = product.discountPrice || product.regularPrice || product.price || 0;

  return (
    <div
      onClick={() => openProductDetail(product.id)}
      className="product-card group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-500/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between p-4 sm:p-5 relative cursor-pointer transition-all duration-200"
    >
      {/* Top Floating Actions: Wishlist, Compare, Quick View, Admin Edit */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
          className={`p-2 rounded-xl backdrop-blur-md border shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            inWish
              ? 'bg-rose-500 text-white border-rose-400'
              : 'bg-white/95 text-slate-700 hover:text-rose-500 border-slate-200'
          }`}
          title="Save to Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${inWish ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); addToCompare(product); }}
          className={`p-2 rounded-xl backdrop-blur-md border shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            inCompare
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-white/95 text-slate-700 hover:text-blue-600 border-slate-200'
          }`}
          title="Compare Specifications"
        >
          <GitCompare className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setQuickViewProduct(product); }}
          className="p-2 rounded-xl bg-white/95 text-slate-700 hover:text-blue-600 border border-slate-200 shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Quick View"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              localStorage.setItem('mc_edit_product_id', product.id);
              setCurrentView('admin');
            }}
            className="p-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white border border-amber-400 shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title="Edit in Admin Panel"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Product Image Section - Full-bleed edge-to-edge */}
      <div className="-mx-4 -mt-4 sm:-mx-5 sm:-mt-5 aspect-square rounded-t-2xl overflow-hidden mb-4 bg-slate-50 border-b border-slate-100 flex items-center justify-center p-0 relative group/img">
        <img
          src={resolveImageUrl((product.images && product.images.length > 0 ? product.images[0] : (product as unknown as { image?: string }).image))}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
          }}
          className="w-full h-full object-cover transform group-hover/img:scale-105 transition-transform duration-500 ease-out select-none"
          loading="lazy"
        />
        {/* Subtle quick view hover indicator */}
        <div className="absolute inset-0 bg-slate-900/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-xl pointer-events-none">
          <span className="bg-white/95 backdrop-blur-xs text-slate-900 text-[11px] font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 border border-slate-200">
            <Eye className="w-3 h-3 text-blue-600" />
            <span>Quick View</span>
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="space-y-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Stock Availability Header (Only shown when not In Stock) */}
          {product.stockStatus && product.stockStatus !== 'In Stock' && (
            <div className="flex items-center justify-end text-[11px] mb-2">
              <span
                className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md text-[10px] tracking-wide border ${
                  product.stockStatus === 'Out of Stock'
                    ? 'bg-rose-50/90 text-rose-700 border-rose-200/80'
                    : product.stockStatus === 'Limited Stock'
                    ? 'bg-amber-50/90 text-amber-700 border-amber-200/80'
                    : product.stockStatus === 'Coming Soon'
                    ? 'bg-violet-50/90 text-violet-700 border-violet-200/80'
                    : 'bg-sky-50/90 text-sky-700 border-sky-200/80'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.stockStatus === 'Out of Stock'
                      ? 'bg-rose-500'
                      : product.stockStatus === 'Limited Stock'
                      ? 'bg-amber-500'
                      : product.stockStatus === 'Coming Soon'
                      ? 'bg-violet-500'
                      : 'bg-sky-500'
                  }`}
                />
                <span>{product.stockStatus}</span>
              </span>
            </div>
          )}

          {/* Product Title */}
          <h3
            className="font-bold text-[13px] sm:text-sm text-slate-900 group-hover:text-blue-600 line-clamp-2 transition-colors leading-relaxed tracking-tight min-h-[2.6rem]"
          >
            {product.name}
          </h3>

          {/* Short Specifications List */}
          {Array.isArray(product.shortSpecs) && product.shortSpecs.length > 0 && (
            <ul className="text-[11px] text-slate-600 font-medium space-y-1.5 mt-3 leading-relaxed">
              {product.shortSpecs.slice(0, 2).map((spec, idx) => (
                <li key={idx} className="truncate flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80 flex-shrink-0" />
                  <span className="truncate">{spec}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pricing & Warranty Row */}
        <div>
          <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">
                Price
              </div>
              <div className="font-black text-base sm:text-lg text-slate-950 tracking-tight">
                ৳{displayPrice.toLocaleString()}
              </div>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg">
                <ShieldCheck className="w-3 h-3 text-blue-600" />
                <span>{product.warranty ? product.warranty.replace('Official', 'Off.') : 'Warranty'}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action: Animated Add to Cart Button */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); handleAddToCart(); }}
        className={`relative overflow-hidden mt-4 w-full font-bold text-xs py-3 rounded-xl transition-all duration-300 ease-out flex items-center justify-center gap-2 shadow-sm active:scale-[0.96] cursor-pointer touch-manipulation group/cartbtn ${
          addedPulse
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 scale-[0.99]'
            : 'bg-slate-900 hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-500/25 text-white'
        }`}
      >
        {/* Shimmer sweep on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover/cartbtn:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />

        {addedPulse ? (
          <span className="relative z-10 inline-flex items-center gap-1.5 animate-in zoom-in-75 duration-200">
            <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span>{language === 'EN' ? 'Added to Cart!' : 'কার্টে যুক্ত হয়েছে!'}</span>
          </span>
        ) : (
          <span className="relative z-10 inline-flex items-center gap-2">
            <ShoppingCart className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cartbtn:-translate-y-0.5 group-hover/cartbtn:scale-110" />
            <span>{language === 'EN' ? 'Add to Cart' : 'কার্টে যোগ করুন'}</span>
          </span>
        )}
      </button>
    </div>
  );
};
