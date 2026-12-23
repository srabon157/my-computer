import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from '../../lib/api';
<<<<<<< HEAD
import { openQuotationDocument } from '../../utils/quotationPrint';
=======
>>>>>>> 10ed088e062dfbb139233168d8335bf723d36470
import { PRODUCTS } from '../../data/mockData';
import type { Product } from '../../types';
import {
  Camera,
  HardDrive,
  Database,
  Cable,
  Plug,
  Monitor,
  Keyboard,
  Wifi,
  PackagePlus,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Printer,
  ShoppingCart,
  Search,
  X,
  RotateCcw,
  Info,
} from 'lucide-react';

interface CCSlotConfig {
  id: string;
  name: string;
  nameBn: string;
  isCore?: boolean;
  allowQty?: boolean;
  subOptions: { id: string; label: string; keywords: string[] }[];
  icon: React.ReactNode;
}

const CC_SLOTS: CCSlotConfig[] = [
  {
    id: 'camera',
    name: 'CC Camera',
    nameBn: 'সিসি ক্যামেরা',
    isCore: true,
    allowQty: true,
    icon: <Camera className="w-5 h-5 text-blue-600" />,
    subOptions: [
      { id: 'all-camera', label: 'All Cameras', keywords: ['camera', 'ezviz', 'hikvision', 'dahua', 'cctv', 'ip', 'dome', 'bullet'] },
      { id: 'dome', label: 'Dome Camera', keywords: ['dome', 'indoor', 'camera', 'ezviz', 'cctv'] },
      { id: 'bullet', label: 'Bullet Camera', keywords: ['bullet', 'outdoor', 'camera', 'ezviz', 'cctv'] },
      { id: 'wifi-ip', label: 'Wi-Fi / IP Camera', keywords: ['wi-fi', 'wifi', 'ip', 'smart', 'ezviz', 'camera'] },
    ],
  },
  {
    id: 'recorder',
    name: 'Video Recorder',
    nameBn: 'ভিডিও রেকর্ডার',
    isCore: true,
    icon: <HardDrive className="w-5 h-5 text-indigo-600" />,
    subOptions: [
      { id: 'dvr', label: 'DVR', keywords: ['dvr', 'recorder', 'hikvision', 'dahua', 'channel'] },
      { id: 'xvr', label: 'XVR', keywords: ['xvr', 'recorder', 'dahua', 'hikvision', 'channel'] },
      { id: 'nvr', label: 'NVR', keywords: ['nvr', 'recorder', 'network', 'hikvision', 'dahua'] },
    ],
  },
  {
    id: 'storage',
    name: 'Storage',
    nameBn: 'স্টোরেজ',
    isCore: true,
    icon: <Database className="w-5 h-5 text-emerald-600" />,
    subOptions: [
      { id: 'memory-card', label: 'Memory Card', keywords: ['memory', 'microsd', 'sd card', 'sandisk', 'kingston', '64gb', '128gb', '256gb', '32gb'] },
      { id: 'hdd', label: 'Hard Disk (HDD)', keywords: ['hdd', 'hard disk', 'surveillance', 'skyhawk', 'purple', 'barracuda', '1tb', '2tb', '4tb', 'ssd', 'storage'] },
    ],
  },
  {
    id: 'connector',
    name: 'Connector',
    nameBn: 'কানেক্টর',
    isCore: true,
    allowQty: true,
    icon: <Plug className="w-5 h-5 text-amber-600" />,
    subOptions: [
      { id: 'bnc', label: 'BNC Connector', keywords: ['bnc', 'connector', 'dc', 'cctv', 'adapter'] },
      { id: 'video-balun', label: 'Video Balun', keywords: ['balun', 'video balun', 'connector', 'cctv'] },
    ],
  },
  {
    id: 'cable',
    name: 'Cable',
    nameBn: 'কেবল',
    isCore: true,
    allowQty: true,
    icon: <Cable className="w-5 h-5 text-cyan-600" />,
    subOptions: [
      { id: 'coaxial', label: 'Coaxial Cable', keywords: ['coaxial', 'cable', 'cctv', 'wire'] },
      { id: 'cat6', label: 'Cat6 / UTP Cable', keywords: ['cat6', 'cat5', 'utp', 'ethernet', 'lan', 'cable'] },
      { id: 'power-cable', label: 'Power Cable', keywords: ['power', 'cable', 'dc', 'wire'] },
    ],
  },
  {
    id: 'display',
    name: 'Display / Monitor',
    nameBn: 'ডিসপ্লে / মনিটর',
    icon: <Monitor className="w-5 h-5 text-rose-600" />,
    subOptions: [
      { id: 'monitor', label: 'Monitor', keywords: ['monitor', 'display', 'lg', 'asus', 'hp', 'dell', 'fhd', 'ips'] },
      { id: 'interactive-display', label: 'Interactive Display', keywords: ['interactive', 'panel', 'display', 'tv', 'monitor', '4k'] },
    ],
  },
  {
    id: 'keyboard-mouse',
    name: 'Keyboard & Mouse',
    nameBn: 'কিবোর্ড ও মাউস',
    icon: <Keyboard className="w-5 h-5 text-purple-600" />,
    subOptions: [
      { id: 'keyboard', label: 'Keyboard', keywords: ['keyboard', 'mechanical'] },
      { id: 'mouse', label: 'Mouse', keywords: ['mouse', 'wireless mouse', 'optical'] },
      { id: 'combo', label: 'Combo', keywords: ['combo', 'keyboard', 'mouse'] },
    ],
  },
  {
    id: 'router',
    name: 'Router',
    nameBn: 'রাউটার',
    icon: <Wifi className="w-5 h-5 text-sky-600" />,
    subOptions: [
      { id: 'wifi-router', label: 'Wi-Fi Router', keywords: ['router', 'tp-link', 'tenda', 'asus', 'mercusys', 'mikrotik', 'wifi', 'networking'] },
      { id: '4g-router', label: '4G Router', keywords: ['4g', 'sim', 'lte', 'router', 'pocket'] },
    ],
  },
  {
    id: 'others',
    name: 'Select Others Component',
    nameBn: 'অন্যান্য কম্পোনেন্ট',
    allowQty: true,
    icon: <PackagePlus className="w-5 h-5 text-slate-700" />,
    subOptions: [
      { id: 'all-others', label: 'All Accessories', keywords: [] },
    ],
  },
];

