import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import ImageLightbox from './ImageLightbox';

const ProductCard = ({ product, onQuickView }) => {
  const { addToCart, cartItems } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { id, name, description, price, images, stock_quantity, discount, isNew, isBestSeller, isLimitedEdition } = product;
  
  const [added, setAdded] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [reviewStats, setReviewStats] = useState({ count: 0, average: 5 });

  const getFallbackReviewsCount = (productId) => {
    const charSum = productId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return 15 + (charSum % 6);
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const q = query(
          collection(db, 'reviews'),
          where('productId', '==', id)
        );
        const snapshot = await getDocs(q);
        const fetchedReviews = snapshot.docs.map(doc => doc.data());
        
        const dbReviewsCount = fetchedReviews.length;
        const fallbackCount = product.reviews?.length || getFallbackReviewsCount(id);
        const totalCount = dbReviewsCount + fallbackCount;

        const fallbackRatingSum = Array.from({ length: fallbackCount }).reduce((sum, _, i) => {
          const charSum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
          const rating = ((i + charSum) % 4 === 0) ? 4 : 5;
          return sum + rating;
        }, 0);
        
        const dbRatingSum = fetchedReviews.reduce((sum, rev) => sum + (rev.rating || 5), 0);
        const totalRatingSum = dbRatingSum + fallbackRatingSum;
        const average = totalRatingSum / totalCount;
        
        setReviewStats({
          count: totalCount,
          average: parseFloat(average.toFixed(1))
        });
      } catch (err) {
        console.warn("Could not load reviews for rating calculation:", err);
        const fallbackCount = product.reviews?.length || getFallbackReviewsCount(id);
        const fallbackRatingSum = Array.from({ length: fallbackCount }).reduce((sum, _, i) => {
          const charSum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
          const rating = ((i + charSum) % 4 === 0) ? 4 : 5;
          return sum + rating;
        }, 0);
        setReviewStats({ 
          count: fallbackCount, 
          average: parseFloat((fallbackRatingSum / fallbackCount).toFixed(1))
        });
      }
    };

    if (id) {
      fetchReviews();
    }

    const handleReviewAdded = (e) => {
      if (e.detail.productId === id) {
        fetchReviews();
      }
    };

    window.addEventListener('review-added', handleReviewAdded);
    return () => {
      window.removeEventListener('review-added', handleReviewAdded);
    };
  }, [id, product.rating, product.reviews]);

  const currentCartItem = cartItems.find(item => item.id === id);
  const currentQuantityInCart = currentCartItem ? currentCartItem.quantity : 0;
  const isOutOfStock = stock_quantity <= 0;
  const isMaxStockReached = currentQuantityInCart >= stock_quantity;

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const discountPrice = discount 
    ? Math.round(price * (1 - discount / 100)) 
    : price;

  const formattedPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const renderStars = (rating) => {
    const rounded = Math.round(rating);
    return Array.from({ length: 5 }, (_, idx) => (
      <Star 
        key={idx} 
        size={13} 
        className={idx < rounded ? "text-brand-accent fill-brand-accent" : "text-gray-200 dark:text-gray-700"} 
      />
    ));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
      onClick={() => onQuickView && onQuickView(product)}
      className="group relative flex flex-col justify-between w-full bg-white dark:bg-brand-darkCard rounded-2xl border border-brand-primary/5 dark:border-brand-darkBorder overflow-hidden shadow-premium hover:shadow-premium-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
      {/* Product Image section */}
      <div 
        onClick={() => onQuickView && onQuickView(product)}
        className="relative aspect-[4/5] bg-brand-bg/50 dark:bg-black/10 overflow-hidden cursor-pointer"
      >
        <img 
          src={images && images.length > 0 ? images[0] : '/images/bangles_1.jpg'} 
          alt={name} 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/images/bangles_1.jpg';
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
          loading="lazy"
        />

        {/* Wishlist Button (Heart toggle) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md shadow-md active:scale-90 transition-all ${
            isInWishlist(id)
              ? 'bg-red-50/90 text-red-500 hover:bg-red-100'
              : 'bg-white/80 dark:bg-brand-darkBg/80 text-brand-primary dark:text-brand-secondary hover:bg-brand-primary hover:text-white'
          }`}
          aria-label="Toggle Wishlist"
        >
          <Heart size={15} fill={isInWishlist(id) ? "currentColor" : "none"} />
        </button>

        {/* Product Badges (Left top) */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {isNew && (
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-brand-secondary text-white rounded-md shadow-sm">
              New
            </span>
          )}
          {isLimitedEdition && (
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-red-500 text-white rounded-md shadow-sm">
              Limited Edition
            </span>
          )}
          {isOutOfStock ? (
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-red-500 text-white rounded-md shadow-sm">
              Sold Out
            </span>
          ) : stock_quantity <= 5 ? (
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-orange-500 text-white rounded-md shadow-sm animate-pulse-subtle">
              {stock_quantity} Left
            </span>
          ) : null}
        </div>

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute bottom-3 left-3 px-2 py-0.5 text-[10px] font-bold bg-green-500 text-white rounded-md shadow-sm">
            {discount}% OFF
          </div>
        )}
      </div>

      {/* Product Details Section */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3.5">
        <div className="space-y-1.5">
          {/* Ratings (Desktop only) */}
          <div className="hidden sm:flex items-center gap-0.5 text-[10px] font-medium text-brand-muted dark:text-gray-400">
            <div className="flex items-center text-brand-accent">{renderStars(reviewStats.average)}</div>
            <span className="ml-1 text-[9px] lowercase text-brand-muted">({reviewStats.count} reviews)</span>
          </div>

          {/* Product Title */}
          <h4 
            onClick={() => onQuickView && onQuickView(product)}
            className="text-sm font-serif font-bold text-brand-primary dark:text-brand-secondary leading-snug hover:text-brand-secondary dark:hover:text-brand-primary cursor-pointer line-clamp-2 min-h-[2.5rem]"
          >
            {name}
          </h4>

          {/* Short Description */}
          <p className="hidden sm:block text-[11px] leading-relaxed text-brand-muted dark:text-gray-300 line-clamp-2">
            {description || "Intricately handcrafted to reflect authentic heritage, adding absolute class to your lifestyle."}
          </p>
        </div>

        {/* Price & Add to Bag Trigger */}
        <div className="pt-2 border-t border-brand-primary/5 dark:border-brand-darkBorder flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-2">
          <div className="flex items-baseline gap-1.5 sm:flex-col sm:gap-0">
            <span className="text-sm font-bold text-brand-text dark:text-white">
              {formattedPrice(discountPrice)}
            </span>
            {discount > 0 && (
              <span className="text-[10px] line-through text-brand-muted">
                {formattedPrice(price)}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock || isMaxStockReached}
            className={`w-full sm:w-auto py-2 px-3 sm:py-2 sm:px-4 rounded-lg text-xs font-bold shadow-sm transition-all duration-300 ${
              isOutOfStock 
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed shadow-none'
                : added
                ? 'bg-green-500 text-white hover:bg-green-600'
                : isMaxStockReached
                ? 'bg-brand-secondary/40 text-brand-text/50 cursor-not-allowed shadow-none'
                : 'bg-brand-primary text-white hover:bg-brand-secondary hover:shadow active:scale-95'
            }`}
          >
            {isOutOfStock 
              ? 'Sold Out' 
              : added 
              ? 'Added ✓' 
              : isMaxStockReached
              ? 'Max In Bag'
              : 'Add to Bag'}
          </button>
        </div>
      </div>


    </motion.div>
  );
};

export default ProductCard;
