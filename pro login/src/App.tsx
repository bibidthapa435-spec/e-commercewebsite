import React, { useState, useEffect } from 'react';
import { Laptop, Smartphone, Camera, Check, ShoppingBag, Info, ShieldCheck, Heart, Database } from 'lucide-react';

import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import AdminLinksModal from './components/AdminLinksModal';
import EsewaCheckoutModal from './components/EsewaCheckoutModal';
import AuthModal from './components/AuthModal';
import SupabaseConsoleModal from './components/SupabaseConsoleModal';
import ProfilePhotoModal from './components/ProfilePhotoModal';
import { PRODUCTS } from './data';
import { Product, CartItem, SocialLinks } from './types';
import { supabase } from './lib/supabase';

export default function App() {
  // Authentication State
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('walkin_user_session') || null;
  });

  // Track active Supabase Auth sessions (e.g. after Google/GitHub OAuth redirect)
  useEffect(() => {
    async function checkSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const email = session.user.email;
          if (email) {
            localStorage.setItem('walkin_user_session', email);
            setUserEmail(email);
            // Sync to walkin_users list in localStorage so order history works seamlessly
            const users = JSON.parse(localStorage.getItem('walkin_users') || '[]');
            const userExists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
            if (!userExists) {
              users.push({
                name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || email.split('@')[0],
                email: email.toLowerCase(),
                password: '', // OAuth does not have password
                synced: true
              });
              localStorage.setItem('walkin_users', JSON.stringify(users));
            }
          }
        }
      } catch (err) {
        console.error('Error checking active Supabase session:', err);
      }
    }
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const email = session.user.email;
        if (email) {
          localStorage.setItem('walkin_user_session', email);
          setUserEmail(email);
        }
      } else if (_event === 'SIGNED_OUT') {
        localStorage.removeItem('walkin_user_session');
        setUserEmail(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState<string | null>(null);
  const [pendingAddToCartProduct, setPendingAddToCartProduct] = useState<{ product: Product, quantity: number } | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState(false);

  // Cart & Catalog State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('walkin_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeCategory, setActiveCategory] = useState<'all' | 'laptops' | 'mobile' | 'cameras'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHeaderSection, setActiveHeaderSection] = useState('home');

  // UI Modals & Drawers State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSocialLinksModalOpen, setIsSocialLinksModalOpen] = useState(false);
  const [isEsewaModalOpen, setIsEsewaModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isProfilePhotoModalOpen, setIsProfilePhotoModalOpen] = useState(false);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (userEmail) {
      setUserPhoto(localStorage.getItem('walkin_profile_photo_' + userEmail.toLowerCase()) || null);
    } else {
      setUserPhoto(null);
    }
  }, [userEmail]);

  const handlePhotoUpdate = (photoDataUrl: string | null) => {
    setUserPhoto(photoDataUrl);
    if (userEmail) {
      if (photoDataUrl) {
        localStorage.setItem('walkin_profile_photo_' + userEmail.toLowerCase(), photoDataUrl);
        showToast('Profile photo updated successfully!');
      } else {
        localStorage.removeItem('walkin_profile_photo_' + userEmail.toLowerCase());
        showToast('Profile photo removed.');
      }
    }
  };

  // Supabase Database Connection & Dynamic Catalog State
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Persistent Social Links
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(() => {
    const saved = localStorage.getItem('walkin_social_links');
    return saved ? JSON.parse(saved) : {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com'
    };
  });

  // Fetch orders from Supabase walkin_orders table
  const fetchUserOrdersHistory = async (email: string) => {
    setLoadingOrders(true);
    try {
      const { fetchUserOrders } = await import('./lib/supabase');
      const orders = await fetchUserOrders(email);
      if (orders) {
        setUserOrders(orders);
      }
    } catch (err) {
      console.error('Error fetching orders from Supabase:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Sync / fetch orders when userEmail changes
  useEffect(() => {
    if (userEmail) {
      fetchUserOrdersHistory(userEmail);
    } else {
      setUserOrders([]);
    }
  }, [userEmail]);

  // Load products and check connection status from Supabase on mount
  useEffect(() => {
    async function initSupabase() {
      try {
        const { fetchProducts, checkTableConnection } = await import('./lib/supabase');
        const isConnected = await checkTableConnection('walkin_products');
        setSupabaseConnected(isConnected);

        if (isConnected) {
          const liveProducts = await fetchProducts();
          if (liveProducts && liveProducts.length > 0) {
            setProducts(liveProducts);
          }
        }
      } catch (err) {
        console.error('Failed to initialize Supabase connection:', err);
        setSupabaseConnected(false);
      }
    }
    initSupabase();
  }, []);

  // Load social links from Supabase on mount
  useEffect(() => {
    async function loadSocialLinks() {
      try {
        const { fetchSetting } = await import('./lib/supabase');
        const saved = await fetchSetting<SocialLinks>('social_links');
        if (saved) {
          setSocialLinks(saved);
        }
      } catch (e) {}
    }
    loadSocialLinks();
  }, []);

  // Save cart changes to local storage
  useEffect(() => {
    localStorage.setItem('walkin_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Handle Toast popups
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Add Item to Cart (Login Required)
  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!userEmail) {
      setPendingAddToCartProduct({ product, quantity });
      setAuthModalMessage('Please sign in with your email and password to select products and add them to your cart.');
      setIsAuthModalOpen(true);
      return;
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        showToast(`Updated ${product.name} quantity in your bag!`);
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      showToast(`Added ${product.name} to your shopping bag!`);
      return [...prev, { product, quantity }];
    });
  };

  const handleCardAddToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    handleAddToCart(product, 1);
  };

  // Handle Authentication Helpers
  const handleAuthSuccess = (email: string) => {
    setUserEmail(email);
    localStorage.setItem('walkin_user_session', email);
    showToast(`Successfully signed in as ${email}!`);

    // Complete pending addition if any
    if (pendingAddToCartProduct) {
      const { product, quantity } = pendingAddToCartProduct;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity }];
      });
      showToast(`Added ${product.name} to your shopping bag!`);
      setPendingAddToCartProduct(null);
    }

    if (pendingCheckout) {
      setPendingCheckout(false);
      setIsEsewaModalOpen(true);
    }
  };

  const handleSignOut = async () => {
    setUserEmail(null);
    localStorage.removeItem('walkin_user_session');
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase sign out error:', e);
    }
    showToast('Signed out successfully.');
  };

  // Edit quantity in cart drawer
  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  // Remove item from cart drawer
  const handleRemoveCartItem = (productId: string) => {
    const item = cartItems.find((i) => i.product.id === productId);
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
    if (item) {
      showToast(`Removed ${item.product.name} from your bag.`);
    }
  };

  // Save configured social links
  const handleSaveSocialLinks = async (links: SocialLinks) => {
    setSocialLinks(links);
    localStorage.setItem('walkin_social_links', JSON.stringify(links));
    try {
      const { saveSetting } = await import('./lib/supabase');
      const ok = await saveSetting('social_links', links);
      if (ok) {
        showToast('Social links synchronized with Supabase!');
      } else {
        showToast('Social links updated locally!');
      }
    } catch (err) {
      showToast('Social links updated locally!');
    }
  };

  // Trigger payment complete
  const handlePaymentSuccess = () => {
    setCartItems([]);
    showToast('Transaction complete! Thank you for purchasing.');
    if (userEmail) {
      setTimeout(() => {
        fetchUserOrdersHistory(userEmail);
      }, 1500);
    }
  };

  // Categorized filters
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'laptops':
        return <Laptop className="w-5 h-5 text-[#5848ff]" />;
      case 'mobile':
        return <Smartphone className="w-5 h-5 text-[#5848ff]" />;
      case 'cameras':
        return <Camera className="w-5 h-5 text-[#5848ff]" />;
      default:
        return null;
    }
  };

  // Filter products by search & category selector (uses dynamic state fetched from Supabase!)
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || prod.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Grouped lists for "All" layout
  const laptopsList = filteredProducts.filter((p) => p.category === 'laptops');
  const mobileList = filteredProducts.filter((p) => p.category === 'mobile');
  const camerasList = filteredProducts.filter((p) => p.category === 'cameras');

  // Smooth click scroll/nav handler
  const handleHeaderSectionClick = (section: string) => {
    setActiveHeaderSection(section);
    if (section === 'home' || section === 'shop') {
      setActiveCategory('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (section === 'about') {
      const el = document.getElementById('about-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafc] text-[#0a0d14] font-sans antialiased flex flex-col justify-between">
      
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#0a0d14] text-white py-3.5 px-6 rounded-2xl shadow-xl border border-slate-800 flex items-center space-x-3 max-w-sm animate-slide-up">
          <div className="w-2 h-2 rounded-full bg-[#5848ff] animate-ping" />
          <span className="text-xs font-semibold tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* Header element */}
      <Header
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeSection={activeHeaderSection}
        onSectionClick={handleHeaderSectionClick}
        userEmail={userEmail}
        onSignInClick={() => {
          setAuthModalMessage(null);
          setIsAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
        userPhoto={userPhoto}
        onSetPhotoClick={() => setIsProfilePhotoModalOpen(true)}
      />

      {/* Main Showcase Layout */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Main Title Banner section */}
        <section className="mb-10 text-left">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0a0d14] mb-3 select-none">
            Popular Arrivals
          </h1>
          <p className="text-sm sm:text-base text-[#8e95a5] font-medium leading-relaxed">
            Curated gadgets just for you.
          </p>
        </section>

        {/* Dynamic Category Nav Selector Pills & Supabase Status */}
        <section className="mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-3 items-center">
            {([
              { id: 'all', label: 'All' },
              { id: 'laptops', label: 'Laptops' },
              { id: 'mobile', label: 'Mobile' },
              { id: 'cameras', label: 'Cameras' }
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveCategory(tab.id);
                  if (activeHeaderSection !== 'shop') {
                    setActiveHeaderSection('shop');
                  }
                }}
                className={`font-sans text-xs font-bold px-6 py-3 rounded-full border transition-all duration-200 select-none ${
                  activeCategory === tab.id
                    ? 'bg-[#0a0d14] text-white border-[#0a0d14] shadow-md hover:shadow-lg'
                    : 'bg-[#f1f3f7] text-[#555a64] border-transparent hover:bg-[#e2e8f0] hover:text-[#0a0d14]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="group flex items-center gap-2 bg-white hover:bg-slate-50 text-xs font-bold px-4 py-3 rounded-full border border-[#eef1f6] transition-all duration-200 shadow-sm hover:shadow active:scale-98"
            >
              <Database className={`w-3.5 h-3.5 text-indigo-500 group-hover:rotate-12 transition-transform`} />
              <div className={`w-2 h-2 rounded-full ${
                supabaseConnected === true 
                  ? 'bg-emerald-500 animate-pulse' 
                  : supabaseConnected === false 
                  ? 'bg-amber-500 animate-pulse' 
                  : 'bg-slate-400'
              }`} />
              <span className="text-[#555a64] font-semibold">
                {supabaseConnected === true 
                  ? 'Supabase: Connected' 
                  : supabaseConnected === false 
                  ? 'Supabase: Setup Needed' 
                  : 'Supabase: Connecting...'}
              </span>
            </button>
          </div>
        </section>

        {/* Search empty state */}
        {filteredProducts.length === 0 && (
          <div className="bg-white rounded-3xl border border-[#eef1f6] p-12 text-center max-w-md mx-auto my-12 shadow-sm animate-fade-in">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="font-display font-bold text-lg text-[#0a0d14] mb-2">No gadgets found</h3>
            <p className="text-xs text-[#8e95a5] leading-relaxed">
              We couldn't find any arrivals matching "{searchQuery}". Check your spelling or try searching for another product category.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-6 text-xs font-bold text-white bg-[#5848ff] hover:bg-[#4737eb] px-5 py-2.5 rounded-full transition-colors"
            >
              Clear Search Query
            </button>
          </div>
        )}

        {/* Grid Display based on Active Category */}
        {activeCategory === 'all' ? (
          /* Multi-Section Detailed Layout */
          <div className="space-y-16">
            
            {/* Laptops category block */}
            {laptopsList.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#eef1f6] pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-[#5848ff]/10 rounded-xl">
                      {getCategoryIcon('laptops')}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0a0d14] tracking-tight">
                      Laptops
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveCategory('laptops')}
                    className="text-xs font-bold text-[#5848ff] hover:text-[#4737eb] hover:underline flex items-center transition-all"
                  >
                    View All
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {laptopsList.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={setSelectedProduct}
                      onAddToCart={handleCardAddToCart}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Mobile category block */}
            {mobileList.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#eef1f6] pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-[#5848ff]/10 rounded-xl">
                      {getCategoryIcon('mobile')}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0a0d14] tracking-tight">
                      Mobile
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveCategory('mobile')}
                    className="text-xs font-bold text-[#5848ff] hover:text-[#4737eb] hover:underline flex items-center transition-all"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {mobileList.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={setSelectedProduct}
                      onAddToCart={handleCardAddToCart}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Cameras category block */}
            {camerasList.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#eef1f6] pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-[#5848ff]/10 rounded-xl">
                      {getCategoryIcon('cameras')}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0a0d14] tracking-tight">
                      Cameras
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveCategory('cameras')}
                    className="text-xs font-bold text-[#5848ff] hover:text-[#4737eb] hover:underline flex items-center transition-all"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {camerasList.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={setSelectedProduct}
                      onAddToCart={handleCardAddToCart}
                    />
                  ))}
                </div>
              </section>
            )}

          </div>
        ) : (
          /* Single-Section Grid filtered layout */
          <section className="space-y-6 animate-fade-in">
            <div className="flex items-center space-x-3 border-b border-[#eef1f6] pb-4">
              <div className="p-2.5 bg-[#5848ff]/10 rounded-xl">
                {getCategoryIcon(activeCategory)}
              </div>
              <h2 className="font-display text-xl font-bold text-[#0a0d14] tracking-tight capitalize">
                {activeCategory} ({filteredProducts.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setSelectedProduct}
                  onAddToCart={handleCardAddToCart}
                />
              ))}
            </div>
          </section>
        )}

        {/* Dynamic "About us" detailed card below to make it fully fledged */}
        <section id="about-section" className="mt-28 bg-white border border-[#eef1f6] rounded-[32px] p-8 sm:p-12 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#5848ff]/5 rounded-full blur-3xl" />
          <div className="relative z-10 max-w-2xl">
            <span className="text-[10px] font-bold text-[#5848ff] uppercase tracking-widest block mb-2">
              Our Vision
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0a0d14] tracking-tight mb-4">
              Premium Hardware. Direct Shipping.
            </h2>
            <p className="text-sm text-[#555a64] leading-relaxed mb-6">
              At WALKIN., we source the world's most innovative tech gadgets, high-capacity developers notebooks, and full-frame visual setups. By bypassing intermediate logistics, we ensure pristine quality control and direct home delivery within minutes of verification.
            </p>
            <div className="grid grid-cols-2 gap-6 text-xs text-[#0a0d14] font-semibold">
              <div className="flex items-center space-x-2.5">
                <div className="p-1 bg-emerald-50 text-[#60b246] rounded-full">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>100% Authorized Reseller</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <div className="p-1 bg-emerald-50 text-[#60b246] rounded-full">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Secure Digital Checkout</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer component */}
      <Footer
        socialLinks={socialLinks}
        onEditLinksClick={() => setIsSocialLinksModalOpen(true)}
      />

      {/* Side Slide-out Drawer: Shopping Bag */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          if (!userEmail) {
            setPendingCheckout(true);
            setAuthModalMessage('Please sign in with your email and password to proceed with checkout and purchase.');
            setIsAuthModalOpen(true);
          } else {
            setIsEsewaModalOpen(true);
          }
        }}
      />

      {/* Popups & Modals */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* User authentication signup / signin modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingAddToCartProduct(null);
          setPendingCheckout(false);
          setAuthModalMessage(null);
        }}
        onSuccess={handleAuthSuccess}
        message={authModalMessage}
      />

      {/* Social links configuration modal */}
      <AdminLinksModal
        isOpen={isSocialLinksModalOpen}
        onClose={() => setIsSocialLinksModalOpen(false)}
        socialLinks={socialLinks}
        onSaveLinks={handleSaveSocialLinks}
      />

      {/* eSewa digital transaction gateway modal */}
      <EsewaCheckoutModal
        isOpen={isEsewaModalOpen}
        onClose={() => setIsEsewaModalOpen(false)}
        cartItems={cartItems}
        onPaymentSuccess={handlePaymentSuccess}
        userEmail={userEmail}
      />

      {/* Supabase integration and order history console modal */}
      <SupabaseConsoleModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        isConnected={supabaseConnected}
        userEmail={userEmail}
        userOrders={userOrders}
        loadingOrders={loadingOrders}
      />

      {/* User webcam & file-upload profile photo setup modal */}
      <ProfilePhotoModal
        isOpen={isProfilePhotoModalOpen}
        onClose={() => setIsProfilePhotoModalOpen(false)}
        userEmail={userEmail}
        onPhotoUpdate={handlePhotoUpdate}
        currentPhoto={userPhoto}
      />

    </div>
  );
}
