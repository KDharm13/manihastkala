import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, Heart, Search, Sun, Moon, User, ChevronDown, Menu, X, Shield 
} from 'lucide-react';
import CartDrawer from './CartDrawer';
import WishlistDrawer from './WishlistDrawer';

const Navbar = () => {
  const { cartItems, isCartOpen, setIsCartOpen } = useCart();
  const { wishlistItems, isWishlistOpen, setIsWishlistOpen } = useWishlist();
  
  const navigate = useNavigate();
  const location = useLocation();

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('mani_theme') === 'dark' || 
      (!localStorage.getItem('mani_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('mani_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('mani_theme', 'light');
    }
  }, [isDarkMode]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleCategoryClick = (category) => {
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate(`/?category=${encodeURIComponent(category)}`);
  };

  const handleOccasionClick = (occasion) => {
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate(`/?occasion=${encodeURIComponent(occasion)}`);
  };

  const handleArtisanClick = (artisanId) => {
    setIsMegaMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate(`/?artisan=${encodeURIComponent(artisanId)}`);
  };

  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-40 w-full glassmorphism transition-all duration-300 shadow-sm border-b border-brand-primary/5 dark:border-brand-darkBorder">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Mobile Menu Icon */}
          <div className="flex items-center md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-brand-primary dark:text-brand-secondary p-1.5 rounded-lg hover:bg-brand-primary/5 transition-all"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-1 md:flex-none flex justify-center md:justify-start">
            <Link to="/" className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary tracking-wide select-none">
              Mani's <span className="text-brand-secondary dark:text-brand-accent">Hastkala</span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 font-sans text-xs font-semibold uppercase tracking-wider text-brand-text dark:text-brand-darkText">
            <Link to="/" className="hover:text-brand-secondary transition-colors py-2">Home</Link>
            
            {/* Mega Menu Toggle */}
            <div 
              className="relative py-2"
              onMouseEnter={() => setIsMegaMenuOpen(true)}
              onMouseLeave={() => setIsMegaMenuOpen(false)}
            >
              <button className="flex items-center gap-1 hover:text-brand-secondary transition-colors focus:outline-none uppercase">
                <span>Shop Collection</span>
                <ChevronDown size={14} className={`transform transition-transform ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Mega Menu Dropdown */}
              <AnimatePresence>
                {isMegaMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-1/2 transform -translate-x-1/2 top-full w-[220px] bg-brand-bg dark:bg-brand-darkCard rounded-2xl shadow-premium-lg border border-brand-primary/10 dark:border-brand-darkBorder p-6 grid grid-cols-1 gap-4 text-left normal-case z-50 text-brand-text dark:text-brand-darkText"
                  >
                    {/* Column 1: Shop by Category */}
                    <div className="space-y-4">
                      <h4 className="font-serif font-bold text-brand-primary dark:text-brand-secondary border-b border-brand-primary/10 dark:border-brand-darkBorder pb-2 text-sm">
                        Shop by Craft
                      </h4>
                      <div className="flex flex-col gap-2.5 text-xs font-medium text-brand-muted dark:text-gray-300">
                        {['Bangles', 'Waist Belt', 'Jewellery', 'Toys', 'Flowers', 'Keychain', 'Idol'].map((cat) => (
                          <button 
                            key={cat} 
                            onClick={() => handleCategoryClick(cat)}
                            className="hover:text-brand-primary dark:hover:text-brand-secondary transition-colors text-left"
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/track" className="hover:text-brand-secondary transition-colors py-2">Track Order</Link>
          </nav>

          {/* Icons Menu */}
          <div className="flex items-center gap-3 sm:gap-4 text-brand-primary dark:text-brand-secondary">
            
            {/* Search Toggle */}
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-full hover:bg-brand-primary/5 transition-colors focus:outline-none"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            {/* Wishlist Trigger */}
            <button 
              onClick={() => setIsWishlistOpen(true)}
              className="p-2 rounded-full hover:bg-brand-primary/5 transition-colors focus:outline-none relative"
              aria-label="Wishlist"
            >
              <Heart size={19} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white rounded-full text-[9px] font-bold h-4 w-4 flex items-center justify-center animate-pulse">
                  {wishlistItems.length}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="p-2 rounded-full hover:bg-brand-primary/5 transition-colors focus:outline-none relative"
              aria-label="Cart"
            >
              <ShoppingBag size={19} />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-primary text-white rounded-full text-[9px] font-bold h-4 w-4 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setIsProfileOpen(true)}
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              <button 
                className="p-2 rounded-full hover:bg-brand-primary/5 transition-colors focus:outline-none"
                aria-label="User profile"
              >
                <User size={19} />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute right-0 top-full w-48 bg-brand-bg dark:bg-brand-darkCard rounded-xl shadow-premium-lg border border-brand-primary/10 dark:border-brand-darkBorder p-2 text-xs font-medium z-50 text-brand-text dark:text-brand-darkText flex flex-col gap-1"
                  >
                    <Link to="/track" className="px-3 py-2 rounded-lg hover:bg-brand-primary/5 dark:hover:bg-brand-darkBorder transition-all flex items-center gap-2">
                      <ShoppingBag size={13} />
                      <span>Track Order</span>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode Toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-brand-primary/5 transition-colors focus:outline-none"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </div>

        {/* Mobile menu navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden w-full border-t border-brand-primary/5 bg-brand-bg dark:bg-brand-darkCard overflow-hidden text-sm text-brand-text dark:text-brand-darkText"
            >
              <div className="px-4 py-6 space-y-4 flex flex-col font-medium">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-brand-primary transition-colors">Home</Link>
                
                <div className="space-y-2">
                  <span className="text-xs uppercase text-brand-muted tracking-wider">Shop Crafts</span>
                  <div className="grid grid-cols-2 gap-2 pl-2">
                    {['Bangles', 'Waist Belt', 'Jewellery', 'Toys', 'Flowers', 'Keychain', 'Idol'].map((cat) => (
                      <button 
                        key={cat} 
                        onClick={() => handleCategoryClick(cat)}
                        className="text-xs text-left hover:text-brand-primary transition-colors"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <Link to="/track" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-brand-primary transition-colors">Track Order</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Global Drawers */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <WishlistDrawer isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />

      {/* Search Overlay Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-brand-primary/10 backdrop-blur-md"
            />

            {/* Search Input Box */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="relative w-full max-w-xl bg-brand-bg dark:bg-brand-darkCard rounded-2xl shadow-premium-lg border border-brand-primary/10 dark:border-brand-darkBorder p-5 z-10 flex flex-col gap-3"
            >
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search size={20} className="absolute left-4 text-brand-muted" />
                <input
                  type="text"
                  placeholder="Search for handcrafts, bangles, keychains..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-brand-darkBg py-3.5 pl-12 pr-12 rounded-xl text-sm border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-brand-secondary text-brand-text dark:text-brand-darkText placeholder-brand-muted"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 p-1 text-brand-muted hover:text-brand-text dark:hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </form>
              <div className="flex flex-wrap gap-2 items-center text-xs mt-1">
                <span className="text-brand-muted">Suggested:</span>
                {['Bangles', 'Crochet', 'Idol', 'Kamarbandh', 'Festive'].map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      navigate(`/?search=${encodeURIComponent(term)}`);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="px-2.5 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 hover:bg-brand-primary/10 rounded-full text-brand-primary dark:text-brand-secondary transition-all font-semibold"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
