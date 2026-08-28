import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2, Gift, Truck } from 'lucide-react';

const FREE_SHIPPING_THRESHOLD = 999;
const GIFT_WRAP_FEE = 50;

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, addToCart, decrementQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();
  const [giftWrap, setGiftWrap] = useState(() => {
    return localStorage.getItem('mani_gift_wrap') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('mani_gift_wrap', giftWrap ? 'true' : 'false');
  }, [giftWrap]);

  const handleCheckoutClick = () => {
    onClose();
    navigate('/checkout');
  };

  const cartTotal = getCartTotal();
  const itemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);
  const freeShippingProgress = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);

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
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-brand-primary/10 backdrop-blur-sm"
          />

          {/* Sliding Cart Drawer */}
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
                <ShoppingBag size={20} />
                <h2>Shopping Bag</h2>
                <span className="text-xs bg-brand-primary text-white font-sans px-2 py-0.5 rounded-full font-bold">
                  {itemsCount}
                </span>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-brand-primary/5 dark:hover:bg-brand-darkBorder transition-all"
                aria-label="Close Cart"
              >
                <X size={22} />
              </button>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {cartItems.length > 0 && (
                /* Free Shipping Progress Indicator */
                <div className="p-4 bg-white dark:bg-brand-darkBg/35 rounded-xl border border-brand-primary/5 dark:border-brand-darkBorder space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Truck size={16} className="text-brand-secondary" />
                    {remainingForFreeShipping > 0 ? (
                      <span>
                        Spend <strong className="text-brand-primary dark:text-brand-secondary">{formattedPrice(remainingForFreeShipping)}</strong> more for <strong>FREE SHIPPING</strong>
                      </span>
                    ) : (
                      <span className="text-green-600 dark:text-green-400 font-bold">
                        Congratulations! You qualified for FREE SHIPPING!
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2 bg-brand-bg dark:bg-brand-darkCard rounded-full overflow-hidden border border-brand-primary/5">
                    <div 
                      style={{ width: `${freeShippingProgress}%` }}
                      className="h-full bg-brand-primary dark:bg-brand-secondary transition-all duration-500"
                    />
                  </div>
                </div>
              )}

              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-10">
                  <div className="w-16 h-16 rounded-full bg-brand-primary/5 dark:bg-brand-primary/20 flex items-center justify-center text-brand-secondary">
                    <ShoppingBag size={32} />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-brand-primary dark:text-brand-secondary">Your bag is empty</h3>
                    <p className="text-xs text-brand-muted dark:text-gray-400 mt-1 max-w-[240px] mx-auto">
                      Fill it with beautiful traditional, handcrafted items.
                    </p>
                  </div>
                  <button 
                    onClick={onClose}
                    className="py-2 px-6 bg-brand-primary text-white text-xs font-bold rounded-full hover:bg-brand-secondary shadow-premium transition-all active:scale-95"
                  >
                    Start Exploring
                  </button>
                </div>
              ) : (
                /* Cart Items List */
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex gap-4 p-3 bg-white dark:bg-brand-darkBg/30 rounded-xl border border-brand-primary/5 dark:border-brand-darkBorder hover:shadow-premium transition-shadow"
                    >
                      <img 
                        src={item.images && item.images.length > 0 ? item.images[0] : 'https://placehold.co/100x120?text=Handcraft'}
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
                              onClick={() => removeFromCart(item.id)}
                              className="text-brand-muted hover:text-red-500 transition-colors p-1"
                              title="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p className="text-[10px] text-brand-muted uppercase tracking-wider font-semibold mt-0.5">{item.category}</p>
                          <p className="text-[10px] text-brand-muted font-medium">{formattedPrice(item.price)} each</p>
                        </div>
                        
                        <div className="flex justify-between items-end mt-2">
                          <div className="flex items-center border border-brand-primary/20 dark:border-brand-darkBorder rounded-lg overflow-hidden bg-brand-bg dark:bg-brand-darkBg">
                            <button
                              onClick={() => decrementQuantity(item.id)}
                              className="p-1 px-2 text-brand-primary dark:text-brand-secondary hover:bg-brand-primary/5 transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="px-2 text-xs font-bold">{item.quantity}</span>
                            <button
                              onClick={() => addToCart(item)}
                              disabled={item.quantity >= item.stock_quantity}
                              className="p-1 px-2 text-brand-primary dark:text-brand-secondary hover:bg-brand-primary/5 transition-colors disabled:opacity-30"
                              aria-label="Increase quantity"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          
                          <span className="text-xs font-bold text-brand-text dark:text-white">
                            {formattedPrice(item.price * item.quantity)}
                          </span>
                        </div>
                        {item.quantity >= item.stock_quantity && (
                          <span className="text-[9px] text-orange-500 font-semibold mt-1">Maximum available stock reached</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="p-5 border-t border-brand-primary/10 dark:border-brand-darkBorder bg-white dark:bg-black/10 space-y-4">
                
                {/* Gift wrapping options */}
                <div className="flex items-start gap-3 p-3 bg-brand-primary/5 dark:bg-brand-primary/20 rounded-xl border border-brand-primary/10">
                  <input
                    type="checkbox"
                    id="giftWrap"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 rounded border-brand-primary/30 text-brand-primary focus:ring-brand-primary"
                  />
                  <div className="flex-1">
                    <label htmlFor="giftWrap" className="flex items-center gap-1.5 text-xs font-bold cursor-pointer text-brand-primary dark:text-brand-secondary">
                      <Gift size={14} />
                      <span>Add Premium Gift Wrapping (+{formattedPrice(GIFT_WRAP_FEE)})</span>
                    </label>
                    <p className="text-[10px] text-brand-muted dark:text-gray-400 mt-0.5 leading-tight">
                      A beautiful organic cotton fabric wrap (Furoshiki style) with a handwritten personalized note card.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-medium text-brand-muted">
                    <span>Subtotal</span>
                    <span>{formattedPrice(cartTotal)}</span>
                  </div>
                  {giftWrap && (
                    <div className="flex justify-between items-center text-xs font-medium text-brand-muted">
                      <span>Gift Wrapping</span>
                      <span>{formattedPrice(GIFT_WRAP_FEE)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm font-bold border-t border-brand-primary/5 dark:border-brand-darkBorder pt-2">
                    <span>Est. Total</span>
                    <span className="text-brand-primary dark:text-brand-secondary">
                      {formattedPrice(cartTotal + (giftWrap ? GIFT_WRAP_FEE : 0))}
                    </span>
                  </div>
                </div>
                
                <p className="text-[10px] text-brand-muted dark:text-gray-400 text-center">
                  Shipping, taxes, and discounts calculated during checkout.
                </p>

                <div className="space-y-2 pt-1">
                  <button 
                    onClick={handleCheckoutClick}
                    className="w-full py-3 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-secondary shadow-premium hover:shadow-premium-lg transition-all active:scale-[0.98]"
                  >
                    Proceed to Checkout
                  </button>
                  <button 
                    onClick={onClose}
                    className="w-full py-2.5 border border-brand-primary/20 dark:border-brand-darkBorder text-brand-primary dark:text-brand-secondary text-xs font-semibold rounded-xl hover:bg-brand-primary/5 transition-all"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
