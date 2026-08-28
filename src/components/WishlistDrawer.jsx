import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';

const WishlistDrawer = ({ isOpen, onClose }) => {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (item) => {
    addToCart(item);
    removeFromWishlist(item.id);
  };

  const formattedPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-brand-primary/10 backdrop-blur-sm"
          />

          {/* Sliding Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-brand-bg dark:bg-brand-darkCard shadow-premium-lg z-50 flex flex-col text-brand-text dark:text-brand-darkText border-l border-brand-primary/5 dark:border-brand-darkBorder"
          >
            {/* Header */}
            <div className="p-5 border-b border-brand-primary/10 dark:border-brand-darkBorder flex justify-between items-center bg-white dark:bg-black/10">
              <div className="flex items-center gap-2 text-brand-primary dark:text-brand-secondary font-serif font-bold text-lg">
                <Heart size={20} className="fill-current" />
                <h2>My Wishlist</h2>
                <span className="text-xs bg-brand-secondary text-white font-sans px-2 py-0.5 rounded-full font-bold">
                  {wishlistItems.length}
                </span>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-brand-primary/5 dark:hover:bg-brand-darkBorder transition-all"
                aria-label="Close Wishlist"
              >
                <X size={22} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {wishlistItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-brand-primary/5 dark:bg-brand-primary/20 flex items-center justify-center text-brand-secondary">
                    <Heart size={32} />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-brand-primary dark:text-brand-secondary">Your wishlist is empty</h3>
                    <p className="text-xs text-brand-muted dark:text-gray-400 mt-1 max-w-[240px] mx-auto">
                      Save your favorite handcrafted designs here to review them later.
                    </p>
                  </div>
                  <button 
                    onClick={onClose}
                    className="py-2 px-6 bg-brand-primary text-white text-xs font-bold rounded-full hover:bg-brand-secondary shadow-premium transition-all active:scale-95"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {wishlistItems.map((item) => {
                    const discountPrice = item.discount 
                      ? Math.round(item.price * (1 - item.discount / 100)) 
                      : item.price;
                    return (
                      <div 
                        key={item.id} 
                        className="flex gap-4 p-3 bg-white dark:bg-brand-darkBg/30 rounded-xl border border-brand-primary/5 dark:border-brand-darkBorder hover:shadow-premium transition-shadow"
                      >
                        <img 
                          src={item.images && item.images.length > 0 ? item.images[0] : 'https://placehold.co/100x120?text=Craft'}
                          alt={item.name} 
                          className="w-16 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start">
                              <h4 className="text-xs font-bold leading-tight font-sans line-clamp-1 text-brand-primary dark:text-brand-secondary">
                                {item.name}
                              </h4>
                              <button 
                                onClick={() => removeFromWishlist(item.id)}
                                className="text-brand-muted hover:text-red-500 transition-colors p-1"
                                title="Remove from wishlist"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <p className="text-[10px] text-brand-muted uppercase tracking-wider font-semibold mt-0.5">{item.category}</p>
                          </div>
                          
                          <div className="flex justify-between items-end mt-2">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-brand-text dark:text-white">
                                {formattedPrice(discountPrice)}
                              </span>
                              {item.discount > 0 && (
                                <span className="text-[10px] line-through text-brand-muted leading-none">
                                  {formattedPrice(item.price)}
                                </span>
                              )}
                            </div>
                            
                            <button
                              onClick={() => handleMoveToCart(item)}
                              disabled={item.stock_quantity <= 0}
                              className={`py-1.5 px-3 rounded-lg flex items-center gap-1.5 text-[10px] font-bold shadow-sm transition-all ${
                                item.stock_quantity <= 0 
                                  ? 'bg-gray-150 text-gray-400 cursor-not-allowed shadow-none'
                                  : 'bg-brand-primary text-white hover:bg-brand-secondary active:scale-95'
                              }`}
                            >
                              <ShoppingCart size={12} />
                              <span>{item.stock_quantity <= 0 ? 'Sold Out' : 'Move to Bag'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default WishlistDrawer;
