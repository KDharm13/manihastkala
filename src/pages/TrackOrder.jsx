import React, { useState } from 'react';
import { trackOrder } from '../services/dbService';
import { Search, MapPin, Calendar, CreditCard, ShoppingBag, CheckCircle, Package, Truck, Smile, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sanitizeEmail, sanitizeOrderTrackingId } from '../utils/sanitize';

const TrackOrder = () => {
  const [searchType, setSearchType] = useState('id'); // 'id' or 'email'
  const [searchVal, setSearchVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmedVal = searchVal.trim();
    if (!trimmedVal) return;

    setLoading(true);
    setError('');
    setOrders([]);
    setSearched(true);

    // Apply strict input sanitization
    let sanitizedVal = '';
    if (searchType === 'id') {
      sanitizedVal = sanitizeOrderTrackingId(trimmedVal);
      if (!sanitizedVal) {
        setError('Invalid Order ID format. Expected alphanumeric characters and hyphens.');
        setLoading(false);
        return;
      }
    } else {
      sanitizedVal = sanitizeEmail(trimmedVal);
      if (!sanitizedVal) {
        setError('Please enter a valid email address.');
        setLoading(false);
        return;
      }
    }

    try {
      const results = await trackOrder(searchType, sanitizedVal);
      if (results.length > 0) {
        setOrders(results);
      } else {
        if (searchType === 'id') {
          setError(`No order found with ID "${searchVal}".`);
        } else {
          setError(`No orders found for email "${searchVal}".`);
        }
      }
    } catch (err) {
      console.error("Error searching orders:", err);
      setError("Failed to fetch order information.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 1;
      case 'processing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      case 'cancelled': return -1;
      default: return 1;
    }
  };

  const formattedDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formattedPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-brand-text dark:text-brand-darkText">
      
      {/* Title Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-primary dark:text-brand-secondary">Track Your Order</h1>
        <p className="text-xs text-brand-muted max-w-md mx-auto leading-relaxed">
          Enter your Order Tracking ID or your email address to check the shipment progress and current delivery timeline.
        </p>
      </div>

      {/* Search selection block */}
      <div className="bg-white dark:bg-brand-darkCard border border-brand-primary/5 dark:border-brand-darkBorder p-6 rounded-2xl shadow-premium space-y-6">
        <div className="flex justify-center gap-4 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => { setSearchType('id'); setSearchVal(''); setError(''); setSearched(false); }}
            className={`pb-1.5 border-b-2 transition-all ${
              searchType === 'id' 
                ? 'border-brand-primary text-brand-primary dark:text-brand-secondary' 
                : 'border-transparent text-brand-muted hover:text-brand-primary'
            }`}
          >
            By Order ID
          </button>
          <button
            onClick={() => { setSearchType('email'); setSearchVal(''); setError(''); setSearched(false); }}
            className={`pb-1.5 border-b-2 transition-all ${
              searchType === 'email' 
                ? 'border-brand-primary text-brand-primary dark:text-brand-secondary' 
                : 'border-transparent text-brand-muted hover:text-brand-primary'
            }`}
          >
            By Email Address
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type={searchType === 'email' ? 'email' : 'text'}
              placeholder={searchType === 'email' ? 'Enter your checkout email...' : 'Enter your Order Tracking ID (e.g. MHI-12345)...'}
              required
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-brand-bg dark:bg-brand-darkBg text-xs rounded-xl border border-brand-primary/10 dark:border-brand-darkBorder focus:border-brand-primary text-brand-text dark:text-white"
            />
            <Search className="absolute left-3.5 top-3.5 text-brand-muted" size={15} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-secondary active:scale-[0.98] transition-all shadow-premium disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track Shipment'}
          </button>
        </form>
      </div>

      {/* Results Container */}
      <div className="space-y-6">
        {loading && (
          <div className="text-center py-10">
            <div className="animate-spin w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-xs text-brand-muted mt-3">Fetching shipping logistics...</p>
          </div>
        )}

        {searched && !loading && error && (
          <div className="text-center py-8 bg-white dark:bg-brand-darkCard border border-brand-primary/5 dark:border-brand-darkBorder rounded-2xl p-6">
            <p className="text-xs text-red-500 font-medium">{error}</p>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentStep = getStatusStep(order.status);
              return (
                <motion.div 
                  key={order.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-brand-darkCard rounded-2xl border border-brand-primary/5 dark:border-brand-darkBorder p-6 md:p-8 shadow-premium space-y-8"
                >
                  {/* Order Top Bar Info */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-brand-primary/5 dark:border-brand-darkBorder pb-4">
                    <div className="space-y-1">
                      <span className="px-2.5 py-0.5 bg-brand-primary/10 text-brand-primary dark:text-brand-secondary rounded-full text-[10px] font-bold uppercase tracking-wider">
                        Order ID: {order.id}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                        <Calendar size={13} />
                        <span>Placed on: {formattedDate(order.ordered_at)}</span>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-[10px] uppercase font-bold text-brand-muted block">Total Amount</span>
                      <strong className="text-lg text-brand-primary dark:text-brand-secondary">{formattedPrice(order.total_amount)}</strong>
                    </div>
                  </div>

                  {/* Stepper Status Timeline */}
                  {currentStep === -1 ? (
                    <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl border border-red-150 flex items-center gap-3">
                      <X className="shrink-0" size={24} />
                      <div className="text-xs">
                        <h3 className="font-bold">Order Cancelled</h3>
                        <p className="text-[10px] text-red-400 mt-0.5">This order has been cancelled. Please contact customer support for further information.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 relative">
                      {/* Progress Line Background */}
                      <div className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-brand-primary/10 dark:bg-brand-darkBorder -z-0" />
                      {/* Active Progress Line */}
                      <div 
                        style={{ width: `${Math.max(0, (currentStep - 1) * 33.3)}%`, left: '12.5%' }}
                        className="absolute top-4 h-0.5 bg-brand-primary dark:bg-brand-secondary transition-all duration-700 -z-0" 
                      />

                      {/* Step 1: Order Placed */}
                      <div className="flex flex-col items-center text-center space-y-2 z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          currentStep >= 1 
                            ? 'bg-brand-primary text-white shadow' 
                            : 'bg-brand-bg dark:bg-brand-darkBg text-brand-muted'
                        }`}>
                          <CheckCircle size={16} />
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${currentStep >= 1 ? 'text-brand-primary dark:text-brand-secondary' : 'text-brand-muted'}`}>Placed</span>
                      </div>

                      {/* Step 2: Processing */}
                      <div className="flex flex-col items-center text-center space-y-2 z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          currentStep >= 2 
                            ? 'bg-brand-primary text-white shadow' 
                            : 'bg-brand-bg dark:bg-brand-darkBg text-brand-muted'
                        }`}>
                          <Package size={16} />
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${currentStep >= 2 ? 'text-brand-primary dark:text-brand-secondary' : 'text-brand-muted'}`}>Processing</span>
                      </div>

                      {/* Step 3: Shipped */}
                      <div className="flex flex-col items-center text-center space-y-2 z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          currentStep >= 3 
                            ? 'bg-brand-primary text-white shadow' 
                            : 'bg-brand-bg dark:bg-brand-darkBg text-brand-muted'
                        }`}>
                          <Truck size={16} />
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${currentStep >= 3 ? 'text-brand-primary dark:text-brand-secondary' : 'text-brand-muted'}`}>Shipped</span>
                      </div>

                      {/* Step 4: Delivered */}
                      <div className="flex flex-col items-center text-center space-y-2 z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          currentStep >= 4 
                            ? 'bg-brand-primary text-white shadow' 
                            : 'bg-brand-bg dark:bg-brand-darkBg text-brand-muted'
                        }`}>
                          <Smile size={16} />
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${currentStep >= 4 ? 'text-brand-primary dark:text-brand-secondary' : 'text-brand-muted'}`}>Delivered</span>
                      </div>
                    </div>
                  )}

                  {/* Order Details Body */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 border-t border-brand-primary/5 dark:border-brand-darkBorder">
                    
                    {/* Items Purchased List */}
                    <div className="lg:col-span-2 space-y-3">
                      <h3 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary flex items-center gap-1.5 border-b border-brand-primary/5 pb-2">
                        <ShoppingBag size={14} /> 
                        <span>Items List</span>
                      </h3>
                      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                        {order.items?.map((item, index) => (
                          <div key={index} className="flex gap-4 items-center justify-between text-xs">
                            <div className="flex gap-3 items-center">
                              <img
                                src={item.images && item.images.length > 0 ? item.images[0] : 'https://placehold.co/50x65?text=Thumb'}
                                alt={item.name}
                                className="w-10 h-12 object-cover rounded-lg border border-brand-primary/5"
                              />
                              <div>
                                <h4 className="font-bold text-brand-primary dark:text-brand-secondary line-clamp-1">{item.name}</h4>
                                <span className="text-[10px] text-brand-muted">Qty: {item.quantity} • {formattedPrice(item.price)} each</span>
                              </div>
                            </div>
                            <span className="font-bold text-brand-text dark:text-white">{formattedPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Address and Payment Summary */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary flex items-center gap-1.5 border-b border-brand-primary/5 pb-2">
                          <MapPin size={14} /> 
                          <span>Delivery Address</span>
                        </h3>
                        <div className="text-[11px] text-brand-muted leading-relaxed">
                          <strong className="block text-brand-text dark:text-brand-darkText">{order.customer_details?.name}</strong>
                          <p>{order.customer_details?.street}</p>
                          <p>{order.customer_details?.city}, {order.customer_details?.country} - {order.customer_details?.zip}</p>
                          {order.customer_details?.phone && <p className="mt-1">📞 {order.customer_details.phone}</p>}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-serif font-bold text-sm text-brand-primary dark:text-brand-secondary flex items-center gap-1.5 border-b border-brand-primary/5 pb-2">
                          <CreditCard size={14} /> 
                          <span>Payment Method</span>
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-brand-primary/5 border border-brand-primary/10 rounded text-[10px] font-bold text-brand-primary dark:text-brand-secondary uppercase">
                            {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Prepaid via Razorpay'}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'delivered' ? 'text-green-500' : 'text-brand-secondary'
                          }`}>
                            {order.status === 'delivered' ? '• Completed' : '• In Transit'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
