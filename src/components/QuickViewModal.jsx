import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Heart, Shield, RotateCcw, Truck, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';

const INDIAN_NAMES = [
  "Bhavya Shah", "Twisha Moradiya", "Darshan Parmar", "Varshil Desai", "Sahil Domadiya",
  "Anjali Patel", "Rahul Mehta", "Sneha Gupta", "Priya Sharma", "Amit Trivedi",
  "Rajesh Vyas", "Komal Shah", "Neha Joshi", "Deepak Rao", "Siddharth Nair",
  "Pooja Solanki", "Ketan Gohil", "Manish Varma", "Sunita Nair", "Vikram Rathore",
  "Preeti Singh", "Karan Malhotra", "Ritu Phogat", "Harsh Vardhan", "Divya Teja"
];

const POSITIVE_COMMENTS_BY_CATEGORY = {
  default: [
    "Absolutely beautiful craftsmanship! You can feel the authenticity.",
    "Very neat work. The colors are exactly as shown in the pictures.",
    "Worth every rupee! Will definitely buy more items from these master artisans.",
    "Breathtaking details. Highly recommended for home styling or gifts.",
    "So lightweight and elegant. Matches my ethnic outfit perfectly.",
    "A gorgeous piece of Indian heritage. The texture is premium.",
    "Delivered very fast and packaged securely to prevent damage.",
    "Perfect finish! The stitches/carvings are flawless.",
    "My family loved this item. It sits beautifully in our living room.",
    "Outstanding quality. Customer support was also helpful.",
    "So neat and pretty. A great sustainable initiative.",
    "Highly impressed by the speed of delivery and packaging.",
    "Simply amazing. Very elegant and robust.",
    "The mirrors/threadwork shine beautifully. 10/10.",
    "Unique design and pure materials. Highly recommended.",
    "Adds so much traditional warmth to the home."
  ],
  bangles: [
    "The wrap styling on these bangles is so neat! They fit perfectly.",
    "Extremely premium silk bangles. Got many compliments during Garba.",
    "Super lightweight. The gold thread wrap is very durable.",
    "Rich colors and excellent gold plating work on the threads.",
    "Neatly hand-wrapped bangles. Absolute value for money.",
    "Stunning design. Perfect matching with my wedding saree."
  ],
  necklace: [
    "Breathtaking necklaces. The terracotta clay details are beautifully painted.",
    "Matches my ethnic attire perfectly. Not heavy at all.",
    "Very creative art! lightweight and gorgeous pigments.",
    "Stunning neckpiece. It feels like wearing pure Indian history.",
    "Excellent craftsmanship. The beads are very strong and neat."
  ],
  toys: [
    "My children love playing with this crochet toy. Very soft and safe.",
    "Bal Krishna's face details are so sweet and neatly knitted. 100% safe.",
    "Lovely traditional puppets. The strings are strong and easy to operate.",
    "Excellent crochet doll. Neatly stuffed and very aesthetic."
  ]
};

const generateFallbackReviews = (productId, category) => {
  const charSum = productId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const reviewsCount = 15 + (charSum % 6); // 15 to 20 reviews deterministically
  const list = [];
  
  let commentPool = POSITIVE_COMMENTS_BY_CATEGORY.default;
  const catLower = (category || '').toLowerCase();
  if (catLower.includes('bangle')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.bangles];
  else if (catLower.includes('necklace') || catLower.includes('jewel')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.necklace];
  else if (catLower.includes('toy') || catLower.includes('idol') || catLower.includes('puppet')) commentPool = [...commentPool, ...POSITIVE_COMMENTS_BY_CATEGORY.toys];

  for (let i = 0; i < reviewsCount; i++) {
    const name = INDIAN_NAMES[(i + charSum) % INDIAN_NAMES.length];
    const comment = commentPool[(i + charSum * 2) % commentPool.length];
    const rating = ((i + charSum) % 4 === 0) ? 4 : 5;
    
    const dateOffset = i * 3 + 2;
    const date = new Date("2026-07-28T12:00:00Z"); // Use a fixed baseline date to keep dates static
    date.setDate(date.getDate() - dateOffset);
    
    list.push({
      id: `fallback-rev-${productId}-${i}`,
      productId,
      name,
      rating,
      comment,
      created_at: date.toISOString()
    });
  }
  return list;
};

