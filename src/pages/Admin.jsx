import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { Eye, EyeOff, LayoutDashboard, FolderPlus, ListTodo, ClipboardList, PenTool, Trash2, Edit3, X, RefreshCw } from 'lucide-react';
import { 
  getProducts, addProduct, updateProduct, deleteProduct, 
  getOrders, updateOrderStatus, uploadProductImage, isDemoMode 
} from '../services/dbService';
import './Admin.css';
import { hashSHA256, sanitizeInput, sanitizeEmail } from '../utils/sanitize';

const ALLOWED_EMAILS = ['rasik.katrodiya@gmail.com', 'katrodiyadharm@gmail.com', 'manishakatrodiya600@gmail.com', 'admin@hastkala.com'];
const CATEGORIES = ['Bangles', 'Waist Belt', 'Jewellery', 'Toys', 'Flowers', 'Keychain', 'Idol'];



const Admin = () => {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // New admin registration states
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerMobile, setRegisterMobile] = useState('');
  const [authCode, setAuthCode] = useState(['', '', '', '', '', '']);

  // Tabs
  const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'add-product', 'products', 'orders'

  // Data states
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    revenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    outOfStock: 0,
  });

  // New Product Form State
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [productTag, setProductTag] = useState('none'); // 'none', 'bestseller', 'limited'
  const [imageFile, setImageFile] = useState(null);
  const [publishedProductName, setPublishedProductName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Editing Product State
  const [editingProduct, setEditingProduct] = useState(null); // holds product object being edited
  const [editImageFile, setEditImageFile] = useState(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null);

  // Order Details expansion state
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const checkIsAdmin = async (emailVal) => {
    if (!emailVal) return false;
    const emailLower = emailVal.toLowerCase();
    if (ALLOWED_EMAILS.includes(emailLower) || emailLower.endsWith('@hastkala.com')) {
      return true;
    }
    try {
      const q = query(collection(db, 'admins'), where('email', '==', emailLower));
      const snapshot = await getDocs(q);
      return !snapshot.empty;
    } catch (err) {
      console.error("Failed to check admin authorization:", err);
      return false;
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('mani_admin_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const isAdmin = await checkIsAdmin(currentUser.email);
        if (isAdmin) {
          setUser(currentUser);
        } else {
          await signOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Firestore/Local Data on user authentication or tab changes
  const refreshData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      // 1. Fetch Products
      const prods = await getProducts();
      setProducts(prods);

      // 2. Fetch Orders
      const ords = await getOrders();
      // Sort orders by date (newest first)
      ords.sort((a, b) => {
        const dateA = new Date(a.ordered_at).getTime();
        const dateB = new Date(b.ordered_at).getTime();
        return dateB - dateA;
      });
      setOrders(ords);

      // 3. Compute Stats
      const outOfStockCount = prods.filter(p => Number(p.stock_quantity || 0) <= 0).length;
      const pendingCount = ords.filter(o => 
        o.status === 'pending' || 
        o.status === 'pending_verification' || 
        o.status === 'processing' || 
        o.status === 'shipped'
      ).length;
      const totalRevenue = ords
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

      setStats({
        revenue: totalRevenue,
        totalOrders: ords.length,
        pendingOrders: pendingCount,
        outOfStock: outOfStockCount
      });

    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setAuthLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const loggedUser = userCredential.user;
      
      const isAdmin = await checkIsAdmin(loggedUser.email);
      if (isAdmin) {
        setUser(loggedUser);
        setEmail('');
        setPassword('');
      } else {
        await signOut(auth);
        setUser(null);
        setLoginError('Access Denied: Email not authorized as admin.');
      }
    } catch (err) {
      console.warn("Firebase Auth failed:", err);
      setLoginError('Invalid admin email or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthCodeChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    const newCode = [...authCode];
    newCode[index] = value.substring(value.length - 1);
    setAuthCode(newCode);

    if (newCode[index] !== '' && index < 5) {
      const nextInput = document.getElementById(`auth-code-box-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleAuthCodeKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      const newCode = [...authCode];
      if (newCode[index] === '' && index > 0) {
        newCode[index - 1] = '';
        setAuthCode(newCode);
        const prevInput = document.getElementById(`auth-code-box-${index - 1}`);
        if (prevInput) {
          prevInput.focus();
        }
      } else {
        newCode[index] = '';
        setAuthCode(newCode);
      }
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoginError('');
    setAuthLoading(true);

    const fullCode = authCode.join('');
    const hashedCode = await hashSHA256(fullCode);
    if (hashedCode !== 'b025f4aa22a8bc1b5bcb9b74e2d307db0dd8be7cd8676c95a2df142202b3ccd8') {
      setLoginError('Invalid registration authentication code.');
      setAuthLoading(false);
      return;
    }

    try {
      const sanitizedEmailVal = sanitizeEmail(registerEmail);
      if (!sanitizedEmailVal) {
        setLoginError('Please enter a valid email address.');
        setAuthLoading(false);
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmailVal, registerPassword);
      const newUser = userCredential.user;

      await addDoc(collection(db, 'admins'), {
        uid: newUser.uid,
        name: sanitizeInput(registerName),
        email: sanitizedEmailVal,
        mobile: sanitizeInput(registerMobile),
        registeredAt: new Date().toISOString()
      });

      setUser(newUser);
      setIsRegistering(false);
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterMobile('');
      setAuthCode(['', '', '', '', '', '']);
    } catch (err) {
      console.error("Registration failed:", err);
      if (err.code === 'auth/email-already-in-use') {
        setLoginError('This email is already registered.');
      } else if (err.code === 'auth/weak-password') {
        setLoginError('Password should be at least 6 characters.');
      } else {
        setLoginError(err.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('mani_admin_user');
    localStorage.removeItem('mani_demo_mode');
    try {
      await signOut(auth);
    } catch (e) {}
    setUser(null);
    setProducts([]);
    setOrders([]);
  };

  // Add Product
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (!imageFile) {
      setErrorMsg('Please select an image for the product.');
      return;
    }

    try {
      setActionLoading(true);
      
      let imageUrl = '';
      try {
        imageUrl = await uploadProductImage(imageFile);
      } catch (uploadErr) {
        console.error("Image upload failed:", uploadErr);
        setErrorMsg("Failed to upload/process the image file.");
        setActionLoading(false);
        return;
      }

      await addProduct({
        name: sanitizeInput(productName),
        description: sanitizeInput(description),
        price: Number(price),
        stock_quantity: Number(quantity),
        category: sanitizeInput(category),
        images: [imageUrl],
        isBestSeller: productTag === 'bestseller',
        isLimitedEdition: productTag === 'limited',
        created_at: new Date().toISOString()
      });

      setPublishedProductName(productName);
      setProductName('');
      setDescription('');
      setPrice('');
      setQuantity('');
      setCategory(CATEGORIES[0]);
      setProductTag('none');
      setImageFile(null);
      // Reset file input
      document.getElementById('product-image-input').value = '';
      refreshData();
    } catch (err) {
      setErrorMsg('Failed to add product: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id, name) => {
    // Optimistically update local state immediately
    setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
    
    try {
      await deleteProduct(id);
    } catch (err) {
      alert(`Failed to delete product: ${err.message}`);
      refreshData();
    }
  };

  // Edit Product Submission
  const handleEditProductSubmit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      setActionLoading(true);
      let imageUrl = editingProduct.images && editingProduct.images.length > 0 ? editingProduct.images[0] : '';

      if (editImageFile) {
        try {
          imageUrl = await uploadProductImage(editImageFile);
        } catch (uploadErr) {
          console.error("Image upload failed:", uploadErr);
          alert("Image upload/process failed.");
          setActionLoading(false);
          return;
        }
      }

      const updatedFields = {
        name: sanitizeInput(editingProduct.name),
        category: sanitizeInput(editingProduct.category),
        price: Number(editingProduct.price),
        stock_quantity: Number(editingProduct.stock_quantity),
        description: sanitizeInput(editingProduct.description),
        images: [imageUrl],
        isBestSeller: editingProduct.isBestSeller || false,
        isLimitedEdition: editingProduct.isLimitedEdition || false
      };

      // Optimistically update local state immediately
      setProducts(prevProducts => 
        prevProducts.map(p => p.id === editingProduct.id ? { ...p, ...updatedFields } : p)
      );
      setEditingProduct(null);
      setEditImageFile(null);
      setActionLoading(false);

      await updateProduct(editingProduct.id, updatedFields);
    } catch (err) {
      alert(`Failed to update product: ${err.message}`);
      refreshData();
      setActionLoading(false);
    }
  };

  // Helper selectors to manage tag selection on editing product
  const getEditProductTag = () => {
    if (!editingProduct) return 'none';
    if (editingProduct.isBestSeller) return 'bestseller';
    if (editingProduct.isLimitedEdition) return 'limited';
    return 'none';
  };

  const handleEditTagChange = (tag) => {
    if (tag === 'bestseller') {
      setEditingProduct({
        ...editingProduct,
        isBestSeller: true,
        isLimitedEdition: false
      });
    } else if (tag === 'limited') {
      setEditingProduct({
        ...editingProduct,
        isBestSeller: false,
        isLimitedEdition: true
      });
    } else {
      setEditingProduct({
        ...editingProduct,
        isBestSeller: false,
        isLimitedEdition: false
      });
    }
  };

  // Update Order Status
  const handleOrderStatusChange = async (orderId, newStatus) => {
    // Optimistically update local state immediately
    setOrders(prevOrders => 
      prevOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    );
    
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (err) {
      alert(`Failed to update order status: ${err.message}`);
      refreshData();
    }
  };

  const formattedPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price || 0);
  };

  const formattedDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (authLoading) {
    return (
      <div className="admin-loading-screen">
        <div className="loading-spinner">Connecting to Admin Portal...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-form" onSubmit={isRegistering ? handleRegister : handleLogin}>
          <h2>Admin Portal</h2>
          <p>Mani's Hastkala administrator portal</p>
          
          <div className="auth-toggle-tabs">
            <button 
              type="button" 
              className={`auth-toggle-btn ${!isRegistering ? 'active' : ''}`}
              onClick={() => { setIsRegistering(false); setLoginError(''); }}
            >
              Sign In
            </button>
            <button 
              type="button" 
              className={`auth-toggle-btn ${isRegistering ? 'active' : ''}`}
              onClick={() => { setIsRegistering(true); setLoginError(''); }}
            >
              Register
            </button>
          </div>

          {loginError && <div className="error-alert">{loginError}</div>}
          
          {!isRegistering ? (
            <>
              <div className="form-group">
                <label>Admin Email</label>
                <input 
                  type="email" 
                  placeholder="admin@hastkala.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="form-group">
                <label>Password</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Enter password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                  />
                  <button 
                    type="button" 
                    className="toggle-password-btn" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              
              <button type="submit" className="login-submit-btn">
                Secure Login
              </button>
            </>
          ) : (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  placeholder="Enter full name" 
                  value={registerName} 
                  onChange={(e) => setRegisterName(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  placeholder="admin@hastkala.com" 
                  value={registerEmail} 
                  onChange={(e) => setRegisterEmail(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input 
                  type="tel" 
                  placeholder="Enter mobile number" 
                  value={registerMobile} 
                  onChange={(e) => setRegisterMobile(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="form-group">
                <label>Choose Password</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Choose password" 
                    value={registerPassword} 
                    onChange={(e) => setRegisterPassword(e.target.value)} 
                    required 
                  />
                  <button 
                    type="button" 
                    className="toggle-password-btn" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Authentication Code (6 Digits)</label>
                <div className="auth-code-container">
                  {authCode.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`auth-code-box-${idx}`}
                      type="text"
                      maxLength={1}
                      className="auth-code-box"
                      value={digit}
                      onChange={(e) => handleAuthCodeChange(e, idx)}
                      onKeyDown={(e) => handleAuthCodeKeyDown(e, idx)}
                      required
                    />
                  ))}
                </div>
              </div>
              
              <button type="submit" className="login-submit-btn">
                Register Admin
              </button>
            </>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Dashboard Top Header */}
      <header className="admin-header">
        <div className="header-meta">
          <h2>Admin Dashboard</h2>
          <span className="admin-email">Logged in: {user.email}</span>
        </div>
        <div className="header-actions">
          <button className="refresh-btn" onClick={refreshData} disabled={loadingData} title="Sync data with database">
            <RefreshCw size={16} className={loadingData ? 'spin' : ''} />
            <span>Sync</span>
          </button>
          <button className="logout-btn" onClick={handleLogout}>Log Out</button>
        </div>
      </header>

      {/* Main Dashboard Layout */}
      <div className="dashboard-grid">
        {/* Sidebar Navigation */}
        <aside className="dashboard-sidebar">
          <button className={`nav-tab-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
            <LayoutDashboard size={18} />
            <span>Analytics Summary</span>
          </button>
          <button className={`nav-tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
            <ClipboardList size={18} />
            <span>Manage Products ({products.length})</span>
          </button>
          <button className={`nav-tab-btn ${activeTab === 'add-product' ? 'active' : ''}`} onClick={() => setActiveTab('add-product')}>
            <FolderPlus size={18} />
            <span>Post New Product</span>
          </button>
          <button className={`nav-tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
            <ListTodo size={18} />
            <span>Manage Orders ({orders.length})</span>
          </button>
        </aside>

        {/* Dashboard Work Area */}
        <main className="dashboard-main-content">
          {/* Tab 1: Stats / Analytics */}
          {activeTab === 'stats' && (
            <div className="tab-pane stats-pane">
              <h3>Store Analytics Summary</h3>
              <div className="stats-cards-grid">
                <div className="stat-card">
                  <span className="stat-label">Gross Revenue (Delivered)</span>
                  <strong className="stat-value text-green">{formattedPrice(stats.revenue)}</strong>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Total Orders placed</span>
                  <strong className="stat-value">{stats.totalOrders}</strong>
                </div>
                <div className="stat-card highlight-orange">
                  <span className="stat-label">Pending Shipments</span>
                  <strong className="stat-value">{stats.pendingOrders}</strong>
                </div>
                <div className="stat-card highlight-red">
                  <span className="stat-label">Out of Stock Catalog Items</span>
                  <strong className="stat-value">{stats.outOfStock}</strong>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="recent-activity-section">
                <h4>Recent Orders Dashboard Log</h4>
                {loadingData ? (
                  <p>Syncing recent transactions...</p>
                ) : orders.length === 0 ? (
                  <p className="empty-log-txt">No orders recorded in database yet.</p>
                ) : (
                  <div className="recent-orders-list">
                    {orders.slice(0, 5).map(o => (
                      <div key={o.id} className="recent-order-row">
                        <div className="recent-order-info">
                          <strong>{o.customer_details?.name || 'Customer'}</strong>
                          <span>ID: {o.id} • {formattedDate(o.ordered_at)}</span>
                        </div>
                        <span className={`status-badge-pill ${o.status || 'pending'}`}>
                          {o.status || 'pending'}
                        </span>
                        <strong className="recent-order-amount">{formattedPrice(o.total_amount)}</strong>
                      </div>
                    ))}
                    {orders.length > 5 && (
                      <button className="view-more-lnk" onClick={() => setActiveTab('orders')}>
                        View all orders in Manage Orders tab
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Manage Products */}
          {activeTab === 'products' && (
            <div className="tab-pane products-pane">
              <div className="pane-header">
                <h3>Manage Store Catalog</h3>
                <button className="add-btn-shortcut" onClick={() => setActiveTab('add-product')}>
                  <FolderPlus size={16} />
                  <span>Publish New Product</span>
                </button>
              </div>

              {loadingData ? (
                <div className="loading-txt">Syncing catalog products...</div>
              ) : products.length === 0 ? (
                <div className="empty-txt">No items published yet. Go to the "Post New Product" tab to add one!</div>
              ) : (
                <>
                  {/* Desktop Product Table */}
                  <div className="admin-products-table-wrapper">
                    <table className="admin-products-table">
                      <thead>
                        <tr>
                          <th>Thumbnail</th>
                          <th>Product Name</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Stock Qty</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(p => (
                          <tr key={p.id}>
                            <td>
                              <img
                                src={p.images && p.images.length > 0 ? p.images[0] : 'https://placehold.co/50x60?text=Thumb'}
                                alt={p.name}
                                className="table-thumbnail"
                              />
                            </td>
                            <td>
                              <div className="table-product-name">{p.name}</div>
                              <div className="table-product-desc-truncated">{p.description}</div>
                            </td>
                            <td>
                              <span className="category-tag">{p.category}</span>
                            </td>
                            <td className="price-bold">{formattedPrice(p.price)}</td>
                            <td>
                              <span className={`stock-count-indicator ${p.stock_quantity <= 0 ? 'out' : p.stock_quantity <= 3 ? 'low' : 'fine'}`}>
                                {p.stock_quantity} units
                              </span>
                            </td>
                            <td>
                              <div className="table-actions">
                                <button
                                  className="edit-action-btn"
                                  onClick={() => setEditingProduct(p)}
                                  title="Edit product information"
                                >
                                  <Edit3 size={16} />
                                </button>
                                <button
                                   className="delete-action-btn"
                                   onClick={() => setDeleteConfirmProduct(p)}
                                   title="Delete product"
                                   disabled={actionLoading}
                                 >
                                   <Trash2 size={16} />
                                 </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 3: Post Product */}
          {activeTab === 'add-product' && (
            <div className="tab-pane add-product-pane">
              <h3>Post New Product to Catalog</h3>
              
              {errorMsg && <div className="error-alert">{errorMsg}</div>}

              <form className="add-product-form" onSubmit={handleAddProduct}>
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Silk Thread Bangles Set"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Product Description</label>
                  <textarea
                    placeholder="Describe the craftsmanship, material type, styling, size, and love poured into this product..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows="8"
                  />
                </div>

                <div className="form-group">
                  <label>Product Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Product Feature / Tag</label>
                  <select value={productTag} onChange={(e) => setProductTag(e.target.value)} required>
                    <option value="none">Standard Product (None)</option>
                    <option value="bestseller">Best Seller</option>
                    <option value="limited">Limited Edition</option>
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Selling Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 450"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>In-Stock Quantity</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 15"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Upload Product Image File</label>
                  <div className="image-upload-wrapper">
                    <label className="image-upload-trigger">
                      <FolderPlus size={16} />
                      <span>Choose Image File</span>
                      <input
                        type="file"
                        id="product-image-input"
                        accept="image/*"
                        className="hidden-file-input"
                        onChange={(e) => setImageFile(e.target.files[0])}
                        required
                      />
                    </label>
                    <span className="selected-file-name">
                      {imageFile ? imageFile.name : 'No file chosen'}
                    </span>
                  </div>
                </div>

                <div className="publish-action-group">
                  <button type="submit" className="submit-btn" disabled={actionLoading}>
                    {actionLoading ? 'Publishing...' : 'Publish Product'}
                  </button>
                  <p className="publish-brief-text">
                    This will list the product live in your store catalog instantly.
                  </p>
                </div>
              </form>
            </div>
          )}

          {/* Tab 4: Manage Orders */}
          {activeTab === 'orders' && (
            <div className="tab-pane orders-pane">
              <h3>Customer Orders Manager</h3>

              {loadingData ? (
                <div className="loading-txt">Syncing customer invoices...</div>
              ) : orders.length === 0 ? (
                <div className="empty-txt">No customer orders have been logged yet.</div>
              ) : (
                <div className="orders-cards-list">
                  {orders.map(order => {
                    const isExpanded = expandedOrderId === order.id;
                    return (
                      <div key={order.id} className={`admin-order-card ${order.status || 'pending'}`}>
                        {/* Order Header / Row Summary */}
                        <div
                          className="order-card-summary-row"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        >
                          <div className="col-id">
                            <span className="order-id-txt">ID: {order.id}</span>
                            <span className="order-date-txt">{formattedDate(order.ordered_at)}</span>
                          </div>
                          <div className="col-cust">
                            <strong>{order.customer_details?.name}</strong>
                            <span>{order.customer_details?.city}, {order.customer_details?.country}</span>
                          </div>
                          <div className="col-total">
                            <span>Amount</span>
                            <strong>{formattedPrice(order.total_amount)}</strong>
                          </div>
                          <div className="col-status" onClick={e => e.stopPropagation()}>
                            <select
                              value={order.status || 'pending'}
                              className={`status-select-pill ${order.status || 'pending'}`}
                              onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                              disabled={actionLoading}
                            >
                              <option value="pending_verification">Pending Verification</option>
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>

                        {/* Expanded details */}
                        {isExpanded && (
                          <div className="order-card-expanded-details">
                            <div className="expanded-details-grid">
                              {/* Customer Contact */}
                              <div className="detail-column">
                                <h5>Delivery Details</h5>
                                <p><strong>Address:</strong> {order.customer_details?.street}</p>
                                <p><strong>City/Postal:</strong> {order.customer_details?.city}, {order.customer_details?.country} - {order.customer_details?.zip}</p>
                                <p><strong>Phone:</strong> {order.customer_details?.phone || 'N/A'}</p>
                                <p><strong>Email:</strong> {order.customer_details?.email || 'N/A'}</p>
                              </div>

                              {/* Payment info */}
                              <div className="detail-column">
                                <h5>Payment Summary</h5>
                                <p>
                                  <strong>Method:</strong>{' '}
                                  {order.payment_method === 'COD'
                                    ? 'Cash on Delivery (COD)'
                                    : order.payment_method === 'QR'
                                    ? 'UPI QR Code Payment'
                                    : 'Prepaid Online (UPI/Card)'}
                                </p>
                                {order.payment_method === 'ONLINE' && order.razorpay_details && (
                                  <>
                                    <p>
                                      <strong>Payment ID:</strong>{' '}
                                      <code style={{ background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px', fontStyle: 'normal' }}>
                                        {order.razorpay_details.payment_id}
                                      </code>
                                    </p>
                                    <p>
                                      <strong>Order ID:</strong>{' '}
                                      <code style={{ background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px', fontStyle: 'normal' }}>
                                        {order.razorpay_details.order_id}
                                      </code>
                                    </p>
                                  </>
                                )}
                                {order.payment_method === 'QR' && order.upi_details && (
                                  <>
                                    <p>
                                      <strong>UPI UTR / Trans ID:</strong>{' '}
                                      <code style={{ background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px', fontStyle: 'normal', color: '#a21caf', fontWeight: 'bold' }}>
                                        {order.upi_details.transaction_id}
                                      </code>
                                    </p>
                                  </>
                                )}
                                <p><strong>Total Paid/Collect:</strong> {formattedPrice(order.total_amount)}</p>
                              </div>
                            </div>

                            {/* Items Ordered Table */}
                            <div className="order-items-detail-table">
                              <h5>Items Ordered</h5>
                              <div className="items-table-rows">
                                {order.items?.map((item, index) => (
                                  <div key={index} className="order-expanded-item-row">
                                    <img
                                      src={item.images && item.images.length > 0 ? item.images[0] : 'https://placehold.co/40x50?text=Item'}
                                      alt={item.name}
                                      className="expanded-item-thumb"
                                    />
                                    <div className="expanded-item-info">
                                      <h6>{item.name}</h6>
                                      <span>Cat: {item.category}</span>
                                    </div>
                                    <div className="expanded-item-math">
                                      {item.quantity} x {formattedPrice(item.price)}
                                    </div>
                                    <div className="expanded-item-subtotal">
                                      {formattedPrice(item.quantity * item.price)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Edit Product Modal Overlay */}
      {editingProduct && (
        <div className="edit-modal-backdrop" onClick={() => { setEditingProduct(null); setEditImageFile(null); }}>
          <div className="edit-modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h4>Edit Product Details</h4>
              <button className="modal-close-btn" onClick={() => { setEditingProduct(null); setEditImageFile(null); }}>
                <X size={20} />
              </button>
            </div>
            <form className="edit-product-form" onSubmit={handleEditProductSubmit}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editingProduct.description}
                  onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                  required
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  value={editingProduct.category}
                  onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                  required
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Product Feature / Tag</label>
                <select
                  value={getEditProductTag()}
                  onChange={e => handleEditTagChange(e.target.value)}
                  required
                >
                  <option value="none">Standard Product (None)</option>
                  <option value="bestseller">Best Seller</option>
                  <option value="limited">Limited Edition</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.price}
                    onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.stock_quantity}
                    onChange={e => setEditingProduct({...editingProduct, stock_quantity: Number(e.target.value)})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Change Product Image (Optional)</label>
                <div className="image-upload-wrapper">
                  <label className="image-upload-trigger">
                    <FolderPlus size={16} />
                    <span>Choose Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden-file-input"
                      onChange={e => setEditImageFile(e.target.files[0])}
                    />
                  </label>
                  <span className="selected-file-name">
                    {editImageFile ? editImageFile.name : 'No file chosen'}
                  </span>
                </div>
                <p className="file-help-text">Select a new image file to replace the current photo. Leave blank to keep the current image.</p>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-modal-btn" onClick={() => { setEditingProduct(null); setEditImageFile(null); }}>
                  Cancel
                </button>
                <button type="submit" className="save-modal-btn" disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Overlay */}
      {deleteConfirmProduct && (
        <div className="delete-modal-backdrop" onClick={() => setDeleteConfirmProduct(null)}>
          <div className="delete-modal-content" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <Trash2 size={32} />
            </div>
            <h4>Confirm Deletion</h4>
            <p>Are you sure you want to delete the product <strong>{deleteConfirmProduct.name}</strong>? This action cannot be undone.</p>
            <div className="delete-modal-actions">
              <button type="button" className="cancel-delete-btn" onClick={() => setDeleteConfirmProduct(null)}>
                Cancel
              </button>
              <button 
                type="button" 
                className="confirm-delete-btn" 
                onClick={() => {
                  handleDeleteProduct(deleteConfirmProduct.id, deleteConfirmProduct.name);
                  setDeleteConfirmProduct(null);
                }}
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Success Confirmation Modal Overlay */}
      {publishedProductName && (
        <div className="success-modal-backdrop" onClick={() => setPublishedProductName('')}>
          <div className="success-modal-content" onClick={e => e.stopPropagation()}>
            <div className="success-modal-icon">
              <FolderPlus size={32} />
            </div>
            <h4>Published Successfully</h4>
            <p>Product <strong>"{publishedProductName}"</strong> published successfully!</p>
            <div className="success-modal-actions">
              <button 
                type="button" 
                className="confirm-success-btn" 
                onClick={() => setPublishedProductName('')}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
