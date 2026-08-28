import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { addOrder } from '../services/dbService';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, CreditCard, CheckCircle, Truck, Gift } from 'lucide-react';
import { sanitizeInput, sanitizeEmail } from '../utils/sanitize';

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 80;
const GIFT_WRAP_FEE = 50;

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart, addToCart, decrementQuantity } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('ONLINE');
  const [address, setAddress] = useState({ name: '', email: '', phone: '', street: '', city: '', country: 'India', zip: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState('');
  
  const [giftWrap, setGiftWrap] = useState(() => {
    return localStorage.getItem('mani_gift_wrap') === 'true';
  });

  const cartSubtotal = getCartTotal();
  const shippingCharge = cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const giftWrapCharge = giftWrap ? GIFT_WRAP_FEE : 0;
  const netTotal = cartSubtotal + shippingCharge + giftWrapCharge;

  useEffect(() => {
    // Load Razorpay Checkout Script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Apply strict sanitization to the checkout input values
    const sanitizedAddress = {
      name: sanitizeInput(address.name),
      email: sanitizeEmail(address.email),
      phone: sanitizeInput(address.phone),
      street: sanitizeInput(address.street),
      city: sanitizeInput(address.city),
      country: sanitizeInput(address.country),
      zip: sanitizeInput(address.zip)
    };

    if (!sanitizedAddress.email) {
      alert("Please provide a valid email address.");
      setIsProcessing(false);
      return;
    }

    try {
      if (paymentMethod === 'ONLINE') {
        // Create secure order on backend
        const response = await fetch('/api/create-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ amount: netTotal })
        });

        if (!response.ok) {
          throw new Error('Failed to initiate secure payment order');
        }

        const data = await response.json();
        const { orderId: rzpOrderId, amount: rzpAmount, currency: rzpCurrency, keyId } = data;

        const options = {
          key: keyId,
          amount: rzpAmount,
          currency: rzpCurrency,
          name: "Mani's Hastkala",
          description: "Handicrafts Purchase",
          image: "/logo.jpg",
          order_id: rzpOrderId,
          handler: async function (paymentResponse) {
            try {
              const orderData = {
                items: cartItems,
                customer_details: sanitizedAddress,
                payment_method: 'ONLINE',
                total_amount: netTotal,
                gift_wrapped: giftWrap,
                status: 'processing',
                ordered_at: new Date().toISOString(),
                razorpay_details: {
                  payment_id: paymentResponse.razorpay_payment_id,
                  order_id: paymentResponse.razorpay_order_id,
                  signature: paymentResponse.razorpay_signature
                }
              };

              const savedOrder = await addOrder(orderData);
              setOrderId(savedOrder.id);
              setIsProcessing(false);
              setOrderComplete(true);
              clearCart();
            } catch (err) {
              alert("Payment succeeded, but saving the order failed. Please contact us with your Payment ID: " + paymentResponse.razorpay_payment_id);
              setIsProcessing(false);
            }
          },
          prefill: {
            name: sanitizedAddress.name,
            email: sanitizedAddress.email,
            contact: sanitizedAddress.phone
          },
          theme: {
            color: "#8B5E3C"
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Cash on Delivery Order
        const orderData = {
          items: cartItems,
          customer_details: sanitizedAddress,
          payment_method: 'COD',
          total_amount: netTotal,
          gift_wrapped: giftWrap,
          status: 'pending',
          ordered_at: new Date().toISOString()
        };

        const savedOrder = await addOrder(orderData);
        setOrderId(savedOrder.id);
        setIsProcessing(false);
        setOrderComplete(true);
        clearCart();
      }

    } catch (err) {
      alert("Checkout failed: " + err.message);
      setIsProcessing(false);
    }
  };

  const formattedPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (orderComplete) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg bg-white dark:bg-brand-darkCard rounded-2xl p-8 border border-brand-primary/10 dark:border-brand-darkBorder shadow-premium-lg text-center space-y-6 text-brand-text dark:text-brand-darkText"
        >
          <div className="w-16 h-16 rounded-full bg-green-50 dark:bg-green-950/20 flex items-center justify-center text-green-500 mx-auto">
            <CheckCircle size={36} />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">Order Confirmed!</h2>
            <p className="text-xs text-brand-muted dark:text-gray-300">
              Thank you for supporting our artisan cooperative communities.
            </p>
          </div>

          <div className="p-4 bg-brand-bg dark:bg-brand-darkBg/50 rounded-xl border border-brand-primary/5 dark:border-brand-darkBorder space-y-1">
            <span className="text-[10px] text-brand-muted uppercase font-bold tracking-wider">Your Order Tracking ID</span>
            <strong className="block text-lg text-brand-primary dark:text-brand-secondary tracking-widest">{orderId}</strong>
          </div>

          <p className="text-xs text-brand-muted dark:text-gray-400 max-w-sm mx-auto leading-relaxed">
            Please write down or screenshot this ID. You can check your shipping timeline and status on our **Track Order** page.
          </p>

          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-secondary shadow-premium transition-all active:scale-[0.98]"
          >
            Continue Shopping
          </button>
        </motion.div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4 p-4 text-brand-text dark:text-brand-darkText">
        <h2 className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary">Your shopping bag is empty</h2>
        <p className="text-xs text-brand-muted">Please add some handcrafted items before checkout.</p>
        <button
          onClick={() => navigate('/')}
          className="py-2.5 px-6 bg-brand-primary text-white text-xs font-bold rounded-full hover:bg-brand-secondary shadow-premium"
        >
          Browse Crafts Collection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-brand-text dark:text-brand-darkText">
      
      {/* Return link */}
      <button 
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary dark:text-brand-secondary hover:underline"
      >
        <ArrowLeft size={14} />
        <span>Return to Catalog</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Panel: Shipping Details Form */}
        <section className="lg:col-span-7 bg-white dark:bg-brand-darkCard rounded-2xl border border-brand-primary/5 dark:border-brand-darkBorder p-6 md:p-8 shadow-premium space-y-6">
          <h2 className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary border-b border-brand-primary/5 pb-3">
            Shipping Address
          </h2>
          
          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
            
            {/* Customer name */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-brand-muted uppercase">Full Name</label>
              <input
                type="text"
                placeholder="Rohan Sharma"
                required
                value={address.name}
                onChange={(e) => setAddress({...address, name: e.target.value})}
                className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-brand-muted uppercase">Email Address</label>
                <input
                  type="email"
                  placeholder="rohan@example.com"
                  required
                  value={address.email}
                  onChange={(e) => setAddress({...address, email: e.target.value})}
                  className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-brand-muted uppercase">Phone Number</label>
                <input
                  type="tel"
                  placeholder="9876543210"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({...address, phone: e.target.value})}
                  className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
                />
              </div>
            </div>

            {/* Street Address */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-brand-muted uppercase">Street Address</label>
              <input
                type="text"
                placeholder="Flat/House No., Building Name, Street details"
                required
                value={address.street}
                onChange={(e) => setAddress({...address, street: e.target.value})}
                className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
              />
            </div>

            {/* City, Zip, Country */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="space-y-1 col-span-1">
                <label className="text-[10px] font-bold text-brand-muted uppercase">City</label>
                <input
                  type="text"
                  placeholder="Surat"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({...address, city: e.target.value})}
                  className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
                />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-[10px] font-bold text-brand-muted uppercase">Zip/Pincode</label>
                <input
                  type="text"
                  placeholder="395006"
                  required
                  value={address.zip}
                  onChange={(e) => setAddress({...address, zip: e.target.value})}
                  className="w-full bg-brand-bg dark:bg-brand-darkBg p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-xs"
                />
              </div>
              <div className="space-y-1 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold text-brand-muted uppercase">Country</label>
                <input
                  type="text"
                  placeholder="India"
                  required
                  readOnly
                  value={address.country}
                  className="w-full bg-brand-bg/50 dark:bg-brand-darkBg/50 p-3 rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder text-xs text-brand-muted cursor-not-allowed"
                />
              </div>
            </div>

            {/* Payment Method Option */}
            <div className="pt-4 space-y-3">
              <h3 className="text-sm font-serif font-bold text-brand-primary dark:text-brand-secondary border-b border-brand-primary/5 pb-2">
                Choose Payment Method
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className={`p-4 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'ONLINE' 
                    ? 'border-brand-primary bg-brand-primary/5 dark:bg-brand-primary/20' 
                    : 'border-brand-primary/10 dark:border-brand-darkBorder hover:border-brand-primary/30'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="ONLINE"
                    checked={paymentMethod === 'ONLINE'}
                    onChange={() => setPaymentMethod('ONLINE')}
                    className="text-brand-primary focus:ring-brand-primary"
                  />
                  <div className="text-xs">
                    <p className="font-bold flex items-center gap-1">
                      <CreditCard size={14} />
                      <span>Online Payment</span>
                    </p>
                    <p className="text-[10px] text-brand-muted dark:text-gray-400 mt-0.5">UPI, Cards, Netbanking</p>
                  </div>
                </label>

                <label className={`p-4 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'COD' 
                    ? 'border-brand-primary bg-brand-primary/5 dark:bg-brand-primary/20' 
                    : 'border-brand-primary/10 dark:border-brand-darkBorder hover:border-brand-primary/30'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="text-brand-primary focus:ring-brand-primary"
                  />
                  <div className="text-xs">
                    <p className="font-bold">Cash on Delivery (COD)</p>
                    <p className="text-[10px] text-brand-muted dark:text-gray-400 mt-0.5">Pay in cash on delivery</p>
                  </div>
                </label>
              </div>

              {/* Online payment secure note */}
              {paymentMethod === 'ONLINE' && (
                <div className="p-4 bg-brand-bg dark:bg-brand-darkBg/50 rounded-xl border border-dashed border-brand-primary/30 space-y-1">
                  <p className="text-xs font-bold text-brand-primary dark:text-brand-secondary flex items-center gap-1.5">
                    <ShieldCheck size={16} />
                    <span>Secure Checkout powered by Razorpay</span>
                  </p>
                  <p className="text-[10px] text-brand-muted dark:text-gray-400 leading-relaxed">
                    Pay securely using Google Pay, PhonePe, Paytm UPI, VISA, MasterCard, RuPay Card, or Netbanking. Fully encrypted transaction.
                  </p>
                </div>
              )}
            </div>

          </form>
        </section>

        {/* Right Panel: Order Summary */}
        <aside className="lg:col-span-5 bg-brand-lightBg/50 dark:bg-brand-darkCard rounded-2xl border border-brand-primary/5 dark:border-brand-darkBorder p-6 md:p-8 shadow-premium space-y-6">
          <h2 className="text-2xl font-serif font-bold text-brand-primary dark:text-brand-secondary border-b border-brand-primary/5 pb-3">
            Order Review
          </h2>

          {/* Items checklist */}
          <ul className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <li key={item.id} className="flex gap-4 items-center justify-between text-xs">
                <div className="flex gap-3 items-center">
                  <img
                    src={item.images && item.images.length > 0 ? item.images[0] : 'https://placehold.co/80x100?text=Item'}
                    alt={item.name}
                    className="w-12 h-14 object-cover rounded-lg border border-brand-primary/5"
                  />
                  <div className="space-y-0.5">
                    <h4 className="font-bold text-brand-primary dark:text-brand-secondary line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-brand-muted">Qty: {item.quantity} • {formattedPrice(item.price)} each</p>
                    <div className="flex items-center gap-1 border border-brand-primary/10 rounded overflow-hidden max-w-[60px] text-[10px] mt-1 bg-white dark:bg-brand-darkBg">
                      <button type="button" onClick={() => decrementQuantity(item.id)} className="px-1 text-brand-muted hover:bg-brand-primary/5">-</button>
                      <span className="flex-1 text-center font-bold">{item.quantity}</span>
                      <button type="button" onClick={() => addToCart(item)} disabled={item.quantity >= item.stock_quantity} className="px-1 text-brand-muted hover:bg-brand-primary/5 disabled:opacity-30">+</button>
                    </div>
                  </div>
                </div>
                <span className="font-bold text-brand-text dark:text-white">
                  {formattedPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Flat Calculations */}
          <div className="border-t border-brand-primary/10 dark:border-brand-darkBorder pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-brand-muted">
              <span>Items Subtotal</span>
              <span>{formattedPrice(cartSubtotal)}</span>
            </div>

            {/* Gift Wrap charge */}
            <div className="flex justify-between items-center text-brand-muted">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="rounded border-brand-primary/30 text-brand-primary text-[10px]"
                />
                <span className="flex items-center gap-1">
                  <Gift size={12} />
                  <span>Gift Wrapping</span>
                </span>
              </label>
              <span>{giftWrap ? formattedPrice(GIFT_WRAP_FEE) : '—'}</span>
            </div>

            {/* Shipping Charge */}
            <div className="flex justify-between text-brand-muted">
              <span className="flex items-center gap-1">
                <Truck size={12} />
                <span>Shipping Delivery</span>
              </span>
              <span>{shippingCharge === 0 ? 'FREE' : formattedPrice(shippingCharge)}</span>
            </div>

            {/* Net Total */}
            <div className="flex justify-between items-center text-sm font-bold border-t border-brand-primary/10 dark:border-brand-darkBorder pt-3">
              <span>Total Price (INR)</span>
              <span className="text-brand-primary dark:text-brand-secondary text-base">
                {formattedPrice(netTotal)}
              </span>
            </div>
          </div>

          {/* Place Order Trigger */}
          <button
            form="checkout-form"
            type="submit"
            disabled={isProcessing}
            className="w-full py-3 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-secondary shadow-premium hover:shadow-premium-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing Order...' : `Complete Purchase • ${formattedPrice(netTotal)}`}
          </button>

          <p className="text-[10px] text-brand-muted dark:text-gray-400 text-center leading-tight">
            By clicking place order, you agree to buy handcrafted products sourced directly from Indian rural artisans.
          </p>
        </aside>

      </div>
    </div>
  );
};

export default Checkout;