const QuickViewModal = ({ product, isOpen, onClose }) => {
  const { addToCart, cartItems } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'reviews'
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Review Form States
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!product) return;
    const fetchReviews = async () => {
      try {
        setLoadingReviews(true);
        const q = query(
          collection(db, 'reviews'), 
          where('productId', '==', product.id)
        );
        const snapshot = await getDocs(q);
        const dbReviews = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Combine Firestore reviews with seeded reviews
        let seedReviews = (product.reviews || []).map((r, i) => ({
          id: `seed-rev-${i}`,
          ...r,
          created_at: r.created_at || r.date || new Date().toISOString()
        }));
        
        if (seedReviews.length === 0) {
          seedReviews = generateFallbackReviews(product.id, product.category);
        }
        
        const combined = [...dbReviews];
        seedReviews.forEach(sr => {
          if (!dbReviews.some(dr => dr.comment === sr.comment && dr.name === sr.name)) {
            combined.push(sr);
          }
        });

        // Sort newest reviews first
        combined.sort((a, b) => {
          const tA = a.created_at?.seconds ? a.created_at.seconds * 1000 : new Date(a.created_at || 0).getTime();
          const tB = b.created_at?.seconds ? b.created_at.seconds * 1000 : new Date(b.created_at || 0).getTime();
          return tB - tA;
        });
        setReviews(combined);
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, [product?.id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const newReview = {
        productId: product.id,
        name: newReviewName || 'Anonymous Craft Lover',
        rating: Number(newReviewRating),
        comment: newReviewComment,
        created_at: new Date()
      };
      
      await addDoc(collection(db, 'reviews'), newReview);
      
      setReviews(prev => [newReview, ...prev]);
      window.dispatchEvent(new CustomEvent('review-added', { detail: { productId: product.id } }));
      setNewReviewName('');
      setNewReviewComment('');
      setNewReviewRating(5);
    } catch (err) {
      alert("Uh oh! We couldn't securely save the review. Are you connected to the internet?");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!product) return null;

  const currentCartItem = cartItems.find(item => item.id === product.id);
  const currentQuantityInCart = currentCartItem ? currentCartItem.quantity : 0;
  const isOutOfStock = product.stock_quantity <= 0;
  const isMaxStockReached = currentQuantityInCart >= product.stock_quantity;

  const discountPrice = product.discount 
    ? Math.round(product.price * (1 - product.discount / 100)) 
    : product.price;

  const formattedPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleAddToCart = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.target.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundImage: `url(${product.images[activeImageIdx]})`,
      backgroundPosition: `${x}% ${y}%`,
      backgroundSize: '200%'
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-primary/20 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-4xl bg-brand-bg dark:bg-brand-darkCard rounded-2xl shadow-premium-lg overflow-hidden border border-brand-primary/10 dark:border-brand-darkBorder z-10 flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] text-brand-text dark:text-brand-darkText"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-brand-bg/80 dark:bg-brand-darkBg/80 backdrop-blur-md hover:bg-brand-primary hover:text-white transition-all z-20 shadow-sm"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {/* Left: Images Panel */}
            <div className="w-full md:w-1/2 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-brand-primary/10 dark:border-brand-darkBorder bg-white/50 dark:bg-black/10">
              <div className="relative flex-1 flex items-center justify-center min-h-[250px] md:min-h-[350px]">
                <div 
                  className="relative w-full h-64 md:h-96 rounded-xl overflow-hidden cursor-zoom-in"
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  <img
                    src={product.images[activeImageIdx] || 'https://placehold.co/400x500?text=Crafts'}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300"
                  />
                  {/* Zoom glass overlay */}
                  <div 
                    className="absolute inset-0 pointer-events-none hidden md:block" 
                    style={zoomStyle} 
                  />
                </div>

                {/* Product Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1.5 pointer-events-none">
                  {product.isNew && (
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-brand-secondary text-white rounded-full shadow-sm">
                      New
                    </span>
                  )}
                  {product.isBestSeller && (
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-brand-accent text-brand-text rounded-full shadow-sm">
                      Best Seller
                    </span>
                  )}
                  {product.isLimitedEdition && (
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-red-500 text-white rounded-full shadow-sm">
                      Limited Edition
                    </span>
                  )}
                </div>
              </div>

              {/* Gallery Previews */}
              {product.images.length > 1 && (
                <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1 justify-center">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImageIdx === idx ? 'border-brand-primary' : 'border-transparent hover:border-brand-secondary'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Product Details Panel */}
            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                {/* Category & Rating */}
                <div className="flex justify-between items-center text-xs font-semibold tracking-wider text-brand-secondary uppercase">
                  <span>{product.category}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-brand-accent">★</span>
                    <span className="text-brand-text dark:text-brand-darkText">
                      {reviews.length > 0
                        ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
                        : (product.rating || 5.0)}
                    </span>
                    <span className="text-brand-muted font-normal lowercase">({reviews.length} reviews)</span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
                  {product.name}
                </h3>

                {/* Price */}
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-brand-text dark:text-white">
                    {formattedPrice(discountPrice)}
                  </span>
                  {product.discount > 0 && (
                    <>
                      <span className="text-sm line-through text-brand-muted">
                        {formattedPrice(product.price)}
                      </span>
                      <span className="px-2 py-0.5 text-xs font-semibold text-green-600 bg-green-50 dark:bg-green-950/30 rounded-md">
                        {product.discount}% OFF
                      </span>
                    </>
                  )}
                </div>

                {/* Stock indicator */}
                <div>
                  {isOutOfStock ? (
                    <span className="text-xs font-semibold px-2.5 py-1 bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 rounded-full">
                      Sold Out
                    </span>
                  ) : product.stock_quantity <= 5 ? (
                    <span className="text-xs font-semibold px-2.5 py-1 bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 rounded-full animate-pulse-subtle">
                      Only {product.stock_quantity} left in stock - order soon
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400 rounded-full">
                      ✓ {product.stock_quantity} items available in stock
                    </span>
                  )}
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-4 border-b border-brand-primary/10 dark:border-brand-darkBorder mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className={`pb-2 text-xs font-bold transition-all relative ${
                      activeTab === 'details'
                        ? 'text-brand-primary dark:text-brand-secondary font-extrabold'
                        : 'text-brand-muted hover:text-brand-primary dark:text-gray-400'
                    }`}
                  >
                    <span>Product Details</span>
                    {activeTab === 'details' && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-primary dark:bg-brand-secondary" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className={`pb-2 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
                      activeTab === 'reviews'
                        ? 'text-brand-primary dark:text-brand-secondary font-extrabold'
                        : 'text-brand-muted hover:text-brand-primary dark:text-gray-400'
                    }`}
                  >
                    <span>Reviews ({reviews.length})</span>
                    {activeTab === 'reviews' && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-primary dark:bg-brand-secondary" />
                    )}
                  </button>
                </div>

                {/* Tab Contents */}
                {activeTab === 'details' ? (
                  <div className="space-y-4 pt-1">
                    <p className="text-xs leading-relaxed text-brand-muted dark:text-gray-300">
                      {product.description}
                    </p>

                    {/* Materials & Care */}
                    <div className="grid grid-cols-2 gap-4 py-3 border-t border-b border-brand-primary/10 dark:border-brand-darkBorder text-[11px]">
                      <div>
                        <h5 className="font-semibold text-brand-primary dark:text-brand-secondary mb-1">Materials:</h5>
                        <ul className="list-disc list-inside text-brand-muted dark:text-gray-300 space-y-0.5">
                          {product.materials?.map((mat, i) => (
                            <li key={i}>{mat}</li>
                          )) || <li>Natural Fibers</li>}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold text-brand-primary dark:text-brand-secondary mb-1">Care:</h5>
                        <p className="text-brand-muted dark:text-gray-300 leading-tight">
                          {product.care_instructions || "Keep in dry places and handle with care."}
                        </p>
                      </div>
                    </div>

                    {/* Estimated Delivery & Guarantees */}
                    <div className="space-y-2 text-[11px] text-brand-muted dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <Truck size={13} className="text-brand-secondary" />
                        <span>Free shipping on orders above ₹999. Delivery in 3-5 business days.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RotateCcw size={13} className="text-brand-secondary" />
                        <span>7-Day Return policy on handcrafted items.</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-1 text-xs">
                    {/* Write a Review section */}
                    <form onSubmit={handleSubmitReview} className="p-3 bg-brand-bg/50 dark:bg-brand-darkBg/25 border border-brand-primary/10 rounded-xl space-y-2.5">
                      <h4 className="font-serif font-bold text-xs text-brand-primary dark:text-brand-secondary">Share your feedback</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Your name"
                          value={newReviewName}
                          onChange={e => setNewReviewName(e.target.value)}
                          className="px-2.5 py-1.5 bg-white dark:bg-brand-darkBg border border-brand-primary/10 rounded text-[11px] text-brand-text dark:text-white"
                        />
                        <select
                          value={newReviewRating}
                          onChange={e => setNewReviewRating(Number(e.target.value))}
                          className="px-2 py-1.5 bg-white dark:bg-brand-darkBg border border-brand-primary/10 rounded text-[11px] font-medium text-brand-text dark:text-white"
                        >
                          <option value="5">★★★★★ Outstanding</option>
                          <option value="4">★★★★☆ Great</option>
                          <option value="3">★★★☆☆ Good</option>
                          <option value="2">★★☆☆☆ Disappointing</option>
                          <option value="1">★☆☆☆☆ Not good</option>
                        </select>
                      </div>
                      <textarea
                        placeholder="Write your review about craftsmanship and quality..."
                        value={newReviewComment}
                        onChange={e => setNewReviewComment(e.target.value)}
                        required
                        rows="2"
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-brand-darkBg border border-brand-primary/10 rounded text-[11px] resize-none text-brand-text dark:text-white"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="w-full py-1.5 bg-brand-primary text-white text-[10px] font-bold rounded shadow hover:bg-brand-secondary transition-all disabled:opacity-50"
                      >
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>

                    {/* Read Reviews section */}
                    <div className="space-y-3">
                      <h4 className="font-serif font-bold text-xs text-brand-primary dark:text-brand-secondary">Latest Reviews</h4>
                      <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1">
                        {loadingReviews ? (
                          <p className="text-[11px] text-brand-muted animate-pulse">Loading reviews...</p>
                        ) : reviews.length === 0 ? (
                          <p className="text-[11px] text-brand-muted italic">This item is completely brand new! Be the first to leave a review.</p>
                        ) : (
                          reviews.map((rev, idx) => (
                            <div key={idx} className="p-2.5 bg-white dark:bg-brand-darkBg border border-brand-primary/5 rounded-lg space-y-1">
                              <div className="flex justify-between items-center text-[10px]">
                                <span className="font-bold text-brand-primary dark:text-brand-secondary">{rev.name}</span>
                                <span className="text-brand-accent">{"★".repeat(rev.rating || 5)}{"☆".repeat(5 - (rev.rating || 5))}</span>
                              </div>
                              <p className="text-[10px] text-brand-muted dark:text-gray-300 leading-normal">{rev.comment}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-brand-primary/10 dark:border-brand-darkBorder">
                <button
                  disabled={isOutOfStock || (isMaxStockReached && !added)}
                  onClick={handleAddToCart}
                  className={`flex-1 py-3 px-6 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-premium transition-all duration-300 ${
                    isOutOfStock 
                      ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed shadow-none'
                      : added
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : isMaxStockReached
                      ? 'bg-brand-secondary/40 text-brand-text/50 cursor-not-allowed shadow-none'
                      : 'bg-brand-primary text-white hover:bg-brand-secondary hover:shadow-premium-lg active:scale-95'
                  }`}
                >
                  <ShoppingCart size={18} />
                  <span>
                    {isOutOfStock 
                      ? 'Out of Stock' 
                      : added
                      ? 'Added ✓'
                      : isMaxStockReached 
                      ? 'Max Stock in Bag' 
                      : 'Add to Bag'}
                  </span>
                </button>

                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-xl border transition-all duration-300 ${
                    isInWishlist(product.id)
                      ? 'bg-red-50 dark:bg-red-950/30 border-red-200 text-red-500 hover:bg-red-100'
                      : 'border-brand-primary/20 dark:border-brand-darkBorder text-brand-primary hover:bg-brand-primary/5 hover:border-brand-primary'
                  }`}
                  aria-label="Add to Wishlist"
                >
                  <Heart size={20} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickViewModal;
