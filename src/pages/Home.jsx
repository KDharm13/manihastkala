import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  Sparkles, CheckCircle, ChevronLeft, ChevronRight, ArrowDown, 
  HelpCircle, Star, Send, ShieldCheck, Leaf, Heart, Award, CreditCard, Ship, Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import IndiaCraftMap from '../components/IndiaCraftMap';
import { getProducts, SEED_ARTISANS } from '../services/dbService';

const CATEGORIES = [
  { name: 'All', icon: '✨', desc: 'Full Collection' },
  { name: 'Bangles', icon: '💫', desc: 'Silk thread & Glass chooriyan' },
  { name: 'Waist Belt', icon: '🎗️', desc: 'Navratri mirror Kamarbandh' },
  { name: 'Jewellery', icon: '💍', desc: 'Jhumkas & Terracotta sets' },
  { name: 'Toys', icon: '🧸', desc: 'Wooden puppets & Clay dolls' },
  { name: 'Flowers', icon: '🌸', desc: 'Crochet bouquets & Garlands' },
  { name: 'Idol', icon: '🕉️', desc: 'Knitted crochet deities' }
];

const WHY_CHOOSE_US = [
  { icon: Heart, title: '100% Handcrafted', desc: 'Lovingly made by hand, carrying the unique touch of rural artisans.' },
  { icon: Leaf, title: 'Eco Friendly', desc: 'Sculpted from river silt clay, cotton threads, and organic pigments.' },
  { icon: Award, title: 'Premium Quality', desc: 'Meticulous wrap stitches, gold plating, and robust wood selections.' },
  { icon: Ship, title: 'Secure Shipping', desc: 'Fully trackable national delivery with drop-resistant packaging.' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Encrypted online orders and cash-on-delivery options.' }
];

const TESTIMONIALS = [
  {
    name: "Bhavya Shah",
    location: "Surat, Gujarat",
    rating: 5,
    comment: "The Navratri Waist Belt is incredibly beautiful! The mirrors shine perfectly, and you can feel the weight of authentic craftsmanship. Worth every rupee.",
    avatar: "https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150",
    verified: true
  },
  {
    name: "Twisha Moradiya",
    location: "Gandhinagar",
    rating: 5,
    comment: "I bought the Crochet Krishna Idol for our home temple. Bal Krishna's face details are so sweet and neatly knitted. My grandmother is in love with it!",
    avatar: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150",
    verified: true
  },
  {
    name: "Darshan Parmar",
    location: "Ahmedabad",
    rating: 5,
    comment: "Stunning Terracotta Necklace Set. It's so lightweight, and the hand-painted details are gorgeous. I get compliments every time I wear it.",
    avatar: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150",
    verified: true
  }
];

const FAQ = [
  { q: "Are these products truly handmade?", a: "Yes, 100%! Every item in our store is individually hand-wrapped, carved, painted, or knitted by rural master artisans across India. No mass-factory production is used." },
  { q: "How long does shipping take?", a: "We ship from our artisan hubs within 24-48 hours. Orders usually arrive at your doorstep within 3-5 business days. You will receive a tracking link via email/SMS." },
  { q: "Can I return a product if I'm not satisfied?", a: "We stand by our artisans' quality. We offer a hassle-free 7-day return policy. If you receive a damaged or unsatisfied item, simply raise a ticket in 'Track Order' or email us." },
  { q: "How does the payment process work?", a: "We accept secure credit/debit cards, UPI, Netbanking, and Cash on Delivery (COD). Local payment orders are safely routed through Razorpay integration." }
];

const INSTAGRAM = [
  "https://images.pexels.com/photos/12316499/pexels-photo-12316499.jpeg?auto=compress&cs=tinysrgb&w=300",
  "https://images.pexels.com/photos/10475794/pexels-photo-10475794.jpeg?auto=compress&cs=tinysrgb&w=300",
  "https://images.pexels.com/photos/14530087/pexels-photo-14530087.jpeg?auto=compress&cs=tinysrgb&w=300",
  "https://images.pexels.com/photos/11915353/pexels-photo-11915353.jpeg?auto=compress&cs=tinysrgb&w=300",
  "https://images.pexels.com/photos/10543666/pexels-photo-10543666.jpeg?auto=compress&cs=tinysrgb&w=300",
  "https://images.pexels.com/photos/6152263/pexels-photo-6152263.jpeg?auto=compress&cs=tinysrgb&w=300"
];

const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Parse URL search parameters for state synchronization
  const queryParams = new URLSearchParams(location.search);
  const urlSearch = queryParams.get('search') || '';
  const urlCategory = queryParams.get('category') || 'All';
  const urlOccasion = queryParams.get('occasion') || 'All';
  const urlArtisan = queryParams.get('artisan') || 'All';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'new', 'bestseller', 'trending'
  
  // Filter States
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Modals / Overlays
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [faqOpenIdx, setFaqOpenIdx] = useState(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Artisan story focus state
  const [activeArtisanIdx, setActiveArtisanIdx] = useState(0);

  const productGridRef = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        // Enrich products with fallback rating, isBestSeller, and isNew if undefined
        const enriched = data.map(p => {
          const charSum = p.id ? p.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) : 0;
          const fallbackRating = parseFloat((4.2 + (charSum % 9) * 0.1).toFixed(1));
          const fallbackReviewsCount = 15 + (charSum % 6);
          
          const seedBestSellers = [
            "seed-prod-2",
            "seed-prod-3",
            "seed-prod-22",
            "seed-prod-26",
            "seed-prod-4",
            "seed-prod-5",
            "seed-prod-38"
          ];
          
          const isBestSellerFallback = p.id && p.id.startsWith('seed-prod-')
            ? seedBestSellers.includes(p.id)
            : (charSum % 4 === 1);
          
          return {
            ...p,
            rating: p.rating !== undefined ? p.rating : fallbackRating,
            reviewsCount: p.reviewsCount !== undefined 
              ? p.reviewsCount 
              : (p.reviews ? p.reviews.length : fallbackReviewsCount),
            isBestSeller: p.isBestSeller !== undefined ? p.isBestSeller : isBestSellerFallback,
            isNew: p.isNew !== undefined ? p.isNew : (charSum % 4 === 0)
          };
        });
        setProducts(enriched);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Filter Catalog Logic
  const filteredProducts = products.filter(p => {
    const matchCategory = urlCategory === 'All' || p.category?.toLowerCase() === urlCategory.toLowerCase();
    const matchOccasion = urlOccasion === 'All' || p.occasion?.toLowerCase().includes(urlOccasion.toLowerCase());
    const matchArtisan = urlArtisan === 'All' || p.artisanId === urlArtisan;
    const matchStock = inStockOnly ? p.stock_quantity > 0 : true;
    const matchPrice = p.price >= priceRange.min && p.price <= priceRange.max;
    
    const matchSearch = urlSearch 
      ? p.name.toLowerCase().includes(urlSearch.toLowerCase()) || 
        (p.description || '').toLowerCase().includes(urlSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(urlSearch.toLowerCase())
      : true;

    const matchTab = activeTab === 'all'
      ? true
      : activeTab === 'new'
      ? p.isNew
      : activeTab === 'bestseller'
      ? p.isBestSeller
      : activeTab === 'trending'
      ? p.rating >= 4.7
      : true;

    return matchCategory && matchOccasion && matchArtisan && matchStock && matchPrice && matchSearch && matchTab;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'rating') {
      const ratingDiff = (b.rating || 0) - (a.rating || 0);
      if (Math.abs(ratingDiff) > 0.01) return ratingDiff;
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    }
    
    // Sort logic for specific active tabs
    if (activeTab === 'new') {
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    }
    if (activeTab === 'trending') {
      const ratingDiff = (b.rating || 0) - (a.rating || 0);
      if (Math.abs(ratingDiff) > 0.01) {
        return ratingDiff;
      }
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    }
    if (activeTab === 'bestseller') {
      if (a.isBestSeller !== b.isBestSeller) {
        return b.isBestSeller ? 1 : -1;
      }
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    }
    
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });

  const clearAllFilters = () => {
    navigate('/');
    setPriceRange({ min: 0, max: 2000 });
    setInStockOnly(false);
    setSortBy('newest');
    setActiveTab('all');
  };

  const handleQuickView = (product) => {
    setSelectedProduct(product);
    setIsQuickViewOpen(true);
  };

  const scrollProductGrid = () => {
    productGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Testimonial Navigation
  const prevTestimonial = () => {
    setTestimonialIdx(prev => prev === 0 ? TESTIMONIALS.length - 1 : prev - 1);
  };
  const nextTestimonial = () => {
    setTestimonialIdx(prev => prev === TESTIMONIALS.length - 1 ? 0 : prev + 1);
  };

  const handleCategoryClick = (category) => {
    navigate(`/?category=${encodeURIComponent(category)}`);
    setTimeout(scrollProductGrid, 150);
  };

  const handleSelectCategoryFromMap = (category) => {
    navigate(`/?category=${encodeURIComponent(category)}`);
    setTimeout(scrollProductGrid, 150);
  };

  const formattedPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="space-y-16 pb-20 grain-overlay">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full h-[85vh] md:h-[90vh] flex items-center justify-center overflow-hidden bg-brand-primary/10">
        
        {/* Parallax Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 dark:opacity-20 scale-105"
          style={{ 
            backgroundImage: "url('/intro-bg.jpg.jpeg')",
            transform: 'translateZ(0)'
          }}
        />

        {/* Textured Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-transparent to-black/25 dark:from-brand-darkBg" />

        {/* Content */}
        <div className="relative max-w-4xl mx-auto px-4 text-center z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 dark:bg-brand-primary/25 rounded-full text-brand-primary dark:text-brand-secondary text-[11px] font-bold tracking-widest uppercase"
          >
            <Sparkles size={12} />
            <span>Luxury Handcrafted Heritage</span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-7xl font-serif font-extrabold text-brand-primary dark:text-brand-secondary leading-tight text-shadow-sm"
          >
            Authentic Indian Craftsmanship
          </motion.h2>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap gap-4 justify-center items-center pt-4"
          >
            <button
              onClick={() => {
                navigate('/?category=All');
                scrollProductGrid();
              }}
              className="py-3 px-8 rounded-full bg-brand-primary text-white text-xs font-bold shadow-premium hover:shadow-premium-lg hover:bg-brand-secondary active:scale-95 transition-all duration-300"
            >
              Shop the Collection
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-brand-primary dark:text-brand-secondary animate-bounce pointer-events-none">
          <span className="text-[9px] uppercase tracking-widest font-bold opacity-80">Scroll Down</span>
          <ArrowDown size={14} />
        </div>
      </section>

      {/* 2. FEATURED CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-lg mx-auto">
          <h3 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
            Shop by Craft
          </h3>
          <p className="text-xs text-brand-muted dark:text-gray-400 mt-2 font-sans">
            Every product is cataloged by the traditional crafting methodology used.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const isActive = urlCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <motion.button
                key={cat.name}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                onClick={() => handleCategoryClick(cat.name)}
                className={`p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-2.5 border transition-all duration-300 ${
                  isActive 
                    ? 'bg-brand-primary border-brand-primary text-white shadow-premium' 
                    : 'bg-white dark:bg-brand-darkCard border-brand-primary/5 dark:border-brand-darkBorder hover:border-brand-primary text-brand-text dark:text-brand-darkText hover:shadow'
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <div>
                  <h4 className="text-xs font-bold tracking-tight">{cat.name}</h4>
                  <p className={`text-[9px] mt-0.5 leading-tight ${isActive ? 'text-white/80' : 'text-brand-muted dark:text-gray-400'}`}>
                    {cat.desc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS GRID */}
      <section ref={productGridRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-brand-primary/10 dark:border-brand-darkBorder pb-4">
          <div className="space-y-1.5">
            <h3 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
              Our Craft Catalog
            </h3>
            <p className="text-xs text-brand-muted dark:text-gray-400">
              {filteredProducts.length} unique masterpieces found
            </p>
          </div>

          {/* Filtering Tabs & Filter Toggle */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All Products' },
              { id: 'bestseller', label: 'Best Sellers' },
              { id: 'trending', label: 'Top Rated' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-brand-primary/10 dark:bg-brand-primary/30 text-brand-primary dark:text-brand-secondary' 
                    : 'text-brand-muted hover:text-brand-primary dark:text-gray-400 dark:hover:text-brand-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`ml-2 px-4 py-2 border rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                showFilters 
                  ? 'border-brand-primary bg-brand-primary text-white' 
                  : 'border-brand-primary/20 dark:border-brand-darkBorder text-brand-primary dark:text-brand-secondary hover:bg-brand-primary/5'
              }`}
            >
              <span>Filters</span>
              <span className="text-[10px]">{(inStockOnly || sortBy !== 'newest' || priceRange.min > 0 || priceRange.max < 2000) ? '●' : ''}</span>
            </button>
          </div>
        </div>

        {/* Detailed Expandable Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-white dark:bg-brand-darkCard border border-brand-primary/10 dark:border-brand-darkBorder rounded-2xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-brand-text dark:text-brand-darkText overflow-hidden"
            >
              {/* Sorting */}
              <div className="space-y-2">
                <label className="font-bold text-brand-primary dark:text-brand-secondary">Sort Results:</label>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-brand-bg dark:bg-brand-darkBg p-2.5 rounded-lg border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <label className="font-bold text-brand-primary dark:text-brand-secondary">Max Budget: {formattedPrice(priceRange.max)}</label>
                <input
                  type="range"
                  min="0"
                  max="2000"
                  step="50"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: Number(e.target.value) })}
                  className="w-full h-1 bg-brand-primary/10 dark:bg-brand-darkBorder rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
                <div className="flex justify-between text-[10px] text-brand-muted">
                  <span>₹0</span>
                  <span>₹2,000+</span>
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-2 flex flex-col justify-center">
                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded border-brand-primary/30 text-brand-primary focus:ring-brand-primary"
                  />
                  <span>Hide Sold Out Items</span>
                </label>
              </div>

              {/* Reset Actions */}
              <div className="flex items-end justify-end">
                <button
                  onClick={clearAllFilters}
                  className="w-full py-2.5 px-4 bg-brand-primary/5 hover:bg-brand-primary/10 rounded-lg text-brand-primary dark:text-brand-secondary font-bold transition-all"
                >
                  Reset Active Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Badges */}
        {(urlSearch || urlCategory !== 'All' || urlOccasion !== 'All' || urlArtisan !== 'All') && (
          <div className="flex flex-wrap gap-2 items-center text-xs">
            <span className="text-brand-muted">Active parameters:</span>
            {urlSearch && (
              <span className="px-3 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 border border-brand-primary/10 rounded-full font-medium">
                Search: "{urlSearch}"
              </span>
            )}
            {urlCategory !== 'All' && (
              <span className="px-3 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 border border-brand-primary/10 rounded-full font-medium">
                Category: {urlCategory}
              </span>
            )}
            {urlOccasion !== 'All' && (
              <span className="px-3 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 border border-brand-primary/10 rounded-full font-medium">
                Occasion: {urlOccasion}
              </span>
            )}
            {urlArtisan !== 'All' && (
              <span className="px-3 py-1 bg-brand-primary/5 dark:bg-brand-primary/20 border border-brand-primary/10 rounded-full font-medium">
                Artisan ID: {urlArtisan}
              </span>
            )}
            <button 
              onClick={clearAllFilters}
              className="text-brand-secondary hover:underline font-bold text-xs ml-1"
            >
              Clear all query filters
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="w-full aspect-[4/5] rounded-2xl bg-white dark:bg-brand-darkCard border border-brand-primary/5 dark:border-brand-darkBorder animate-pulse p-4 space-y-4">
                <div className="w-full h-2/3 bg-brand-bg dark:bg-brand-darkBg rounded-xl" />
                <div className="space-y-2">
                  <div className="w-1/2 h-3 bg-brand-bg dark:bg-brand-darkBg rounded" />
                  <div className="w-3/4 h-5 bg-brand-bg dark:bg-brand-darkBg rounded" />
                </div>
              </div>
            ))
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center space-y-3">
              <HelpCircle size={40} className="mx-auto text-brand-secondary" />
              <h4 className="font-serif font-bold text-lg text-brand-primary dark:text-brand-secondary">No items match your query</h4>
              <p className="text-xs text-brand-muted dark:text-gray-400 max-w-sm mx-auto">
                Try widening your budget filter, checking details in other categories, or resetting active queries.
              </p>
              <button
                onClick={clearAllFilters}
                className="py-2.5 px-6 rounded-full bg-brand-primary text-white text-xs font-bold"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            filteredProducts.map(p => (
              <ProductCard 
                key={p.id} 
                product={p} 
                onQuickView={handleQuickView}
              />
            ))
          )}
        </div>
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <h3 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
            Why Choose Mani's Hastkala?
          </h3>
          <p className="text-xs text-brand-muted dark:text-gray-400">
            Preserving traditional Indian art by bringing authentic, handcrafted heritage items directly from rural master artisans to your home.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WHY_CHOOSE_US.map((benefit, i) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="p-6 bg-white dark:bg-brand-darkCard rounded-2xl border border-brand-primary/5 dark:border-brand-darkBorder hover:shadow-premium transition-all space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-primary/5 dark:bg-brand-primary/20 flex items-center justify-center text-brand-primary dark:text-brand-secondary">
                  <Icon size={20} />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary">
                    {benefit.title}
                  </h4>
                  <p className="text-xs text-brand-muted dark:text-gray-300 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-brand-primary/5 dark:bg-brand-darkCard/25 rounded-3xl p-8 md:p-12 border border-brand-primary/5">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <h3 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
            Verified Buyer Stories
          </h3>
          <p className="text-xs text-brand-muted dark:text-gray-400">
            See what customers say about the quality, texture, and visual impact of our craft items.
          </p>
        </div>

        <div className="relative max-w-2xl mx-auto py-4">
          <div className="text-center space-y-5">
            {/* Rating Stars */}
            <div className="flex justify-center gap-0.5 text-brand-accent">
              {Array.from({ length: TESTIMONIALS[testimonialIdx].rating }).map((_, i) => (
                <Star key={i} size={16} className="fill-current" />
              ))}
            </div>

            {/* Comment */}
            <p className="text-base font-serif italic text-brand-primary dark:text-brand-secondary leading-relaxed">
              "{TESTIMONIALS[testimonialIdx].comment}"
            </p>

            {/* Profile info */}
            <div className="flex items-center justify-center gap-3 mt-4">
              <img 
                src={TESTIMONIALS[testimonialIdx].avatar} 
                alt={TESTIMONIALS[testimonialIdx].name} 
                className="w-10 h-10 rounded-full object-cover border border-brand-primary/10 shadow-sm"
              />
              <div className="text-left text-xs">
                <p className="font-bold text-brand-text dark:text-white flex items-center gap-1">
                  <span>{TESTIMONIALS[testimonialIdx].name}</span>
                  {TESTIMONIALS[testimonialIdx].verified && (
                    <span className="text-green-500 font-sans text-[8px] font-bold uppercase tracking-wider px-1 bg-green-50 rounded">Verified Buyer</span>
                  )}
                </p>
                <p className="text-brand-muted dark:text-gray-400 text-[10px]">{TESTIMONIALS[testimonialIdx].location}</p>
              </div>
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between pointer-events-none px-2">
            <button
              onClick={prevTestimonial}
              className="p-2 rounded-full bg-white dark:bg-brand-darkBg text-brand-primary dark:text-brand-secondary shadow-md hover:bg-brand-primary hover:text-white pointer-events-auto active:scale-95 transition-all"
              aria-label="Previous review"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={nextTestimonial}
              className="p-2 rounded-full bg-white dark:bg-brand-darkBg text-brand-primary dark:text-brand-secondary shadow-md hover:bg-brand-primary hover:text-white pointer-events-auto active:scale-95 transition-all"
              aria-label="Next review"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>



      {/* 10. FAQ ACCORDION */}
      <section className="max-w-3xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-2">
          <h3 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-brand-muted dark:text-gray-400">
            Got queries about order placement, shipping timings, or bulk orders? We've got answers.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ.map((item, idx) => {
            const isOpen = faqOpenIdx === idx;
            return (
              <div 
                key={idx} 
                className="bg-white dark:bg-brand-darkCard border border-brand-primary/5 dark:border-brand-darkBorder rounded-xl overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setFaqOpenIdx(isOpen ? null : idx)}
                  className="w-full p-4 flex justify-between items-center text-left text-xs font-bold text-brand-primary dark:text-brand-secondary focus:outline-none"
                >
                  <span>{item.q}</span>
                  <span className={`transform transition-transform font-sans ${isOpen ? 'rotate-180' : ''}`}>▼</span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-brand-primary/5 dark:border-brand-darkBorder"
                    >
                      <p className="p-4 text-xs text-brand-muted dark:text-gray-300 leading-relaxed bg-brand-bg/25 dark:bg-black/10">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>



      {/* 12. RICH FOOTER */}
      <footer className="border-t border-brand-primary/10 dark:border-brand-darkBorder pt-12 text-brand-text dark:text-brand-darkText bg-brand-bg dark:bg-brand-darkCard">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20 lg:gap-32 text-xs">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-base text-brand-primary dark:text-brand-secondary">
              Mani's Hastkala
            </h4>
            <p className="text-brand-muted dark:text-gray-300 leading-relaxed">
              We connect ancient Indian handicraft methodologies with modern styling, ensuring tribal women cooperatives earn sustainable fair-trade livelihoods.
            </p>
            <div className="flex gap-4 text-brand-primary dark:text-brand-secondary font-bold">
              <a href="https://www.facebook.com/share/1DQVMRyfSL/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-secondary transition-colors">
                Facebook
              </a>
              <a href="https://www.instagram.com/mani_hastkala?igsh=MThvbXdqd2xpbzgxcg==" target="_blank" rel="noopener noreferrer" className="hover:text-brand-secondary transition-colors">
                Instagram
              </a>
              <a href="https://youtube.com/@manishakatrodiya-d7l?si=D6VWMXoLoccLXdHo" target="_blank" rel="noopener noreferrer" className="hover:text-brand-secondary transition-colors">
                YouTube
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary uppercase tracking-wider">
              Customer Care
            </h4>
            <ul className="space-y-2.5 font-medium text-brand-muted dark:text-gray-300">
              <li><Link to="/track" className="hover:text-brand-primary transition-colors">Track Your Order</Link></li>
              <li><a href="#faq" className="hover:text-brand-primary transition-colors">Returns & Refunds</a></li>
              <li><a href="#faq" className="hover:text-brand-primary transition-colors">Shipping FAQs</a></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary uppercase tracking-wider">
              Artisan Workshop
            </h4>
            <p className="text-brand-muted dark:text-gray-300 leading-relaxed">
              Mani's Hastkala Studio<br />
              B-4 Laxman Nagar Society<br />
              opp. to Shree Shakti Tower L.H. Road,<br />
              Surat, Gujarat, 395006
            </p>
            <p className="font-bold text-brand-primary dark:text-brand-secondary">
              katrodiyamanisha82@gmail.com
            </p>
          </div>
        </div>

        {/* Secure payments bar */}
        <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 border-t border-brand-primary/5 dark:border-brand-darkBorder mt-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-brand-muted">
          <p>© {new Date().getFullYear()} Mani's Hastkala. Handcrafted with love in rural India. All rights reserved.</p>
          <div className="flex gap-4 items-center">
            <span>Secure Razorpay Checkout</span>
            <div className="flex gap-2">
              {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Netbanking'].map(pm => (
                <span key={pm} className="px-1.5 py-0.5 bg-brand-primary/5 dark:bg-brand-primary/10 border border-brand-primary/10 rounded font-bold uppercase">{pm}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Global Quick View Modal */}
      <QuickViewModal 
        product={selectedProduct} 
        isOpen={isQuickViewOpen} 
        onClose={() => { setSelectedProduct(null); setIsQuickViewOpen(false); }} 
      />

      {/* Lightbox / Video Modal */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <button 
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
            aria-label="Close lightbox"
          >
            <X size={24} />
          </button>
          {lightboxImage.includes('video') || lightboxImage.includes('pexels-photo-7144983') ? (
            /* Mock Video Player in Lightbox */
            <div className="relative w-full max-w-3xl aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <iframe
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Behind the scenes craft work"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          ) : (
            <img src={lightboxImage} alt="Craft detail zoom" className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl" />
          )}
        </div>
      )}

    </div>
  );
};

export default Home;
