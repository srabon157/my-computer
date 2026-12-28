import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from '../../lib/api';
import { Monitor, ShoppingCart, Search } from 'lucide-react';

interface MonitorSectionViewProps {
  initialBrand?: string | null;
}

export const MonitorSectionView: React.FC<MonitorSectionViewProps> = () => {
  const { addToCart, openProductDetail, products, filters, setFilters } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  const activeBrands = (filters.brand || []).map(b => b.toLowerCase().trim()).filter(Boolean);
  const activeSub = (filters.subcategory || '').toLowerCase().trim();

  const monitorProducts = products.filter(p => {
    const pCat = String(p.category || '').toLowerCase();
    const isMonitor = pCat === 'monitor' || pCat === 'monitors';
    if (!isMonitor || p.isVisible === false) return false;

    if (activeBrands.length > 0) {
      const pBrand = String(p.brand || '').toLowerCase().trim();
      if (!activeBrands.some(b => pBrand === b || pBrand.includes(b))) return false;
    }

    if (activeSub && activeSub !== 'general') {
      const pSub = String(p.subcategory || '').toLowerCase().trim();
      if (pSub !== activeSub && !pSub.includes(activeSub)) return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.shortSpecs && p.shortSpecs.some(s => s.toLowerCase().includes(q)))
    );
  });

  const headingLabel =
    activeBrands.length > 0
      ? `${filters.brand.join(', ')} Monitors`
      : activeSub && activeSub !== 'general'
      ? `${filters.subcategory!.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`
      : 'All Monitors';

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* Unified Monitors Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">{headingLabel}</h2>
              {(activeBrands.length > 0 || activeSub) && (
                <button
                  type="button"
                  onClick={() => setFilters(prev => ({ ...prev, brand: [], subcategory: null }))}
                  className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-0.5 rounded-full cursor-pointer"
                >
                  Show All Monitors
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {monitorProducts.length}টি মনিটর পাওয়া গেছে
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search monitors..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Unified Monitor Cards Grid */}
      {monitorProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {monitorProducts.map(p => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >
              <div
                onClick={() => openProductDetail(p.id)}
                className="relative h-56 sm:h-64 w-full p-0 flex items-center justify-center bg-slate-50 overflow-hidden cursor-pointer border-b border-slate-100"
              >
                <img
                  src={resolveImageUrl(p.images?.[0] || (p as any).image)}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = DEFAULT_PLACEHOLDER_IMAGE;
                  }}
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div onClick={() => openProductDetail(p.id)} className="cursor-pointer">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                      {p.brand || 'Monitor'}
                    </span>
                    {p.stockStatus && p.stockStatus !== 'In Stock' && (
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                          p.stockStatus === 'Out of Stock'
                            ? 'bg-rose-50/90 text-rose-700 border-rose-200/80'
                            : p.stockStatus === 'Limited Stock'
                            ? 'bg-amber-50/90 text-amber-700 border-amber-200/80'
                            : p.stockStatus === 'Coming Soon'
                            ? 'bg-violet-50/90 text-violet-700 border-violet-200/80'
                            : 'bg-sky-50/90 text-sky-700 border-sky-200/80'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.stockStatus === 'Out of Stock'
                              ? 'bg-rose-500'
                              : p.stockStatus === 'Limited Stock'
                              ? 'bg-amber-500'
                              : p.stockStatus === 'Coming Soon'
                              ? 'bg-violet-500'
                              : 'bg-sky-500'
                          }`}
                        />
                        {p.stockStatus}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                    {p.name}
                  </h4>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="font-black text-base text-slate-900">
                    ৳{(p.discountPrice || p.regularPrice || 0).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(p, 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <Monitor className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-1">কোনো মনিটর পাওয়া যায়নি</h3>
          <p className="text-xs text-slate-500">
            অ্যাডমিন প্যানেল থেকে Monitors ক্যাটাগরিতে নতুন কার্ড যোগ করলে এখানে দেখাবে।
          </p>
        </div>
      )}
    </div>
  );
};
