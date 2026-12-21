import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Logo } from '../common/Logo';
import { useStaggerReveal, useScrollReveal } from '../../hooks/useScrollReveal';
import {
  PhoneCall,
  Mail,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Clock,
  ChevronRight,
  MapPin,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentView, setFilters, getCardsBySection, siteSettings } = useStore();
  const footer = siteSettings?.footer || {};
  const valueCards = getCardsBySection('value-proposition');
  const { containerRef: valueRef, inView: valueInView } = useStaggerReveal<HTMLDivElement>(4);
  const { ref: colRef, inView: colInView } = useScrollReveal<HTMLDivElement>();

  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Truck': return <Truck className="w-5 h-5" />;
      case 'CreditCard': return <CreditCard className="w-5 h-5" />;
      case 'RotateCcw': return <RotateCcw className="w-5 h-5" />;
      default: return <ShieldCheck className="w-5 h-5" />;
    }
  };

  return (
    <footer className="bg-white text-slate-900 pt-10 pb-10 border-t border-slate-200 mt-6">
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 space-y-12">
        
        {/* 1. Value Proposition Banner */}
        <div ref={valueRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 p-6 rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/90 border border-blue-100 shadow-xs">
          {valueCards && valueCards.length > 0 ? (
            valueCards.map((card, idx) => (
              <div 
                key={card.id || idx} 
                className={`stagger-item ${valueInView ? 'in-view' : ''} flex items-center space-x-3.5`}
              >
                <div 
                  className="p-3 rounded-xl shadow-xs"
                  style={{
                    backgroundColor: card.backgroundColor || '#eff6ff',
                    color: card.accentColor || '#2563eb'
                  }}
                >
                  {renderIcon(card.icon)}
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm">{card.title}</h4>
                  <p className="text-[11px] text-slate-700 font-semibold">{card.subtitle || card.description}</p>
                </div>
              </div>
            ))
          ) : (
            <>
              <div className={`stagger-item ${valueInView ? 'in-view' : ''} flex items-center space-x-3.5`}>
                <div className="p-3 rounded-xl bg-blue-100 text-blue-700 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm">100% Genuine Tech</h4>
                  <p className="text-[11px] text-slate-700 font-semibold">Official Brand Warranty</p>
                </div>
              </div>

              <div className={`stagger-item ${valueInView ? 'in-view' : ''} flex items-center space-x-3.5`}>
                <div className="p-3 rounded-xl bg-orange-100 text-orange-700 shadow-xs">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm">Fast BD Delivery</h4>
                  <p className="text-[11px] text-slate-700 font-semibold">24h Dhaka, 48h Nationwide</p>
                </div>
              </div>

              <div className={`stagger-item ${valueInView ? 'in-view' : ''} flex items-center space-x-3.5`}>
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 shadow-xs">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm">Cash on Delivery</h4>
                  <p className="text-[11px] text-slate-700 font-semibold">Pay After Checking</p>
                </div>
              </div>

              <div className={`stagger-item ${valueInView ? 'in-view' : ''} flex items-center space-x-3.5`}>
                <div className="p-3 rounded-xl bg-purple-100 text-purple-700 shadow-xs">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm">Easy Returns</h4>
                  <p className="text-[11px] text-slate-700 font-semibold">7 Days Replacement</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 2. Main Footer Columns */}
        <div ref={colRef} className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 transition-all duration-700 ${colInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          
          {/* Column 1: Brand & Contact Info */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <Logo size="xl" variant="auto" showTagline={true} />
            </div>

            <p className="text-xs text-slate-800 font-medium leading-relaxed max-w-sm">
              {footer.aboutText || 'My Computer is Bangladesh’s premier technology destination. We deliver top-tier Smart Cameras, Enterprise Networking, Licensed Software, Servers, High-Speed Storage, Accessories, Gadgets & Gaming Gear with unmatched official warranty support.'}
            </p>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-blue-600 shrink-0" />
                <a
                  href={`tel:${(footer.hotline || '+8801400523305').replace(/[^\d+]/g, '')}`}
                  className="font-bold text-slate-950 hover:text-blue-600 transition-colors"
                >
                  Hotline: {footer.hotline || '+880 1400-523305'}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                <Mail className="w-4 h-4 text-slate-600 shrink-0" />
                <a
                  href={`mailto:${footer.email || 'salesmycomputer2025@gmail.com'}`}
                  className="hover:text-blue-600 transition-colors"
                >
                  {footer.email || 'salesmycomputer2025@gmail.com'}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 font-medium">
                <Clock className="w-4 h-4 text-slate-600 shrink-0" />
                <span>{footer.openingHours || 'Daily: 10:00 AM - 8:00 PM'}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Popular Categories */}
          <div className="space-y-3">
            <h4 className="font-black text-slate-950 text-xs uppercase tracking-wider">
              Top Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'camera' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Cameras &amp; Security
                </button>
              </li>
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'networking' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Routers &amp; Networking
                </button>
              </li>
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'software' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Genuine Software
                </button>
              </li>
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'server' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Enterprise Servers
                </button>
              </li>
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'storage' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> NVMe SSDs &amp; NAS
                </button>
              </li>
              <li>
                <button onClick={() => { setFilters(p => ({ ...p, category: 'gaming' })); setCurrentView('shop'); }} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Esports Gaming Gear
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div className="space-y-3">
            <h4 className="font-black text-slate-950 text-xs uppercase tracking-wider">
              Customer Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-800 font-semibold">
              <li>
                <button onClick={() => setCurrentView('order-tracking')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> Track Your Order
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('store-locator')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> Store Locations in BD
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('user-dashboard')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> Warranty Claims &amp; Status
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('contact')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> Contact Support
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('about')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors">
                  <ChevronRight className="w-3 h-3 text-slate-500" /> About My Computer
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('admin')} className="hover:text-blue-600 flex items-center gap-1.5 transition-colors text-indigo-600 font-bold">
                  <ChevronRight className="w-3 h-3 text-indigo-500" /> Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Branches */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-950 text-xs uppercase tracking-wider">
                Our Outlets
              </h4>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                2 Official Branches
              </span>
            </div>

            <div className="space-y-3 text-xs text-slate-800">
              {/* Branch 1: Satkhira */}
              <div className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 hover:border-blue-300 transition-all space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-950">
                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{footer.branch1Title || 'Satkhira Branch'}</span>
                </div>
                <p className="text-[11px] text-slate-700 font-medium leading-relaxed pl-5">
                  {footer.branch1 || 'Opposite Narikel Tola Truck Stand, Satkhira'}
                </p>
                {footer.branch1Phone && (
                  <p className="text-[10px] font-mono font-semibold text-slate-500 pl-5">
                    Phone: <a href={`tel:${footer.branch1Phone.replace(/[^\d+]/g, '')}`} className="hover:text-blue-600">{footer.branch1Phone}</a>
                  </p>
                )}
              </div>

              {/* Branch 2: Jashore */}
              <div className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 hover:border-blue-300 transition-all space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-950">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{footer.branch2Title || 'Jashore Branch'}</span>
                </div>
                <p className="text-[11px] text-slate-700 font-medium leading-relaxed pl-5">
                  {footer.branch2 || 'Jess Tower, Lift 4, Jashore'}
                </p>
                {footer.branch2Phone && (
                  <p className="text-[10px] font-mono font-semibold text-slate-500 pl-5">
                    Phone: <a href={`tel:${footer.branch2Phone.replace(/[^\d+]/g, '')}`} className="hover:text-emerald-600">{footer.branch2Phone}</a>
                  </p>
                )}
              </div>

              <button
                onClick={() => setCurrentView('store-locator')}
                className="text-blue-600 hover:text-blue-700 font-bold text-xs flex items-center gap-1 pt-1 group"
              >
                <span>View Map &amp; Full Locations</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* 4. Copyright & Legal */}
        <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-700 font-semibold flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>{footer.copyrightText || footer.copyright || '© 2026 My Computer BD Ltd. All Rights Reserved.'}</p>
          <div className="flex space-x-4">
            <a href="#privacy" className="hover:underline">Privacy Policy</a>
            <a href="#terms" className="hover:underline">Terms of Service</a>
            <a href="#sitemap" className="hover:underline">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
