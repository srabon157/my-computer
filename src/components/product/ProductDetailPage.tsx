import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../../context/StoreContext';
import { PRODUCTS } from '../../data/mockData';
import { ProductCard } from '../shop/ProductCard';
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from '../../lib/api';
import {
  Star,
  ShoppingCart,
  Heart,
  GitCompare,
  ShieldCheck,
  Truck,
  CheckCircle,
  ChevronRight,
  Zap,
  RotateCcw,
  Building2,
  MessageCircleQuestion,
  X,
  ChevronLeft
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const {
    selectedProductId,
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    addToCompare,
    setCurrentView,
    language
  } = useStore();

  const allProducts = products && products.length > 0 ? products : PRODUCTS;
  const product =
    allProducts.find(p => p.id === selectedProductId || p.slug === selectedProductId) ||
    PRODUCTS.find(p => p.id === selectedProductId) ||
    allProducts[0] ||
    PRODUCTS[0];

  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const [showAllSpecs, setShowAllSpecs] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Customer review state (persisted per product in localStorage)
  const [localReviews, setLocalReviews] = useState<Array<{ id: string; userName: string; rating: number; comment: string; date: string }>>([]);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`mc_reviews_${product.id}`);
      setLocalReviews(saved ? JSON.parse(saved) : []);
    } catch {
      setLocalReviews([]);
    }
    setReviewSubmitted(false);
  }, [product.id]);

  const allReviews = [...localReviews, ...(product.reviews || [])];

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = reviewName.trim();
    const trimmedComment = reviewComment.trim();
    if (!trimmedName || !trimmedComment) return;

    const newReview = {
      id: `rev_${Date.now()}`,
      userName: trimmedName,
      rating: reviewRating,
      comment: trimmedComment,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    const updated = [newReview, ...localReviews];
    setLocalReviews(updated);
    try {
      localStorage.setItem(`mc_reviews_${product.id}`, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
    setReviewName('');
    setReviewRating(5);
    setReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight' && images.length > 1) {
        setSelectedImg(prev => (prev + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setSelectedImg(prev => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen]);

  const inWish = isInWishlist(product.id);
  const displayPrice = product.discountPrice || product.regularPrice || (product as any).price || 0;

  // Flatten all specification rows cleanly for the 2-column table (with Basic Info fallback)
  const specRows: Array<{ label: string; value: string; section?: string }> = [];
  if (product.specifications && Object.keys(product.specifications).length > 0) {
    Object.entries(product.specifications).forEach(([section, items]) => {
      if (Array.isArray(items)) {
        items.forEach((item: any) => {
          if (item && (item.label || item.key) && item.value) {
            specRows.push({
              label: String(item.label || item.key),
              value: String(item.value),
              section,
            });
          }
        });
      } else if (items !== undefined && items !== null && String(items).trim()) {
        specRows.push({ label: section, value: String(items) });
      }
    });
  }

  // Always ensure core basic info appears if specs table is empty
  if (specRows.length === 0) {
    if (product.brand) specRows.push({ label: 'Brand', value: product.brand });
    specRows.push({ label: 'Model', value: (product as any).model || product.name });
    if (product.categoryName || product.category) {
      specRows.push({ label: 'Category', value: product.categoryName || product.category });
    }
    specRows.push({ label: 'Availability', value: product.stockStatus || 'In Stock' });
    (product.shortSpecs || []).forEach((s, idx) => {
      specRows.push({ label: `Specification ${idx + 1}`, value: s });
    });
    specRows.push({ label: 'Warranty', value: product.warranty || '1 Year Official Brand Warranty' });
  }

  const visibleSpecRows = showAllSpecs ? specRows : specRows.slice(0, 12);

  const images = (product.images && product.images.length > 0)
    ? product.images
    : ['https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=1200&auto=format&fit=crop'];

  const shortSpecs = product.shortSpecs || [];

  const relatedProducts = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, quantity);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="py-6 sm:py-8 space-y-10 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs text-slate-500 font-medium overflow-x-auto no-scrollbar py-1">
        <button 
          onClick={() => setCurrentView('home')} 
          className="hover:text-blue-600 transition-colors whitespace-nowrap"
        >
          {language === 'EN' ? 'Home' : 'হোম'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <button 
          onClick={() => setCurrentView('shop')} 
          className="hover:text-blue-600 transition-colors whitespace-nowrap"
        >
          {language === 'EN' ? 'Catalog' : 'ক্যাটালগ'}
        </button>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="capitalize text-slate-700 whitespace-nowrap font-semibold">
              {product.categoryName || product.category}
            </span>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span className="font-bold text-slate-900 truncate max-w-xs sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left Column: High-Res Interactive Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div
            onClick={() => setIsLightboxOpen(true)}
            className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 p-0 border border-slate-200 flex items-center justify-center relative group cursor-zoom-in"
            title={language === 'EN' ? 'Click to view full image' : 'বড় করে দেখতে ক্লিক করুন'}
          >
            <img
              src={resolveImageUrl(images[selectedImg] || images[0])}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
              }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Badges */}
            {product.stockStatus && product.stockStatus !== 'In Stock' && (
              <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 pointer-events-none">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold text-[10px] tracking-wide shadow-sm backdrop-blur-xs border ${
                    product.stockStatus === 'Out of Stock'
                      ? 'bg-rose-600/95 text-white border-rose-500/40'
                      : product.stockStatus === 'Limited Stock'
                      ? 'bg-amber-500/95 text-white border-amber-400/40'
                      : product.stockStatus === 'Coming Soon'
                      ? 'bg-violet-600/95 text-white border-violet-500/40'
                      : 'bg-sky-600/95 text-white border-sky-500/40'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                  {product.stockStatus}
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex space-x-2.5 overflow-x-auto no-scrollbar pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(idx)}
                  className={`w-16 h-16 rounded-xl border-2 p-1.5 bg-white overflow-hidden flex-shrink-0 transition-all ${
                    selectedImg === idx 
                      ? 'border-blue-600 shadow-md ring-2 ring-blue-500/20' 
                      : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-300'
                  }`}
                  aria-label={`View thumbnail ${idx + 1}`}
                >
                  <img
                    src={resolveImageUrl(img)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop';
                    }}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Title, Specs, Pure Price, Buy CTA */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Product Title */}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-950 leading-snug tracking-tight">
              {product.name}
            </h1>

            {/* Rating Stars */}
            <div className="flex items-center space-x-3 text-xs">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(product.rating || 5) ? 'fill-current' : 'text-slate-300'}`} 
                  />
                ))}
              </div>
              <span className="font-extrabold text-slate-900">{product.rating || 5.0} / 5.0</span>
              <span className="text-slate-400 font-bold">•</span>
              <span className="text-slate-600 font-medium">({product.reviewCount || 12} Verified Customer Reviews)</span>
            </div>

            {/* Pricing Box - Pure Price Only */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-500 block uppercase tracking-wider">Official Selling Price</span>
                <div className="flex items-baseline space-x-2 mt-0.5">
                  <span className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                    ৳{displayPrice.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium mt-1">
                  Net Payable Amount • Inclusive of All Applicable BD Taxes
                </p>
              </div>
            </div>

            {/* Key Specifications Bullet Points */}
            {shortSpecs.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-900">
                  Key Specifications:
                </h4>
                <ul className="text-xs text-slate-700 font-medium space-y-1.5 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                  {shortSpecs.map((spec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warranty & Logistics Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center space-x-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div>
                  <h5 className="font-bold text-slate-900">Official Warranty</h5>
                  <p className="text-[11px] text-slate-600 font-medium">
                    {product.warranty || '1 Year Official Brand Warranty'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 flex items-center space-x-3">
                <Truck className="w-5 h-5 text-orange-600 flex-shrink-0" />
                <div>
                  <h5 className="font-bold text-slate-900">Rapid Delivery</h5>
                  <p className="text-[11px] text-slate-600 font-medium">
                    24h Inside Dhaka • 48h Courier Outside
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs (Add to Cart, Buy Now, Wishlist, Compare) */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
            {/* Quantity Selector */}
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-300">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg font-bold text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="w-10 text-center font-black text-sm text-slate-900">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="w-8 h-8 rounded-lg font-bold text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={() => addToCart(product, quantity)}
              className="flex-1 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-300 hover:border-slate-400 font-extrabold text-xs sm:text-sm py-3.5 px-5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4 text-orange-500" />
              <span>{language === 'EN' ? 'Add to Cart' : 'কার্টে যোগ করুন'}</span>
            </button>

            {/* Buy Now Button */}
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm py-3.5 px-6 rounded-xl transition-all shadow-md shadow-orange-500/20 flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{language === 'EN' ? 'Buy Now' : 'এখনই কিনুন'}</span>
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product)}
              className={`p-3.5 rounded-xl border transition-all ${
                inWish 
                  ? 'bg-rose-500 text-white border-rose-500 shadow-sm' 
                  : 'bg-white text-slate-600 hover:text-rose-500 border-slate-300 hover:border-slate-400'
              }`}
              title="Add to Wishlist"
              aria-label="Add to Wishlist"
            >
              <Heart className="w-4 h-4" />
            </button>

            {/* Compare Button */}
            <button
              onClick={() => addToCompare(product)}
              className="p-3.5 rounded-xl bg-white text-slate-600 hover:text-blue-600 border border-slate-300 hover:border-slate-400 transition-all"
              title="Add to Compare"
              aria-label="Add to Compare"
            >
              <GitCompare className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabbed Specifications, Details, Q&A & Review Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'specs'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Specifications
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Review ({allReviews.length})
          </button>
        </div>

        {/* Tab 1: Specifications Table */}
        {activeTab === 'specs' && (
          <div className="pt-5 space-y-5">
            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs sm:text-[13px]">
              <div className="divide-y divide-slate-200">
                {visibleSpecRows.map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className={`grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                    }`}
                  >
                    <span className="font-bold text-slate-800">{row.label}</span>
                    <span className="sm:col-span-2 font-medium text-slate-900 break-words">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {specRows.length > 12 && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllSpecs(prev => !prev)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  {showAllSpecs
                    ? 'Show Less'
                    : `Show Additional Information (${specRows.length - 12} more)`}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Customer Reviews */}
        {activeTab === 'reviews' && (
          <div className="py-6 space-y-6">
            {/* Write a Review Form */}
            <form
              onSubmit={handleSubmitReview}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-black text-sm text-slate-950">
                  {language === 'EN' ? 'Write a Review' : 'রিভিউ লিখুন'}
                </h4>
                {reviewSubmitted && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    <CheckCircle className="w-3.5 h-3.5" />
                    {language === 'EN' ? 'Review Submitted!' : 'রিভিউ জমা হয়েছে!'}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'EN' ? 'Your Rating' : 'আপনার রেটিং'}
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-600">{reviewRating} / 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Your Name' : 'আপনার নাম'}
                </label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={e => setReviewName(e.target.value)}
                  placeholder={language === 'EN' ? 'Enter your name' : 'আপনার নাম লিখুন'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Your Review' : 'আপনার মতামত'}
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder={
                    language === 'EN'
                      ? 'Share your experience with this product...'
                      : 'প্রোডাক্টটি সম্পর্কে আপনার অভিজ্ঞতা লিখুন...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 font-medium focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
              >
                {language === 'EN' ? 'Submit Review' : 'রিভিউ জমা দিন'}
              </button>
            </form>

            {/* Reviews List */}
            {allReviews.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-2">
                <Star className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-800">
                  {language === 'EN' ? 'No customer reviews yet.' : 'এখনো কোনো রিভিউ নেই।'}
                </p>
                <p>
                  {language === 'EN'
                    ? 'Be the first verified customer to share your experience with this product.'
                    : 'প্রথম কাস্টমার হিসেবে এই প্রোডাক্ট সম্পর্কে আপনার অভিজ্ঞতা শেয়ার করুন।'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {allReviews.map(r => (
                  <div key={r.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">{r.userName}</span>
                      <span className="text-slate-400">{r.date}</span>
                    </div>
                    <div className="flex text-amber-500">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-700">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Frequently Bought Together / Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-extrabold text-lg text-slate-950 tracking-tight">
              {language === 'EN' ? 'Related Hardware & Accessories' : 'সম্পর্কিত পণ্য ও যন্ত্রাংশ'}
            </h3>
            <button
              onClick={() => {
                setCurrentView('shop');
              }}
              className="text-xs font-bold text-blue-600 hover:text-orange-600 transition-colors"
            >
              {language === 'EN' ? 'View All' : 'সবগুলো দেখুন'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Star-Tech Style Image Lightbox */}
      {isLightboxOpen &&
        createPortal(
          <div
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
          >
            {/* Previous Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImg(prev => (prev - 1 + images.length) % images.length);
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center mr-3 sm:mr-6 flex-shrink-0 transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Centered White Card */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white shadow-2xl max-w-xl sm:max-w-2xl w-full flex flex-col overflow-hidden"
            >
              {/* Top-right close X inside white box */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="absolute top-2.5 right-2.5 z-10 p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Image Area */}
              <div className="bg-white flex items-center justify-center p-6 sm:p-10 min-h-[300px] sm:min-h-[420px]">
                <img
                  src={resolveImageUrl(images[selectedImg] || images[0])}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                  }}
                  className="max-h-[65vh] w-auto max-w-full object-contain select-none"
                />
              </div>

              {/* Bottom Caption & Counter Bar */}
              <div className="bg-black/90 text-white px-4 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="font-semibold truncate">{product.name}</span>
                <span className="text-slate-300 font-medium flex-shrink-0">
                  {selectedImg + 1} of {images.length}
                </span>
              </div>
            </div>

            {/* Next Arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImg(prev => (prev + 1) % images.length);
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center ml-3 sm:ml-6 flex-shrink-0 transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
};
