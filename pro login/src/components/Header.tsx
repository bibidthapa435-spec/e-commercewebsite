import { useState } from 'react';
import { Search, ShoppingBag, X, User, LogOut, Camera } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onCartClick: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeSection: string;
  onSectionClick: (section: string) => void;
  userEmail: string | null;
  onSignInClick: () => void;
  onSignOut: () => void;
  userPhoto: string | null;
  onSetPhotoClick: () => void;
}

export default function Header({
  cartCount,
  onCartClick,
  searchQuery,
  onSearchChange,
  activeSection,
  onSectionClick,
  userEmail,
  onSignInClick,
  onSignOut,
  userPhoto,
  onSetPhotoClick
}: HeaderProps) {
  const [showSearchMobile, setShowSearchMobile] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const getInitial = (email: string) => {
    return email.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#fcfdfe]/80 backdrop-blur-md border-b border-[#eef1f6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => onSectionClick('home')}>
            <span className="font-display text-2xl font-bold tracking-tight text-[#0a0d14] flex items-center select-none">
              WALKIN<span className="text-[#5848ff] font-sans font-black text-3xl leading-none ml-0.5">.</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            {['home', 'shop', 'about'].map((item) => (
              <button
                key={item}
                onClick={() => onSectionClick(item)}
                className={`text-sm font-medium transition-all duration-200 capitalize relative py-1 ${
                  activeSection === item
                    ? 'text-[#5848ff]'
                    : 'text-[#555a64] hover:text-[#0a0d14]'
                }`}
              >
                {item}
                {activeSection === item && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#5848ff] rounded-full animate-fade-in" />
                )}
              </button>
            ))}
          </nav>

          {/* Search Bar & Bag Icon */}
          <div className="flex items-center space-x-4 flex-1 max-w-md justify-end md:flex-initial">
            {/* Desktop Search */}
            <div className="relative hidden sm:block w-64 md:w-80">
              <input
                type="text"
                placeholder="Search gadgets..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-[#8e95a5] text-sm rounded-full py-2.5 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all duration-300 font-sans"
              />
              <Search className="absolute right-3.5 top-3 w-4.5 h-4.5 text-[#8e95a5] pointer-events-none" />
            </div>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setShowSearchMobile(!showSearchMobile)}
              className="sm:hidden p-2 text-[#555a64] hover:text-[#0a0d14] transition-colors rounded-full hover:bg-[#f1f3f7]"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Shopping Bag Button */}
            <button
              onClick={onCartClick}
              className="p-2.5 text-[#0a0d14] hover:bg-[#f1f3f7] transition-all duration-200 rounded-full relative group"
              id="shopping-bag-btn"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5.5 h-5.5 stroke-[1.8] group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#5848ff] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-scale-in">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Profile / Login Action */}
            {userEmail ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center justify-center w-10.5 h-10.5 rounded-full bg-[#5848ff] text-white font-bold text-sm hover:bg-[#4737eb] transition-all duration-200 shadow-sm border border-[#5848ff]/10 hover:shadow overflow-hidden"
                  aria-label="User Account Menu"
                >
                  {userPhoto ? (
                    <img src={userPhoto} alt="User Profile" className="w-full h-full object-cover" />
                  ) : (
                    getInitial(userEmail)
                  )}
                </button>

                {showUserDropdown && (
                  <>
                    {/* Invisible backdrop helper for easy outside dismiss */}
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowUserDropdown(false)}
                    />
                    
                    <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl border border-[#eef1f6] shadow-xl py-2 animate-scale-in z-20">
                      <div className="px-4 py-3 border-b border-[#eef1f6]">
                        <p className="text-[10px] font-bold text-[#8e95a5] uppercase tracking-wider">Signed in as</p>
                        <p className="text-xs font-semibold text-[#0a0d14] truncate mt-0.5" title={userEmail}>
                          {userEmail}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onSetPhotoClick();
                          setShowUserDropdown(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-xs font-semibold text-[#555a64] hover:bg-slate-50 transition-colors text-left cursor-pointer border-b border-[#eef1f6]"
                      >
                        <Camera className="w-4 h-4 text-[#5848ff]" />
                        <span>Change Photo</span>
                      </button>
                      <button
                        onClick={() => {
                          onSignOut();
                          setShowUserDropdown(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-xs font-semibold text-red-600 hover:bg-red-50/50 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={onSignInClick}
                className="flex items-center gap-1.5 bg-[#5848ff] hover:bg-[#4737eb] text-white text-xs font-bold px-4 py-2.5 rounded-full transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-98"
                aria-label="Sign In"
              >
                <User className="w-4 h-4" />
                <span className="hidden xs:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Area */}
        {showSearchMobile && (
          <div className="sm:hidden pb-4 px-2 animate-fade-in">
            <div className="relative">
              <input
                type="text"
                placeholder="Search gadgets..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-[#8e95a5] text-sm rounded-full py-2.5 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all duration-300 font-sans"
                autoFocus
              />
              <button
                onClick={() => {
                  onSearchChange('');
                  setShowSearchMobile(false);
                }}
                className="absolute right-3.5 top-3 text-[#8e95a5]"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