interface SelectedCCItem {
  product: Product;
  subOptionLabel: string;
  quantity: number;
}

export const CCBuilderPage: React.FC = () => {
  const { products, addToCart, addToast, language } = useStore();

  const [selectedItems, setSelectedItems] = useState<Record<string, SelectedCCItem>>({});
  const [drawerState, setDrawerState] = useState<{
    slotId: string;
    subOptionId: string;
    subOptionLabel: string;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  const allProducts = useMemo(
    () => (products && products.length > 0 ? products : PRODUCTS).filter(p => p.isVisible !== false),
    [products]
  );

  const activeSlotConfig = useMemo(
    () => CC_SLOTS.find(s => s.id === drawerState?.slotId) || null,
    [drawerState]
  );

  const drawerProducts = useMemo(() => {
    if (!drawerState || !activeSlotConfig) return [];
    const subOpt = activeSlotConfig.subOptions.find(o => o.id === drawerState.subOptionId);
    const keywords = subOpt?.keywords || [];

    const filtered = allProducts.filter(p => {
      const text = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.subcategory || ''} ${(p.shortSpecs || []).join(' ')}`.toLowerCase();

      if (searchQuery.trim()) {
        return text.includes(searchQuery.toLowerCase().trim());
      }

      if (showAllCatalog || keywords.length === 0) {
        return true;
      }

      return keywords.some(kw => text.includes(kw));
    });

    return filtered.length > 0 ? filtered : allProducts;
  }, [drawerState, activeSlotConfig, allProducts, searchQuery, showAllCatalog]);

  const selectedEntries = Object.entries(selectedItems);
  const selectedCount = selectedEntries.length;
  const totalSlotsCount = CC_SLOTS.length;
  const completionPercentage = Math.round((selectedCount / totalSlotsCount) * 100);

  const totalPrice = useMemo(() => {
    return selectedEntries.reduce((sum, [, item]) => {
      const price = item.product.discountPrice || item.product.regularPrice || item.product.price || 0;
      return sum + price * item.quantity;
    }, 0);
  }, [selectedEntries]);

  const handleSelectProduct = (slotId: string, subOptionLabel: string, product: Product) => {
    setSelectedItems(prev => ({
      ...prev,
      [slotId]: {
        product,
        subOptionLabel,
        quantity: prev[slotId]?.quantity || 1,
      },
    }));
    setDrawerState(null);
    setSearchQuery('');
    setShowAllCatalog(false);
  };

  const handleUpdateQty = (slotId: string, delta: number) => {
    setSelectedItems(prev => {
      const existing = prev[slotId];
      if (!existing) return prev;
      return {
        ...prev,
        [slotId]: { ...existing, quantity: Math.max(1, existing.quantity + delta) },
      };
    });
  };

  const handleRemoveSlot = (slotId: string) => {
    setSelectedItems(prev => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
  };

  const handleAddAllToCart = () => {
    if (selectedCount === 0) return;
    selectedEntries.forEach(([, item]) => {
      addToCart(item.product, item.quantity);
    });
    addToast('CC Package Added!', `${selectedCount} component(s) added to your cart.`);
  };

<<<<<<< HEAD
  const handlePrintQuotation = () => {
    const items = selectedEntries.map(([slotId, item]) => {
      const slot = CC_SLOTS.find(s => s.id === slotId);
      const unitPrice = item.product.discountPrice || item.product.regularPrice || item.product.price || 0;
      return {
        slotLabel: slot?.name,
        name: item.product.name,
        quantity: item.quantity,
        unitPrice,
        amount: unitPrice * item.quantity,
      };
    });
    openQuotationDocument({
      title: 'CC BUILDER QUOTATION',
      items,
    });
  };

=======
>>>>>>> 10ed088e062dfbb139233168d8335bf723d36470
  const openPicker = (slotId: string, subOptionId: string, subOptionLabel: string) => {
    setDrawerState({ slotId, subOptionId, subOptionLabel });
    setSearchQuery('');
    setShowAllCatalog(false);
  };

  return (
    <div className="py-6 sm:py-10 space-y-8 animate-fadeIn max-w-[1440px] mx-auto">
      {/* 1. Header & Configuration Dashboard (Exact same design as PC Builder) */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-9 md:p-11 text-white border border-slate-800/90 shadow-xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center">
              <span className="px-3.5 py-1 rounded-full bg-blue-500/15 text-blue-300 text-xs font-semibold tracking-wide border border-blue-400/25">
                Custom CC Camera Configurator
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              {language === 'EN' ? 'CC Builder' : 'সিসি বিল্ডার'}
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Build your custom CCTV security system with authentic cameras, DVR/XVR/NVR recorders, surveillance storage, cables, and accessories.
            </p>

            {/* Progress indicator */}
            <div className="pt-2 max-w-md">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
                <span>Build Progress</span>
                <span className="text-white font-mono">
                  {selectedCount} / {totalSlotsCount} Parts ({completionPercentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Pricing Summary Card (Exact same design as PC Builder) */}
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 min-w-[290px] sm:min-w-[330px] space-y-4 shadow-lg">
            <div>
              <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider mb-1">
                Total Build Price
              </span>
              <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                ৳{totalPrice.toLocaleString()}
              </span>
            </div>

            <div className="pt-1 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleAddAllToCart}
                disabled={selectedCount === 0}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add All to Cart</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
<<<<<<< HEAD
                  onClick={handlePrintQuotation}
=======
                  onClick={() => window.print()}
>>>>>>> 10ed088e062dfbb139233168d8335bf723d36470
                  className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/10 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Quote</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedItems({})}
                  disabled={selectedCount === 0}
                  className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-200 hover:text-red-300 border border-white/10 hover:border-red-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Component Slots Architecture (Exact same layout as PC Builder) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-5 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              {language === 'EN' ? 'Choose Your Components' : 'কম্পোনেন্ট নির্বাচন করুন'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'EN'
                ? 'Click any option or "+ Add" to open the product list directly on the side'
                : 'যেকোনো অপশন বা "+ Add" এ ক্লিক করলে সরাসরি প্রোডাক্ট লিস্ট খুলে যাবে'}
            </p>
          </div>

          <div className="text-xs text-slate-600 font-semibold bg-white px-3.5 py-1.5 rounded-full border border-slate-200 w-fit">
            {selectedCount} / {totalSlotsCount} Configured
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {CC_SLOTS.map(slot => {
            const selected = selectedItems[slot.id];
            const itemPrice = selected
              ? (selected.product.discountPrice || selected.product.regularPrice || selected.product.price || 0) * selected.quantity
              : 0;

            return (
              <div
                key={slot.id}
                className={`p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                  selected ? 'bg-blue-50/20 hover:bg-blue-50/35' : 'hover:bg-slate-50/70'
                }`}
              >
                {/* Slot Identity & Icon */}
                <div className="flex items-center gap-4 min-w-[240px]">
                  <div
                    className={`relative w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 border shadow-2xs ${
                      selected
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-slate-100/90 border-slate-200/70'
                    }`}
                  >
                    {slot.icon}
                    {selected && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm sm:text-[15px] text-slate-900">
                      {language === 'EN' ? slot.name : slot.nameBn}
                    </h4>
                    <span
                      className={`inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        slot.isCore
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {slot.isCore ? 'Core Component' : 'Optional / Expansion'}
                    </span>
                  </div>
                </div>

                {/* Selected Component or Direct Sub-Option Buttons */}
                <div className="flex-1">
                  {selected ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={resolveImageUrl(selected.product.images?.[0])}
                          alt={selected.product.name}
                          className="w-12 h-12 object-contain rounded-xl bg-slate-50 p-1.5 border border-slate-100 flex-shrink-0"
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                          }}
                        />
                        <div>
                          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                            {selected.subOptionLabel} • {selected.product.brand}
                          </span>
                          <h5 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1">
                            {selected.product.name}
                          </h5>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 pl-2">
                        {slot.allowQty && (
                          <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1 border border-slate-200">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(slot.id, -1)}
                              className="w-7 h-7 rounded-lg bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold text-slate-900 min-w-[26px] text-center">
                              {selected.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(slot.id, 1)}
                              className="w-7 h-7 rounded-lg bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <div className="font-black text-sm sm:text-base text-slate-950 whitespace-nowrap">
                          ৳{itemPrice.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {slot.subOptions.map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => openPicker(slot.id, opt.id, opt.label)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white border border-slate-200 hover:border-blue-600 transition-colors cursor-pointer"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 min-w-[155px]">
                  {selected ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openPicker(slot.id, slot.subOptions[0].id, slot.subOptions[0].label)}
                        className="text-xs font-bold text-blue-700 hover:text-white px-3.5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-600 border border-blue-200 hover:border-blue-600 transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(slot.id)}
                        className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-xl transition-colors cursor-pointer"
                        title="Remove Component"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPicker(slot.id, slot.subOptions[0].id, slot.subOptions[0].label)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Compact Side-Panel Product Picker (No wasted top/side space) */}
      {drawerState && activeSlotConfig && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex justify-end"
          onClick={() => setDrawerState(null)}
        >
          <div
            className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Compact Header */}
            <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400">
                  {activeSlotConfig.icon}
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">
                    {drawerState.subOptionLabel}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {activeSlotConfig.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerState(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-option Quick Tabs + Search */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5 shrink-0">
              {activeSlotConfig.subOptions.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeSlotConfig.subOptions.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDrawerState({
                          slotId: activeSlotConfig.id,
                          subOptionId: opt.id,
                          subOptionLabel: opt.label,
                        })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        drawerState.subOptionId === opt.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search model or brand..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllCatalog(prev => !prev)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                    showAllCatalog
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {showAllCatalog ? 'All Shown' : 'Show All'}
                </button>
              </div>
            </div>

            {/* Product List */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {drawerProducts.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Info className="w-7 h-7 text-slate-400 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">No matching products found.</p>
                </div>
              ) : (
                drawerProducts.map(p => {
                  const price = p.discountPrice || p.regularPrice || p.price || 0;
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleSelectProduct(drawerState.slotId, drawerState.subOptionLabel, p)}
                      className="p-3 rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/20 cursor-pointer flex items-center justify-between gap-3 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={resolveImageUrl(p.images?.[0])}
                          alt={p.name}
                          className="w-12 h-12 object-contain rounded-xl bg-slate-50 p-1 border border-slate-100 shrink-0"
                          loading="lazy"
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                          }}
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            {p.brand}
                          </span>
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-blue-600 truncate">
                            {p.name}
                          </h4>
                          <span className="font-black text-xs sm:text-sm text-slate-950">
                            ৳{price.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
