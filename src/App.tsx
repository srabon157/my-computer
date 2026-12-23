import React, { useState, useEffect, useRef } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileNav } from './components/layout/MobileNav';

// Home Section Components
import { HeroSlider } from './components/home/HeroSlider';
import { CategoryGrid } from './components/home/CategoryGrid';
import { BestSellers } from './components/home/BestSellers';
import { FeaturedProducts } from './components/home/FeaturedProducts';
import { NetworkingShowcase } from './components/home/NetworkingShowcase';
import { GamingZone } from './components/home/GamingZone';
import { EzvizCameraShowcase } from './components/home/EzvizCameraShowcase';
import { LgMonitorPage } from './components/pages/LgMonitorPage';
import { AsusMonitorPage } from './components/pages/AsusMonitorPage';

// View Pages
import { ShopPage } from './components/shop/ShopPage';
import { ProductDetailPage } from './components/product/ProductDetailPage';
import { PCBuilderPage } from './components/pc-builder/PCBuilderPage';
import { CCBuilderPage } from './components/cc-builder/CCBuilderPage';
import { ComparePage } from './components/compare/ComparePage';
import { CheckoutPage } from './components/cart/CheckoutPage';
import { OrderTracking } from './components/user/OrderTracking';
import { UserDashboard } from './components/user/UserDashboard';
import { StoreLocatorPage } from './components/pages/StoreLocatorPage';
import { BlogPage } from './components/pages/BlogPage';
import { OffersPage } from './components/pages/OffersPage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import { AdminPage } from './components/pages/AdminPage';

// Modals & Extra
import { CartDrawer } from './components/cart/CartDrawer';
import { ProductDetailModal } from './components/product/ProductDetailModal';
import { AiSearchModal } from './components/modals/AiSearchModal';
import { ToastContainer } from './components/extra/ToastContainer';
import { LiveChatWidget } from './components/extra/LiveChatWidget';

const MainContent: React.FC = () => {
  const { currentView, siteSettings } = useStore();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [pageKey, setPageKey] = useState(0);
  const prevView = useRef(currentView);

  useEffect(() => {
    if (currentView !== prevView.current) {
      prevView.current = currentView;
      setPageKey(k => k + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentView]);

  const renderView = () => {
    switch (currentView) {
      case 'home': {
        const sec = siteSettings?.homepage?.sections || {};
        return (
          <div className="w-full flex flex-col gap-10 sm:gap-14 lg:gap-16">
            {sec.heroSlider !== false && <HeroSlider />}
            {sec.featuredCategories !== false && <CategoryGrid />}
            {sec.latestArrivals !== false && <BestSellers />}
            <EzvizCameraShowcase />
            {sec.featuredProducts !== false && <FeaturedProducts />}
            <NetworkingShowcase />
            {sec.gamingZone !== false && <GamingZone />}
          </div>
        );
      }
      case 'lg-monitors':
        return <LgMonitorPage />;
      case 'asus-monitors':
        return <AsusMonitorPage />;
      case 'shop':
        return <ShopPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'pc-builder':
        return <PCBuilderPage />;
      case 'cc-builder':
        return <CCBuilderPage />;
      case 'compare':
        return <ComparePage />;
      case 'cart':
        return <CheckoutPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-tracking':
        return <OrderTracking />;
      case 'user-dashboard':
        return <UserDashboard />;
      case 'store-locator':
        return <StoreLocatorPage />;
      case 'blog':
        return <BlogPage />;
      case 'offers':
        return <OffersPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return (
          <div className="flex flex-col gap-5 sm:gap-7">
            <HeroSlider />
            <CategoryGrid />
            <BestSellers />
            <FeaturedProducts />
          </div>
        );
    }
  };

  // Dedicated Full-Screen View for Admin Dashboard (Prevents Storefront Layout & Animation Stacking Issues)
  if (currentView === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <AdminPage />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950 font-sans">
      <Header onOpenCart={() => setIsCartOpen(true)} />

      <main
        key={pageKey}
        className="grow w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-6 sm:pt-8 pb-24 md:pb-16 page-enter"
      >
        {renderView()}
      </main>

      <Footer />
      <MobileNav onOpenCart={() => setIsCartOpen(true)} />

      {/* Global Modals & Notifications */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <ProductDetailModal />
      <AiSearchModal />
      <ToastContainer />
      <LiveChatWidget />
    </div>
  );
};

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[App ErrorBoundary]:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              An unexpected error occurred. Please reload the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <MainContent />
      </StoreProvider>
    </AppErrorBoundary>
  );
}
