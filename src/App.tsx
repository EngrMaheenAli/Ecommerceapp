import React, { useState, useEffect } from 'react';
import { 
  Star, ShoppingCart, Trash2, Shield, Plus, Minus, ArrowRight, 
  ArrowLeft, Search, Filter, Mail, Phone, MapPin, CheckCircle2, 
  ChevronRight, Lock, Eye, AlertCircle, RefreshCw, ShoppingBag, Send, Heart, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Type definitions
import { Product, Category, User, Order, Review, CartItem, OrderStatus } from './types';

// Component imports
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  // Navigation & Page State
  const [activePage, setActivePage] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Authenticated Session State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [isLoginTab, setIsLoginTab] = useState<boolean>(true);
  
  // Auth Form Inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Cart State (Persisted in localStorage)
  const [cart, setCart] = useState<CartItem[]>([]);

  // Wishlist State (Persisted in localStorage)
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Demo Admin Widget States
  const [showDemoWidget, setShowDemoWidget] = useState<boolean>(true);
  const [isDemoWidgetExpanded, setIsDemoWidgetExpanded] = useState<boolean>(false);

  // Catalog Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Shop Page Filters & Searching States
  const [shopCategory, setShopCategory] = useState<string>('all');
  const [shopSearch, setShopSearch] = useState<string>('');
  const [shopSort, setShopSort] = useState<string>('featured');
  const [shopPriceMax, setShopPriceMax] = useState<number>(200);

  // Product Detail States
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailReviews, setDetailReviews] = useState<Review[]>([]);
  const [detailQty, setDetailQty] = useState<number>(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  // Checkout shipping Address inputs
  const [shipFullName, setShipFullName] = useState('');
  const [shipAddress, setShipAddress] = useState('');
  const [shipCity, setShipCity] = useState('');
  const [shipPostalCode, setShipPostalCode] = useState('');
  const [shipCountry, setShipCountry] = useState('Pakistan');
  const [shipPhone, setShipPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  
  // Card Payment simulated details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState<boolean>(false);

  // Placed Order Confirmation State
  const [latestPlacedOrder, setLatestPlacedOrder] = useState<Order | null>(null);

  // Coupon / Promo Code States
  const [couponInput, setCouponInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<string>('');
  const [couponDiscountPercent, setCouponDiscountPercent] = useState<number>(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccessMsg, setCouponSuccessMsg] = useState<string | null>(null);

  // Profile Order History State
  const [profileOrders, setProfileOrders] = useState<Order[]>([]);
  const [profileOrdersLoading, setProfileOrdersLoading] = useState<boolean>(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Contact Page State
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSuccess, setContactSuccess] = useState(false);

  // Initial Load & Auth Restoration
  useEffect(() => {
    // Restore Session
    const savedToken = localStorage.getItem('redstore_token');
    const savedUser = localStorage.getItem('redstore_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
      // Refresh user details from server to verify token
      verifySession(savedToken);
    }

    // Restore Cart
    const savedCart = localStorage.getItem('redstore_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Cart load failed", e);
      }
    }

    // Restore Wishlist
    const savedWishlist = localStorage.getItem('redstore_wishlist');
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error("Wishlist load failed", e);
      }
    }

    // Fetch Catalog Data
    fetchCatalog();
  }, []);

  // Save Cart to LocalStorage on Change
  useEffect(() => {
    localStorage.setItem('redstore_cart', JSON.stringify(cart));
  }, [cart]);

  // Save Wishlist to LocalStorage on Change
  useEffect(() => {
    localStorage.setItem('redstore_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const verifySession = async (authTok: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${authTok}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        localStorage.setItem('redstore_user', JSON.stringify(data.user));
      } else {
        // Token invalid, clear session
        handleLogout();
      }
    } catch (e) {
      console.error("Session verification failed", e);
    }
  };

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);

      if (productsRes.ok && categoriesRes.ok) {
        const prodData = await productsRes.json();
        const catData = await categoriesRes.json();
        setProducts(prodData);
        setCategories(catData);
      }
    } catch (e) {
      console.error("Error loading product catalog", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }
    localStorage.removeItem('redstore_token');
    localStorage.removeItem('redstore_user');
    setToken(null);
    setCurrentUser(null);
    setActivePage('home');
  };

  const handleQuickLogin = async (role: 'Admin' | 'User') => {
    setAuthError(null);
    setAuthSuccess(null);
    const email = role === 'Admin' ? 'admin@redstore.com' : 'user@redstore.com';
    const password = role === 'Admin' ? 'admin123' : 'user123';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Login failed.');
        return;
      }

      setToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem('redstore_token', data.token);
      localStorage.setItem('redstore_user', JSON.stringify(data.user));
      setAuthSuccess(`Logged in as ${role === 'Admin' ? 'Administrator' : 'Customer'} successfully!`);

      // Fill in inputs just in case they visit the tab later
      setLoginEmail(email);
      setLoginPassword(password);

      setTimeout(() => {
        if (data.user.role === 'Admin') {
          setActivePage('admin');
        } else {
          setActivePage('shop');
        }
        setAuthSuccess(null);
      }, 800);
    } catch (err) {
      setAuthError('Connection failed. Please try again.');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!loginEmail || !loginPassword) {
      setAuthError('Please fill in all details.');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Login failed.');
        return;
      }

      setToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem('redstore_token', data.token);
      localStorage.setItem('redstore_user', JSON.stringify(data.user));
      setAuthSuccess('Logged in successfully!');

      // Reset form
      setLoginEmail('');
      setLoginPassword('');

      // Redirect
      setTimeout(() => {
        if (data.user.role === 'Admin') {
          setActivePage('admin');
        } else {
          setActivePage('shop');
        }
        setAuthSuccess(null);
      }, 800);

    } catch (err) {
      setAuthError('Connection failed. Please try again.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!regFullName || !regEmail || !regPassword || !regConfirmPassword) {
      setAuthError('Please fill in all registration fields.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: regEmail, password: regPassword, fullName: regFullName })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Registration failed.');
        return;
      }

      setToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem('redstore_token', data.token);
      localStorage.setItem('redstore_user', JSON.stringify(data.user));
      setAuthSuccess('Account registered and logged in successfully!');

      // Reset fields
      setRegFullName('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');

      setTimeout(() => {
        setActivePage('shop');
        setAuthSuccess(null);
      }, 1000);

    } catch (err) {
      setAuthError('Network error during registration.');
    }
  };

  // Cart Handlers
  const handleAddToCart = (product: Product, quantity: number, size?: string, color?: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Avoid triggering card navigation
    if (product.stock <= 0) return;

    // Default values if not specified
    const finalSize = size || (product.categoryId === 'cat-1' ? 'M' : product.categoryId === 'cat-2' ? '9' : '');
    const finalColor = color || (product.categoryId === 'cat-1' ? 'Red' : product.categoryId === 'cat-2' ? 'Crimson' : '');

    setCart(prevCart => {
      const existing = prevCart.find(item => 
        item.product.id === product.id && 
        (item.selectedSize || '') === finalSize && 
        (item.selectedColor || '') === finalColor
      );
      if (existing) {
        // Bound by product stock limit
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prevCart.map(item => 
          (item.product.id === product.id && (item.selectedSize || '') === finalSize && (item.selectedColor || '') === finalColor)
            ? { ...item, quantity: newQty } 
            : item
        );
      } else {
        return [...prevCart, { 
          product, 
          quantity: Math.min(quantity, product.stock),
          selectedSize: finalSize,
          selectedColor: finalColor
        }];
      }
    });

    // Notify with dynamic feedback
    if (e) {
      const target = e.currentTarget;
      const originalHTML = target.innerHTML;
      target.innerHTML = `<span class="text-xs font-bold text-green-600">Added!</span>`;
      target.classList.add('bg-green-100');
      setTimeout(() => {
        target.innerHTML = originalHTML;
        target.classList.remove('bg-green-100');
      }, 1200);
    }
  };

  const handleUpdateCartQuantity = (productId: string, delta: number, size?: string, color?: string) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (
          item.product.id === productId &&
          (item.selectedSize || '') === (size || '') &&
          (item.selectedColor || '') === (color || '')
        ) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          if (newQty > item.product.stock) return item; // Bound stock
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (productId: string, size?: string, color?: string) => {
    setCart(prevCart => prevCart.filter(item => 
      !(
        item.product.id === productId &&
        (item.selectedSize || '') === (size || '') &&
        (item.selectedColor || '') === (color || '')
      )
    ));
  };

  // Product Details Loading
  const handleSelectProduct = async (id: string) => {
    setSelectedProductId(id);
    setActivePage('detail');
    setDetailQty(1);
    setReviewSuccess(false);
    setReviewError(null);
    setReviewComment('');

    try {
      const [prodRes, reviewsRes] = await Promise.all([
        fetch(`/api/products/${id}`),
        fetch(`/api/products/${id}/reviews`)
      ]);

      if (prodRes.ok && reviewsRes.ok) {
        const prod = await prodRes.json();
        const revs = await reviewsRes.json();
        setDetailProduct(prod);
        setDetailReviews(revs);
        // Default variant states
        setSelectedSize(prod.categoryId === 'cat-1' ? 'M' : prod.categoryId === 'cat-2' ? '9' : '');
        setSelectedColor(prod.categoryId === 'cat-1' ? 'Red' : prod.categoryId === 'cat-2' ? 'Crimson' : prod.categoryId === 'cat-3' ? 'Classic Black' : prod.categoryId === 'cat-4' ? 'Carbon Black' : 'Charcoal');
      }
    } catch (e) {
      console.error("Failed to load details for product ID: " + id, e);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    if (!currentUser || !token) {
      setReviewError('You must be logged in to leave a review.');
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError('Please enter a review comment.');
      return;
    }

    try {
      const res = await fetch(`/api/products/${selectedProductId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment })
      });

      if (!res.ok) {
        const data = await res.json();
        setReviewError(data.message || 'Error saving review.');
        return;
      }

      const savedReview = await res.json();
      setDetailReviews(prev => [savedReview, ...prev]);
      setReviewSuccess(true);
      setReviewComment('');

      // Refresh product details to get new rating / count
      if (selectedProductId) {
        const pRes = await fetch(`/api/products/${selectedProductId}`);
        if (pRes.ok) {
          const p = await pRes.json();
          setDetailProduct(p);
          // Also refresh general catalog
          fetchCatalog();
        }
      }
    } catch (err) {
      setReviewError('Error connecting to write review.');
    }
  };

  // Profile Orders fetch
  const handleFetchProfileOrders = async () => {
    if (!token) return;
    try {
      setProfileOrdersLoading(true);
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Sort orders from newest to oldest
        data.sort((a: Order, b: Order) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
        setProfileOrders(data);
      }
    } catch (e) {
      console.error("Failed to fetch profile orders", e);
    } finally {
      setProfileOrdersLoading(false);
    }
  };

  // Toggle wishlist item
  const handleToggleWishlist = (productId: string, e?: any) => {
    if (e) {
      e.stopPropagation(); // Avoid triggering details card navigation
    }
    setWishlist(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  // Navigations Orchestrator
  const handleNavigate = (page: string) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Specific triggers
    if (page === 'profile') {
      handleFetchProfileOrders();
    }
    if (page === 'checkout') {
      setCheckoutError(null);
      // Auto-fill shipping details from user if needed
      if (currentUser && !shipFullName) {
        setShipFullName(currentUser.fullName);
      }
    }
  };

  // Checkout Placement Handler
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!currentUser || !token) {
      setCheckoutError('You must be logged in to complete checkout.');
      return;
    }

    if (!shipFullName || !shipAddress || !shipCity || !shipPostalCode || !shipPhone) {
      setCheckoutError('Please provide all shipping addresses fields.');
      return;
    }

    if (paymentMethod === 'Credit Card' && (!cardNumber || !cardExpiry || !cardCvv)) {
      setCheckoutError('Please fill in card billing details.');
      return;
    }

    try {
      setCheckoutLoading(true);
      // Wait for simulated bank gateway authentication and SSL handshake
      await new Promise(resolve => setTimeout(resolve, 1500));

      const itemsPayload = cart.map(item => {
        let variantStr = '';
        if (item.selectedSize) variantStr += `Size: ${item.selectedSize}`;
        if (item.selectedColor) variantStr += (variantStr ? ', ' : '') + `Color: ${item.selectedColor}`;
        
        return {
          productId: item.product.id,
          productName: variantStr ? `${item.product.name} (${variantStr})` : item.product.name,
          quantity: item.quantity,
          unitPrice: item.product.price
        };
      });

      const totals = calculateCartTotals();

      const orderBody = {
        items: itemsPayload,
        totalAmount: totals.grandTotal,
        paymentMethod: paymentMethod,
        shippingAddress: {
          fullName: shipFullName,
          addressLine: shipAddress,
          city: shipCity,
          postalCode: shipPostalCode,
          country: shipCountry,
          phone: shipPhone
        }
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderBody)
      });

      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.message || 'Order placement failed.');
        return;
      }

      // Success
      setLatestPlacedOrder(data);
      setCart([]); // Clear cart
      handleRemoveCoupon(); // Clear coupon codes
      fetchCatalog(); // Refresh catalog stock counts
      setActivePage('confirmation');

    } catch (err) {
      setCheckoutError('Unable to process transaction. Server error.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Coupon Processing Handler
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccessMsg(null);

    const cleanInput = couponInput.trim().toUpperCase();
    if (!cleanInput) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    if (cleanInput === 'WELCOME10') {
      setActiveCoupon('WELCOME10');
      setCouponDiscountPercent(10);
      setCouponSuccessMsg('WELCOME10 applied successfully! Enjoy 10% off.');
    } else if (cleanInput === 'PKDEAL20') {
      setActiveCoupon('PKDEAL20');
      setCouponDiscountPercent(20);
      setCouponSuccessMsg('PKDEAL20 applied! 20% discount subtracted.');
    } else if (cleanInput === 'EID50') {
      setActiveCoupon('EID50');
      setCouponDiscountPercent(50);
      setCouponSuccessMsg('Eid Mubarak! EID50 applied for a flat 50% discount.');
    } else {
      setCouponError('Invalid coupon code. Try WELCOME10, PKDEAL20, or EID50.');
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon('');
    setCouponDiscountPercent(0);
    setCouponInput('');
    setCouponSuccessMsg(null);
    setCouponError(null);
  };

  // Calculations
  const calculateCartTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const discountAmount = subtotal * (couponDiscountPercent / 100);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const tax = discountedSubtotal * 0.08; // 8% Sales Tax
    const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5; // Free over $50
    const grandTotal = discountedSubtotal + tax + shipping;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      discountPercent: couponDiscountPercent,
      tax: parseFloat(tax.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      grandTotal: parseFloat(grandTotal.toFixed(2))
    };
  };

  // Filter Catalog Products
  const filteredProducts = products.filter(p => {
    const matchesCategory = shopCategory === 'all' || p.categoryId === shopCategory;
    const matchesSearch = p.name.toLowerCase().includes(shopSearch.toLowerCase()) || 
                          p.description.toLowerCase().includes(shopSearch.toLowerCase());
    const matchesPrice = p.price <= shopPriceMax;
    return matchesCategory && matchesSearch && matchesPrice;
  });

  // Apply sorting
  const sortedAndFilteredProducts = [...filteredProducts].sort((a, b) => {
    if (shopSort === 'price-low') return a.price - b.price;
    if (shopSort === 'price-high') return b.price - a.price;
    if (shopSort === 'rating') return b.rating - a.rating;
    return 0; // Default Featured
  });

  const featuredProductsList = products.filter(p => p.isFeatured).slice(0, 4);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50" id="app-root-frame">
      {/* Dynamic Header Navbar Component */}
      <Navbar 
        currentUser={currentUser} 
        cart={cart} 
        wishlistCount={wishlist.length}
        activePage={activePage} 
        onNavigate={handleNavigate} 
        onLogout={handleLogout}
      />

      {/* Main Core Router View Panel */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {/* 1. HOME LANDING PAGE */}
          {activePage === 'home' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16 pb-20"
              id="view-home"
            >
              {/* Dynamic Hero Carousel/Slider Banner */}
              <section className="bg-gradient-to-br from-red-600 to-red-800 text-white relative overflow-hidden py-24 sm:py-32" id="home-hero">
                <div className="absolute inset-0 opacity-10">
                  <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6 max-w-xl text-left">
                    <span className="bg-white/10 border border-white/20 text-white font-extrabold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full inline-block">
                      Red Store Exclusive Season
                    </span>
                    <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-white">
                      Give Your Workout <br />A New Style!
                    </h1>
                    <p className="text-red-100 text-base sm:text-lg leading-relaxed">
                      Success isn’t always about greatness. It’s about consistency. Consistent hard work gains success. Greatness will come. Explore our elite activewear.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-3">
                      <button 
                        onClick={() => handleNavigate('shop')}
                        className="bg-white hover:bg-gray-100 text-red-700 font-extrabold text-base px-8 py-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center space-x-2 focus:outline-none"
                      >
                        <span>Explore Shop Now</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleNavigate('contact')}
                        className="bg-red-700/50 hover:bg-red-700 border border-red-500/30 text-white font-bold text-base px-6 py-4 rounded-xl transition cursor-pointer focus:outline-none"
                      >
                        Contact Sales
                      </button>
                    </div>
                  </div>

                  <div className="relative flex justify-center">
                    <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-red-500/20 absolute blur-3xl animate-pulse"></div>
                    <img 
                      src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800" 
                      alt="Hero Sneaker"
                      className="w-4/5 sm:w-full max-w-md object-contain relative drop-shadow-2xl transform rotate-[-15deg] hover:rotate-0 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </section>

              {/* Browse Categories Slider */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <span className="text-xs font-extrabold text-red-600 uppercase tracking-widest block mb-1">Catalog Quick Links</span>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Shop By Category</h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {categories.map((cat, index) => {
                    // Match icons or images for categories
                    const categoryImages: Record<string, string> = {
                      'cat-1': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300', // apparel
                      'cat-2': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300', // footwear
                      'cat-3': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300', // electronics
                      'cat-4': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300', // watches
                      'cat-5': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300', // accessories
                    };

                    return (
                      <div
                        key={cat.id}
                        onClick={() => { setShopCategory(cat.id); handleNavigate('shop'); }}
                        className="group relative h-48 bg-gray-900 rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-lg transition-all"
                      >
                        <img 
                          src={categoryImages[cat.id] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'} 
                          alt={cat.name} 
                          className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 flex flex-col justify-end">
                          <h4 className="text-white font-black text-lg tracking-tight">{cat.name}</h4>
                          <p className="text-gray-300 text-[10px] truncate">{cat.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Featured Products */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-10 gap-4">
                  <div>
                    <span className="text-xs font-extrabold text-red-600 uppercase tracking-widest block mb-1">Red Store Exclusives</span>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Our Featured Products</h2>
                  </div>
                  <button
                    onClick={() => { setShopCategory('all'); handleNavigate('shop'); }}
                    className="text-red-600 font-bold text-sm tracking-wide flex items-center space-x-1 hover:text-red-700 cursor-pointer focus:outline-none"
                  >
                    <span>Browse Full Inventory</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-10 text-gray-500 font-semibold">Loading featured products...</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredProductsList.map((prod) => (
                      <ProductCard 
                        key={prod.id} 
                        product={prod} 
                        onSelect={handleSelectProduct} 
                        onAddToCart={handleAddToCart}
                        isWishlisted={wishlist.includes(prod.id)}
                        onToggleWishlist={handleToggleWishlist}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Promo Banner Spot */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-red-50 rounded-3xl border border-red-100 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 sm:p-12">
                  <div className="space-y-5 text-left order-2 md:order-1">
                    <span className="bg-red-100 text-red-700 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">Limited Promo Spot</span>
                    <h3 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight leading-tight">Red Retro Baseball Cap</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Give your street style a classic retro vibe with our dynamic crimson 6-panel Baseball Cap. Available at a flat 30% discount this week. Stock is extremely limited!
                    </p>
                    <div className="flex items-center space-x-6 pt-2">
                      <div>
                        <span className="text-gray-400 text-xs font-semibold block uppercase">Only</span>
                        <span className="text-2xl font-black text-red-600">$19.99</span>
                      </div>
                      <button
                        onClick={() => handleSelectProduct('prod-7')}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer focus:outline-none"
                      >
                        Claim Offer Now
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-center order-1 md:order-2">
                    <img 
                      src="https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500" 
                      alt="Promo Product" 
                      className="w-3/4 max-w-xs object-cover rounded-2xl shadow-lg border-2 border-white"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* 2. SHOP / PRODUCT LISTING PAGE */}
          {activePage === 'shop' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-shop"
            >
              <div className="pb-6 mb-8 border-b border-gray-100">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Our Products</h1>
                <p className="text-gray-500 text-sm mt-1">Browse and filter our catalog of professional activewear and accessories.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Search & Sidebar Filters Panel */}
                <div className="space-y-6 lg:sticky lg:top-24 h-fit">
                  {/* Search bar */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Search Catalog</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
                      <input 
                        type="text"
                        placeholder="Search for hoodies, shoes..."
                        value={shopSearch}
                        onChange={(e) => setShopSearch(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Categories Filter sidebar */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Category Selector</h3>
                    <div className="space-y-1">
                      <button
                        onClick={() => setShopCategory('all')}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-between cursor-pointer focus:outline-none ${
                          shopCategory === 'all' 
                            ? 'bg-red-50 text-red-600' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <span>All Categories</span>
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold">{products.length}</span>
                      </button>

                      {categories.map((cat) => {
                        const count = products.filter(p => p.categoryId === cat.id).length;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => setShopCategory(cat.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-between cursor-pointer focus:outline-none ${
                              shopCategory === cat.id 
                                ? 'bg-red-50 text-red-600' 
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            <span>{cat.name}</span>
                            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price Filter range */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Filter By Price</h3>
                      <span className="text-sm font-extrabold text-red-600">${shopPriceMax} Max</span>
                    </div>
                    <input 
                      type="range"
                      min="10"
                      max="200"
                      step="5"
                      value={shopPriceMax}
                      onChange={(e) => setShopPriceMax(parseInt(e.target.value))}
                      className="w-full accent-red-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-xs text-gray-400 font-bold">
                      <span>$10</span>
                      <span>$200</span>
                    </div>
                  </div>
                </div>

                {/* Listing Results */}
                <div className="lg:col-span-3 space-y-6">
                  {/* Grid topbar controls */}
                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <p className="text-gray-500 text-sm font-medium">
                      Showing <span className="text-gray-950 font-bold">{sortedAndFilteredProducts.length}</span> of <span className="font-bold">{products.length}</span> products
                    </p>

                    <div className="flex items-center space-x-3 self-end sm:self-center">
                      <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Sort By</span>
                      <select
                        value={shopSort}
                        onChange={(e) => setShopSort(e.target.value)}
                        className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-gray-600 font-semibold focus:outline-none focus:border-red-500 cursor-pointer"
                      >
                        <option value="featured">Featured / Default</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                      </select>
                    </div>
                  </div>

                  {/* Product Grid */}
                  {sortedAndFilteredProducts.length === 0 ? (
                    <div className="bg-white p-16 rounded-3xl border border-gray-100 text-center space-y-3">
                      <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
                      <h3 className="text-lg font-bold text-gray-900">No products found</h3>
                      <p className="text-gray-500 text-sm max-w-sm mx-auto">Try adjusting your filters, resetting price range, or searching for alternative terms.</p>
                      <button
                        onClick={() => { setShopCategory('all'); setShopSearch(''); setShopPriceMax(200); }}
                        className="bg-red-600 text-white font-bold text-xs px-5 py-2.5 rounded-lg cursor-pointer hover:bg-red-700"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {sortedAndFilteredProducts.map((prod) => (
                        <ProductCard 
                          key={prod.id} 
                          product={prod} 
                          onSelect={handleSelectProduct} 
                          onAddToCart={handleAddToCart}
                          isWishlisted={wishlist.includes(prod.id)}
                          onToggleWishlist={handleToggleWishlist}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. PRODUCT DETAIL PAGE */}
          {activePage === 'detail' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-in fade-in duration-200"
              id="view-detail"
            >
              {/* Back navigation */}
              <button
                onClick={() => handleNavigate('shop')}
                className="flex items-center space-x-1.5 text-gray-500 hover:text-red-600 transition font-semibold text-sm cursor-pointer focus:outline-none"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Shop Catalogue</span>
              </button>

              {detailProduct ? (
                <>
                  {/* Master Detail Frame */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-16">
                    {/* Left Frame: Image display */}
                    <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 relative max-h-[500px]">
                      <img 
                        src={detailProduct.imageUrl} 
                        alt={detailProduct.name} 
                        className="w-full h-full object-cover object-center"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Right Frame: Product Details & Cart Adding */}
                    <div className="space-y-6 text-left flex flex-col justify-between">
                      <div>
                        {/* Rating stars overview */}
                        <div className="flex items-center space-x-2 mb-3">
                          <div className="flex text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i < Math.round(detailProduct.rating) ? 'fill-current text-amber-400' : 'text-gray-200'}`}
                              />
                            ))}
                          </div>
                          <span className="text-gray-900 font-extrabold text-sm">{detailProduct.rating} Stars</span>
                          <span className="text-gray-400 text-xs font-semibold">• ({detailProduct.reviewCount} customer reviews)</span>
                        </div>

                        {/* Product Title */}
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">{detailProduct.name}</h1>
                        
                        {/* Price Tag */}
                        <div className="text-3xl font-black text-red-600 mt-4">${detailProduct.price.toFixed(2)}</div>

                        {/* Description */}
                        <p className="text-gray-600 text-sm mt-5 leading-relaxed font-normal">{detailProduct.description}</p>

                        {/* Interactive Size & Color Selection */}
                        {(detailProduct.categoryId === 'cat-1' || detailProduct.categoryId === 'cat-2') && (
                          <div className="mt-6 space-y-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            {/* Size selection */}
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                  {detailProduct.categoryId === 'cat-1' ? 'Select Apparel Size' : 'Select Footwear Size (US)'}
                                </span>
                                {selectedSize && (
                                  <span className="text-xs font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                                    Selected: {selectedSize}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {(detailProduct.categoryId === 'cat-1' ? ['S', 'M', 'L', 'XL'] : ['8', '9', '10', '11']).map(size => (
                                  <button
                                    key={size}
                                    type="button"
                                    onClick={() => setSelectedSize(size)}
                                    className={`h-10 w-12 text-xs font-black rounded-xl transition-all duration-150 focus:outline-none cursor-pointer ${
                                      selectedSize === size
                                        ? 'bg-red-600 text-white shadow-xs scale-105'
                                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-100'
                                    }`}
                                  >
                                    {size}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Color Selection */}
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Choose Color Accent</span>
                                {selectedColor && (
                                  <span className="text-xs font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                                    {selectedColor}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {(detailProduct.categoryId === 'cat-1'
                                  ? ['Red', 'Black', 'Off-White']
                                  : ['Crimson', 'Midnight Blue', 'Carbon Grey']
                                ).map(color => (
                                  <button
                                    key={color}
                                    type="button"
                                    onClick={() => setSelectedColor(color)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all duration-150 focus:outline-none border cursor-pointer ${
                                      selectedColor === color
                                        ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border-gray-100'
                                    }`}
                                  >
                                    <span className="flex items-center space-x-1.5">
                                      <span
                                        className="w-2.5 h-2.5 rounded-full inline-block border border-black/10"
                                        style={{
                                          backgroundColor: 
                                            color === 'Red' || color === 'Crimson' ? '#dc2626' : 
                                            color === 'Black' ? '#111827' : 
                                            color === 'Off-White' ? '#f4f4f5' : 
                                            color === 'Midnight Blue' ? '#1e3a8a' : 
                                            color === 'Carbon Grey' ? '#4b5563' : '#6b7280'
                                        }}
                                      />
                                      <span>{color}</span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* For Accessories/Electronics which don't have sizes, show Color only */}
                        {detailProduct.categoryId !== 'cat-1' && detailProduct.categoryId !== 'cat-2' && (
                          <div className="mt-6 space-y-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Choose Color / Finish</span>
                                <span className="text-xs font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                                  {selectedColor || 'Classic'}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {['Premium Black', 'Titanium Silver', 'Crimson Red'].map(color => (
                                  <button
                                    key={color}
                                    type="button"
                                    onClick={() => setSelectedColor(color)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all duration-150 focus:outline-none border cursor-pointer ${
                                      selectedColor === color
                                        ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border-gray-100'
                                    }`}
                                  >
                                    <span className="flex items-center space-x-1.5">
                                      <span
                                        className="w-2.5 h-2.5 rounded-full inline-block border border-black/10"
                                        style={{
                                          backgroundColor: 
                                            color === 'Crimson Red' ? '#dc2626' : 
                                            color === 'Premium Black' ? '#111827' : 
                                            color === 'Titanium Silver' ? '#cbd5e1' : '#6b7280'
                                        }}
                                      />
                                      <span>{color}</span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Stock indicator and Add to Cart Section */}
                      <div className="pt-6 border-t border-gray-50 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Availability Status</span>
                          {detailProduct.stock > 0 ? (
                            <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                              In Stock ({detailProduct.stock} left)
                            </span>
                          ) : (
                            <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                              Sold Out / Out of Stock
                            </span>
                          )}
                        </div>

                        {detailProduct.stock > 0 && (
                          <div className="flex flex-col sm:flex-row gap-4 items-center pt-2">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-gray-200 bg-gray-50 rounded-xl p-1 shrink-0 w-fit">
                              <button
                                onClick={() => setDetailQty(q => Math.max(1, q - 1))}
                                className="p-2 hover:bg-white hover:text-red-600 rounded-lg text-gray-500 cursor-pointer transition focus:outline-none"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-5 font-black text-sm text-gray-900">{detailQty}</span>
                              <button
                                onClick={() => setDetailQty(q => Math.min(detailProduct.stock, q + 1))}
                                className="p-2 hover:bg-white hover:text-red-600 rounded-lg text-gray-500 cursor-pointer transition focus:outline-none"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            <button
                              onClick={() => {
                                handleAddToCart(detailProduct, detailQty, selectedSize, selectedColor);
                                // Show floating notification
                              }}
                              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-base px-8 py-3.5 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-center space-x-2 focus:outline-none animate-in fade-in zoom-in-95 duration-150"
                            >
                              <ShoppingCart className="w-5 h-5" />
                              <span>Add to Shopping Cart</span>
                            </button>

                            <button
                              onClick={(e) => handleToggleWishlist(detailProduct.id, e)}
                              className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-center focus:outline-none shrink-0 ${
                                wishlist.includes(detailProduct.id)
                                  ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100 shadow-sm'
                                  : 'bg-white border-gray-200 text-gray-500 hover:text-red-600 hover:bg-gray-50 hover:border-red-200'
                              }`}
                              title={wishlist.includes(detailProduct.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                            >
                              <Heart className={`w-6 h-6 ${wishlist.includes(detailProduct.id) ? 'fill-red-600 text-red-600 animate-pulse' : ''}`} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Customer Reviews & Feedback Submission */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Review Form column */}
                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs h-fit text-left">
                      <h3 className="text-xl font-extrabold text-gray-900 tracking-tight mb-2">Write a Review</h3>
                      <p className="text-xs text-gray-400 font-medium mb-6">Have you bought this item? Share your opinion with other buyers!</p>

                      {currentUser ? (
                        <form onSubmit={handleReviewSubmit} className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Rating Choice</label>
                            <div className="flex space-x-1.5 text-amber-400">
                              {[1, 2, 3, 4, 5].map((stars) => (
                                <button
                                  type="button"
                                  key={stars}
                                  onClick={() => setReviewRating(stars)}
                                  className="focus:outline-none cursor-pointer hover:scale-110 transition"
                                >
                                  <Star className={`w-6 h-6 ${stars <= reviewRating ? 'fill-current' : 'text-gray-200'}`} />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Review Comments</label>
                            <textarea 
                              rows={4}
                              placeholder="Describe your user experience. What was the quality, fit, or feel like?"
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 resize-none"
                            />
                          </div>

                          {reviewError && (
                            <p className="text-xs text-red-600 font-medium bg-red-50 px-3 py-2 rounded-lg">{reviewError}</p>
                          )}
                          {reviewSuccess && (
                            <p className="text-xs text-green-700 font-bold bg-green-50 px-3 py-2 rounded-lg">Thank you! Your product review has been saved.</p>
                          )}

                          <button
                            type="submit"
                            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-3 rounded-xl transition shadow-xs hover:shadow-md cursor-pointer focus:outline-none"
                          >
                            Submit Review
                          </button>
                        </form>
                      ) : (
                        <div className="space-y-4 py-4 text-center border border-dashed border-gray-200 rounded-2xl">
                          <Lock className="w-8 h-8 text-gray-300 mx-auto" />
                          <p className="text-sm text-gray-500 max-w-xs mx-auto">Please login to write an authentic review on this product.</p>
                          <button
                            onClick={() => handleNavigate('login')}
                            className="bg-gray-950 text-white font-bold text-xs px-5 py-2 rounded-lg"
                          >
                            Go to Login
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Customer Review Lists Column */}
                    <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs text-left">
                      <h3 className="text-xl font-extrabold text-gray-900 tracking-tight mb-6">
                        Customer Opinions ({detailReviews.length})
                      </h3>

                      <div className="space-y-6 divide-y divide-gray-50">
                        {detailReviews.length === 0 ? (
                          <div className="text-center py-10 text-gray-400 text-sm">No reviews have been written for this product yet.</div>
                        ) : (
                          detailReviews.map((rev) => (
                            <div key={rev.id} className="pt-5 first:pt-0">
                              <div className="flex justify-between items-start gap-4">
                                <div className="space-y-1">
                                  <div className="text-sm font-bold text-gray-900">{rev.userFullName}</div>
                                  <div className="flex text-amber-400">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-gray-200'}`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <span className="text-[10px] text-gray-400 font-semibold">
                                  {new Date(rev.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-gray-600 text-sm mt-3 leading-relaxed">{rev.comment}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-gray-500 font-semibold">Loading product information...</div>
              )}
            </motion.div>
          )}

          {/* 4. CART PAGE */}
          {activePage === 'cart' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-cart"
            >
              <div className="pb-6 mb-8 border-b border-gray-100">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Shopping Cart</h1>
                <p className="text-gray-500 text-sm mt-1">Check and adjust items before placing your order files.</p>
              </div>

              {cart.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center space-y-4 max-w-lg mx-auto shadow-xs">
                  <div className="bg-red-50 p-4 rounded-full w-16 h-16 flex items-center justify-center text-red-600 mx-auto">
                    <ShoppingCart className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Your cart is empty</h3>
                  <p className="text-gray-500 text-sm">Looks like you haven't added anything to your cart yet. Head over to our catalog to see what fits your style.</p>
                  <button
                    onClick={() => handleNavigate('shop')}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition cursor-pointer"
                  >
                    Go Shopping
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Cart items list */}
                  <div className="lg:col-span-2 space-y-4">
                    {cart.map((item) => (
                      <div 
                        key={`${item.product.id}-${item.selectedSize || ''}-${item.selectedColor || ''}`}
                        className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs"
                      >
                        <div className="flex items-center space-x-4 w-full sm:w-auto text-left">
                          <img 
                            src={item.product.imageUrl} 
                            alt={item.product.name} 
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-gray-100 shrink-0 cursor-pointer"
                            onClick={() => handleSelectProduct(item.product.id)}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 
                              onClick={() => handleSelectProduct(item.product.id)}
                              className="text-sm sm:text-base font-bold text-gray-900 hover:text-red-600 transition cursor-pointer line-clamp-1"
                            >
                              {item.product.name}
                            </h4>
                            <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wider font-semibold">Unit Price: ${item.product.price.toFixed(2)}</p>
                            
                            {(item.selectedSize || item.selectedColor) && (
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {item.selectedSize && (
                                  <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
                                    Size: {item.selectedSize}
                                  </span>
                                )}
                                {item.selectedColor && (
                                  <span className="bg-gray-100 text-gray-700 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
                                    Color: {item.selectedColor}
                                  </span>
                                )}
                              </div>
                            )}

                            <p className="text-xs text-red-600 font-bold mt-1">Total: ${(item.product.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>

                        {/* Quantity Adjusters & Delete */}
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                          <div className="flex items-center border border-gray-100 bg-gray-50 rounded-xl p-1 shrink-0">
                            <button
                              onClick={() => handleUpdateCartQuantity(item.product.id, -1, item.selectedSize, item.selectedColor)}
                              className="p-1.5 hover:bg-white rounded-lg text-gray-500 cursor-pointer transition focus:outline-none"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-4 font-black text-sm text-gray-900">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateCartQuantity(item.product.id, 1, item.selectedSize, item.selectedColor)}
                              className="p-1.5 hover:bg-white rounded-lg text-gray-500 cursor-pointer transition focus:outline-none"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemoveFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer focus:outline-none"
                            title="Remove item"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary checkout box */}
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs h-fit space-y-6 text-left">
                    <h3 className="text-lg font-extrabold text-gray-900 tracking-tight pb-4 border-b border-gray-50">Order Summary</h3>

                    <div className="space-y-3.5 text-sm">
                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Items Subtotal</span>
                        <span className="text-gray-950 font-bold">${calculateCartTotals().subtotal.toFixed(2)}</span>
                      </div>

                      {couponDiscountPercent > 0 && (
                        <div className="flex justify-between font-bold text-green-600 bg-green-50/70 px-3 py-2 rounded-xl border border-green-100">
                          <span>Discount Coupon ({couponDiscountPercent}%)</span>
                          <span>- ${calculateCartTotals().discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Sales Tax (8%)</span>
                        <span className="text-gray-950 font-bold">${calculateCartTotals().tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Shipping Courier</span>
                        {calculateCartTotals().shipping === 0 ? (
                          <span className="text-green-600 font-extrabold uppercase text-[11px] tracking-wider bg-green-100 px-2.5 py-0.5 rounded-full">Free</span>
                        ) : (
                          <span className="text-gray-950 font-bold">${calculateCartTotals().shipping.toFixed(2)}</span>
                        )}
                      </div>

                      {calculateCartTotals().shipping > 0 && (
                        <p className="text-[10px] text-gray-400 font-semibold italic bg-amber-50 border border-amber-100 p-2 rounded-lg">
                          Add ${(50 - calculateCartTotals().subtotal).toFixed(2)} more for FREE SHIPPING!
                        </p>
                      )}

                      {/* Promo Code Coupon Form */}
                      <div className="border-t border-gray-100 pt-4 text-left">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Have a Promo/Coupon?</span>
                        {activeCoupon ? (
                          <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center justify-between">
                            <div className="min-w-0">
                              <span className="text-xs font-black text-green-700 uppercase tracking-wider block">{activeCoupon} Active</span>
                              <span className="text-[10px] text-green-600 font-semibold">{couponDiscountPercent}% discount applied</span>
                            </div>
                            <button
                              onClick={handleRemoveCoupon}
                              type="button"
                              className="text-xs font-black text-red-600 hover:text-red-700 bg-white border border-red-100 rounded-lg px-2.5 py-1.5 focus:outline-none transition cursor-pointer shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleApplyCoupon} className="flex gap-2">
                            <input
                              type="text"
                              placeholder="WELCOME10, PKDEAL20, EID50"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500 uppercase font-bold tracking-wider"
                            />
                            <button
                              type="submit"
                              className="bg-gray-900 hover:bg-black text-white font-black text-xs px-4 py-2 rounded-xl transition cursor-pointer focus:outline-none shrink-0"
                            >
                              Apply
                            </button>
                          </form>
                        )}
                        {couponError && <p className="text-[11px] text-red-600 font-semibold mt-1.5">{couponError}</p>}
                        {couponSuccessMsg && <p className="text-[11px] text-green-600 font-semibold mt-1.5">{couponSuccessMsg}</p>}
                      </div>

                      <div className="border-t border-gray-100 pt-4 flex justify-between">
                        <span className="text-base font-black text-gray-900">Grand Total</span>
                        <span className="text-2xl font-black text-red-600">${calculateCartTotals().grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="pt-4 space-y-2.5">
                      <button
                        onClick={() => {
                          if (!currentUser) {
                            alert('Please login or register to complete your order.');
                            handleNavigate('login');
                          } else {
                            handleNavigate('checkout');
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-base py-4 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-center space-x-2 focus:outline-none"
                      >
                        <span>Proceed to Secure Checkout</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleNavigate('shop')}
                        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs py-3 rounded-xl transition cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                    </div>

                    <div className="pt-2 flex items-center justify-center space-x-2 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                      <Shield className="w-4 h-4 text-green-500 shrink-0" />
                      <span>SSL Encrypted Checkout Guaranteed</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* 5. CHECKOUT PAGE */}
          {activePage === 'checkout' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-checkout"
            >
              <div className="pb-6 mb-8 border-b border-gray-100">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Checkout</h1>
                <p className="text-gray-500 text-sm mt-1">Provide your shipping coordinates and payment details to place your order.</p>
              </div>

              <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Inputs Columns */}
                <div className="lg:col-span-2 space-y-6 text-left">
                  {/* Shipping Address Container */}
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-4">
                    <h3 className="text-lg font-extrabold text-gray-900 mb-2">1. Shipping Address</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Recipient Full Name *</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Mahi"
                          value={shipFullName}
                          onChange={(e) => setShipFullName(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Telephone Number *</label>
                        <input 
                          type="tel"
                          required
                          placeholder="e.g. +1 (555) 019-2834"
                          value={shipPhone}
                          onChange={(e) => setShipPhone(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Street Address Line *</label>
                      <input 
                        type="text"
                        required
                        placeholder="Suite, apartment, street address details..."
                        value={shipAddress}
                        onChange={(e) => setShipAddress(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">City *</label>
                        <input 
                          type="text"
                          required
                          placeholder="Karachi"
                          value={shipCity}
                          onChange={(e) => setShipCity(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Zip / Postal Code *</label>
                        <input 
                          type="text"
                          required
                          placeholder="75300"
                          value={shipPostalCode}
                          onChange={(e) => setShipPostalCode(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Country *</label>
                        <input 
                          type="text"
                          required
                          value={shipCountry}
                          onChange={(e) => setShipCountry(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods selector */}
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-5">
                    <h3 className="text-lg font-extrabold text-gray-900 mb-2">2. Payment Methodology</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { id: 'Credit Card', label: 'Credit Card', desc: 'Secure online transaction' },
                        { id: 'PayPal', label: 'PayPal Checkout', desc: 'Pay with PayPal balance' },
                        { id: 'COD', label: 'Cash On Delivery', desc: 'Pay with cash at delivery' }
                      ].map((opt) => (
                        <div
                          key={opt.id}
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`border rounded-2xl p-4 cursor-pointer transition ${
                            paymentMethod === opt.id 
                              ? 'border-red-600 bg-red-50/50' 
                              : 'border-gray-100 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <input 
                              type="radio" 
                              name="paymentMethod" 
                              checked={paymentMethod === opt.id}
                              onChange={() => setPaymentMethod(opt.id)}
                              className="accent-red-600 h-4 w-4"
                            />
                            <span className="font-bold text-sm text-gray-900">{opt.label}</span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1 font-medium leading-normal">{opt.desc}</p>
                        </div>
                      ))}
                    </div>

                    {/* Credit Card Details Form */}
                    {paymentMethod === 'Credit Card' && (
                      <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 space-y-4 animate-in slide-in-from-top-2 duration-150">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Card Number *</label>
                          <input 
                            type="text"
                            required
                            placeholder="4000 1234 5678 9010"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Expiry Date *</label>
                            <input 
                              type="text"
                              required
                              placeholder="MM/YY"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Security Code (CVV) *</label>
                            <input 
                              type="password"
                              required
                              placeholder="123"
                              maxLength={3}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right totals summaries */}
                <div className="space-y-6">
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs text-left">
                    <h3 className="text-lg font-extrabold text-gray-900 pb-4 border-b border-gray-50 mb-4">Review Order</h3>

                    {/* Compact list of products */}
                    <div className="space-y-4 max-h-56 overflow-y-auto mb-6 pr-1">
                      {cart.map((item) => (
                        <div key={`${item.product.id}-${item.selectedSize || ''}-${item.selectedColor || ''}`} className="flex items-center justify-between gap-3 text-sm border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                          <div className="flex items-center space-x-3 min-w-0">
                            <img 
                              src={item.product.imageUrl} 
                              alt={item.product.name} 
                              className="w-10 h-10 rounded-lg object-cover border border-gray-50 shrink-0" 
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0">
                              <h4 className="font-bold text-gray-900 text-xs truncate max-w-[130px] sm:max-w-[200px]">{item.product.name}</h4>
                              <div className="flex items-center space-x-2">
                                <span className="text-[10px] text-gray-400 font-semibold block">{item.quantity} × ${item.product.price.toFixed(2)}</span>
                                {item.selectedSize && <span className="text-[8px] bg-red-50 text-red-600 font-extrabold px-1 rounded">S: {item.selectedSize}</span>}
                                {item.selectedColor && <span className="text-[8px] bg-gray-100 text-gray-600 font-extrabold px-1 rounded">C: {item.selectedColor}</span>}
                              </div>
                            </div>
                          </div>
                          <span className="font-extrabold text-gray-900 shrink-0">${(item.product.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Summary math */}
                    <div className="space-y-3.5 text-sm border-t border-gray-50 pt-4">
                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Items Subtotal</span>
                        <span className="text-gray-950 font-bold">${calculateCartTotals().subtotal.toFixed(2)}</span>
                      </div>

                      {couponDiscountPercent > 0 && (
                        <div className="flex justify-between font-bold text-green-600 bg-green-50/70 px-3 py-2 rounded-xl border border-green-100">
                          <span>Discount Coupon ({couponDiscountPercent}%)</span>
                          <span>- ${calculateCartTotals().discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Sales Tax (8%)</span>
                        <span className="text-gray-950 font-bold">${calculateCartTotals().tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium text-gray-500">
                        <span>Shipping Cost</span>
                        {calculateCartTotals().shipping === 0 ? (
                          <span className="text-green-600 font-bold uppercase text-[10px]">Free</span>
                        ) : (
                          <span className="text-gray-950 font-bold">${calculateCartTotals().shipping.toFixed(2)}</span>
                        )}
                      </div>

                      <div className="border-t border-gray-100 pt-4 flex justify-between items-center bg-gray-50 -mx-6 sm:-mx-8 px-6 sm:px-8 py-3.5 mt-4">
                        <span className="text-base font-black text-gray-900">Grand Total</span>
                        <span className="text-2xl font-black text-red-600">${calculateCartTotals().grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {checkoutError && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl mt-4">{checkoutError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={checkoutLoading}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-base py-4 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-center space-x-2 mt-6 focus:outline-none disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {checkoutLoading ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span>Processing Secure Payment...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Authorize & Place Order</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}

          {/* 6. ORDER CONFIRMATION PAGE */}
          {activePage === 'confirmation' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto px-4 py-16 text-center space-y-8 animate-in fade-in zoom-in duration-300"
              id="view-confirmation"
            >
              <div className="bg-white rounded-3xl border border-gray-100 p-8 sm:p-12 shadow-md space-y-6 text-left">
                {/* Success Banner Header */}
                <div className="text-center space-y-3 pb-6 border-b border-gray-100">
                  <div className="inline-flex p-4 rounded-full bg-green-100 text-green-600">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight">Order Placed Successfully!</h1>
                  <p className="text-gray-500 text-sm max-w-md mx-auto">
                    Thank you for shopping with Red Store. Your simulated transactional file has been securely written in database.
                  </p>
                  {latestPlacedOrder && (
                    <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl px-4 py-2 inline-block font-mono text-xs font-bold mt-2">
                      ORDER ID: #{latestPlacedOrder.id}
                    </div>
                  )}
                </div>

                {latestPlacedOrder && (
                  <>
                    {/* Shipping info */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Shipping Recipient</h4>
                      <div className="text-sm font-bold text-gray-900">{latestPlacedOrder.shippingAddress.fullName}</div>
                      <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                        <p>{latestPlacedOrder.shippingAddress.addressLine}</p>
                        <p>{latestPlacedOrder.shippingAddress.city}, {latestPlacedOrder.shippingAddress.postalCode}</p>
                        <p>{latestPlacedOrder.shippingAddress.country}</p>
                        <p className="font-bold text-gray-900 pt-1">Tel: {latestPlacedOrder.shippingAddress.phone}</p>
                      </div>
                    </div>

                    {/* Payment Info */}
                    <div className="pt-4 border-t border-gray-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Payment Option Used</h4>
                      <div className="text-sm font-bold text-gray-900">
                        {latestPlacedOrder.paymentMethod} (Simulated Approval)
                      </div>
                    </div>

                    {/* Summary list */}
                    <div className="pt-4 border-t border-gray-100 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">Items Summary</h4>
                      <div className="space-y-3">
                        {latestPlacedOrder.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700 font-medium">
                              {item.productName} <span className="text-gray-400 text-xs font-bold ml-1">x{item.quantity}</span>
                            </span>
                            <span className="font-bold text-gray-950">${(item.quantity * item.unitPrice).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-gray-100 pt-4 flex justify-between items-center mt-4">
                        <span className="text-base font-black text-gray-900">Paid Grand Total</span>
                        <span className="text-2xl font-black text-red-600">${latestPlacedOrder.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100 mt-8">
                  <button
                    onClick={() => handleNavigate('shop')}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-3.5 rounded-xl text-center shadow-xs cursor-pointer focus:outline-none"
                  >
                    Continue Shopping
                  </button>
                  <button
                    onClick={() => handleNavigate('profile')}
                    className="flex-1 bg-gray-900 hover:bg-black text-white font-bold text-sm py-3.5 rounded-xl text-center cursor-pointer focus:outline-none"
                  >
                    View Order History
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* 7. LOGIN AND REGISTER PAGE */}
          {activePage === 'login' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-md mx-auto px-4 py-20"
              id="view-login"
            >
              <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-lg text-left space-y-6">
                {/* Tabs */}
                <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl">
                  <button
                    onClick={() => setIsLoginTab(true)}
                    className={`py-2 text-sm font-bold rounded-lg cursor-pointer transition focus:outline-none ${
                      isLoginTab ? 'bg-white text-red-600 shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setIsLoginTab(false)}
                    className={`py-2 text-sm font-bold rounded-lg cursor-pointer transition focus:outline-none ${
                      !isLoginTab ? 'bg-white text-red-600 shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {isLoginTab ? (
                  /* LOGIN SUBFORM */
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900">Welcome Back</h2>
                      <p className="text-xs text-gray-400 mt-1 font-semibold">Sign in to your active Red Store account</p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address *</label>
                      <input 
                        type="email"
                        required
                        placeholder="user@redstore.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Password *</label>
                      <input 
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    {authError && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl">{authError}</p>
                    )}
                    {authSuccess && (
                      <p className="text-xs text-green-700 font-bold bg-green-50 p-3 rounded-xl">{authSuccess}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm py-3.5 rounded-xl shadow-xs hover:shadow-md cursor-pointer transition focus:outline-none"
                    >
                      Authenticate Account
                    </button>

                    <div className="pt-4 border-t border-gray-100 space-y-3">
                      <span className="block text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">⚡ Fast Demo Logins</span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleQuickLogin('Admin')}
                          className="flex flex-col items-center justify-center p-3 rounded-xl border border-red-100 bg-red-50 hover:bg-red-100 text-red-700 transition cursor-pointer text-center group"
                        >
                          <span className="text-xs font-black flex items-center gap-1">
                            👑 Admin Panel
                          </span>
                          <span className="text-[9px] text-red-500 font-medium mt-0.5 group-hover:scale-105 transition-transform">One-Click Access</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickLogin('User')}
                          className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 transition cursor-pointer text-center group"
                        >
                          <span className="text-xs font-black flex items-center gap-1">
                            👤 Customer
                          </span>
                          <span className="text-[9px] text-gray-500 font-medium mt-0.5 group-hover:scale-105 transition-transform">One-Click Access</span>
                        </button>
                      </div>
                      <div className="text-center">
                        <span className="text-[9px] text-gray-400 font-mono">
                          Admin: admin@redstore.com / admin123 • User: user@redstore.com / user123
                        </span>
                      </div>
                    </div>
                  </form>
                ) : (
                  /* REGISTER SUBFORM */
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900">Create Account</h2>
                      <p className="text-xs text-gray-400 mt-1 font-semibold">Join the Red Store athletics club today</p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Full Name *</label>
                      <input 
                        type="text"
                        required
                        placeholder="John Doe"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address *</label>
                      <input 
                        type="email"
                        required
                        placeholder="john.doe@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Password *</label>
                      <input 
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Confirm Password *</label>
                      <input 
                        type="password"
                        required
                        placeholder="Confirm password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                      />
                    </div>

                    {authError && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl">{authError}</p>
                    )}
                    {authSuccess && (
                      <p className="text-xs text-green-700 font-bold bg-green-50 p-3 rounded-xl">{authSuccess}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm py-3.5 rounded-xl shadow-xs hover:shadow-md cursor-pointer transition focus:outline-none"
                    >
                      Create Secure Account
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}

          {/* 8. USER PROFILE PAGE */}
          {activePage === 'profile' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-profile"
            >
              <div className="pb-6 mb-8 border-b border-gray-100">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Customer Profile</h1>
                <p className="text-gray-500 text-sm mt-1">Review your login info, personal statistics, and previous orders history.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card column */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs h-fit text-left space-y-6">
                  {currentUser && (
                    <>
                      <div className="text-center space-y-3 pb-6 border-b border-gray-50">
                        <div className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center font-black text-3xl border-4 border-red-50 shadow-sm mx-auto">
                          {currentUser.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{currentUser.fullName}</h3>
                          <span className="text-[10px] uppercase font-bold text-gray-400">{currentUser.email}</span>
                        </div>
                      </div>

                      <div className="space-y-4 text-xs">
                        <div>
                          <span className="text-gray-400 font-bold block mb-0.5">ACCOUNT TYPE</span>
                          <span className={`inline-block font-extrabold px-3 py-1 rounded-full text-[10px] tracking-wider uppercase ${
                            currentUser.role === 'Admin' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {currentUser.role === 'Admin' ? 'Store Administrator' : 'Standard Customer'}
                          </span>
                        </div>

                        <div>
                          <span className="text-gray-400 font-bold block mb-0.5">REGISTERED DATE</span>
                          <span className="font-bold text-gray-800">
                            {new Date(currentUser.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>

                        <div>
                          <span className="text-gray-400 font-bold block mb-0.5">TOTAL COMPLETED ORDERS</span>
                          <span className="font-bold text-gray-800">{profileOrders.length} placed files</span>
                        </div>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="w-full bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-700 font-bold text-xs py-3 rounded-xl transition cursor-pointer"
                      >
                        Sign Out / Logout
                      </button>
                    </>
                  )}
                </div>

                {/* Orders history list */}
                <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs text-left">
                  <h3 className="text-xl font-extrabold text-gray-900 tracking-tight mb-6">Historic Order Logs</h3>

                  {profileOrdersLoading ? (
                    <div className="text-center py-10 text-gray-500 font-semibold">Retrieving your order histories...</div>
                  ) : profileOrders.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 text-sm">
                      No order records found on your profile. <br />
                      <button 
                        onClick={() => handleNavigate('shop')} 
                        className="text-red-600 font-bold hover:underline mt-2 cursor-pointer focus:outline-none"
                      >
                        Start your first purchase
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {profileOrders.map((ord) => {
                        const isExpanded = expandedOrderId === ord.id;
                        const itemsQty = ord.items.reduce((sum, item) => sum + item.quantity, 0);

                        return (
                          <div 
                            key={ord.id} 
                            className="border border-gray-100 rounded-2xl overflow-hidden transition"
                          >
                            {/* Header clickable bar */}
                            <div 
                              onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                              className="bg-gray-50/50 p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 gap-4"
                            >
                              <div>
                                <div className="font-bold text-sm text-gray-900">Order #{ord.id}</div>
                                <span className="text-[10px] text-gray-400 font-semibold">{new Date(ord.orderDate).toLocaleDateString()} • {itemsQty} items</span>
                              </div>

                              <div className="flex items-center space-x-3 shrink-0">
                                <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                  ord.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                  ord.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                                  ord.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                  'bg-amber-100 text-amber-700'
                                }`}>
                                  {ord.status}
                                </span>
                                <span className="text-sm font-black text-red-600">${ord.totalAmount.toFixed(2)}</span>
                              </div>
                            </div>

                            {/* Expanded Item list */}
                            {isExpanded && (
                              <div className="p-4 border-t border-gray-100 bg-white space-y-3.5 animate-in slide-in-from-top-1 duration-150">
                                {ord.items.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between text-xs py-1.5 border-b border-gray-50 last:border-0 last:pb-0">
                                    <div className="flex items-center space-x-3.5 min-w-0">
                                      <img 
                                        src={item.productImage} 
                                        alt={item.productName} 
                                        className="w-10 h-10 rounded-lg object-cover border border-gray-50 shrink-0" 
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="min-w-0">
                                        <div className="font-bold text-gray-900 truncate max-w-[200px] sm:max-w-[320px]">{item.productName}</div>
                                        <span className="text-gray-400 font-semibold">Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}</span>
                                      </div>
                                    </div>
                                    <span className="font-black text-gray-950">${(item.quantity * item.unitPrice).toFixed(2)}</span>
                                  </div>
                                ))}

                                {/* Shipping Address Recap */}
                                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 space-y-0.5">
                                  <p className="font-bold text-gray-700 uppercase tracking-wider text-[10px] mb-1">Delivered To:</p>
                                  <p>{ord.shippingAddress.fullName}</p>
                                  <p>{ord.shippingAddress.addressLine}, {ord.shippingAddress.city}</p>
                                  <p>Tel: {ord.shippingAddress.phone}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* WISHLIST PAGE */}
          {activePage === 'wishlist' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-wishlist"
            >
              <div className="pb-6 mb-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                    <Heart className="w-8 h-8 text-red-600 fill-red-600 animate-pulse" />
                    <span>My Wishlist</span>
                  </h1>
                  <p className="text-gray-500 text-sm mt-1">Keep track of your favorite products. Save them to buy later!</p>
                </div>
                {wishlist.length > 0 && (
                  <button
                    onClick={() => setWishlist([])}
                    className="text-xs font-bold text-gray-500 hover:text-red-600 transition-colors bg-white hover:bg-red-50 border border-gray-200 hover:border-red-100 px-4 py-2.5 rounded-xl cursor-pointer focus:outline-none shadow-xs"
                  >
                    Clear All Favorites
                  </button>
                )}
              </div>

              {wishlist.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-12 sm:p-20 text-center space-y-5 max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-600 shadow-xs">
                    <Heart className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Your Wishlist is Empty</h3>
                    <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
                      Tap the heart icon on any product to save it in your favorites collection. They will show up here!
                    </p>
                  </div>
                  <button
                    onClick={() => handleNavigate('shop')}
                    className="inline-flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-xl transition cursor-pointer shadow-xs hover:shadow-md focus:outline-none"
                  >
                    <span>Discover Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-200">
                  {products
                    .filter((p) => wishlist.includes(p.id))
                    .map((prod) => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onSelect={handleSelectProduct}
                        onAddToCart={handleAddToCart}
                        isWishlisted={true}
                        onToggleWishlist={handleToggleWishlist}
                      />
                    ))}
                </div>
              )}
            </motion.div>
          )}

          {/* 9. CONTACT US PAGE */}
          {activePage === 'contact' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
              id="view-contact"
            >
              <div className="pb-6 mb-8 border-b border-gray-100">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Contact Us</h1>
                <p className="text-gray-500 text-sm mt-1">Get in touch with the Red Store service team. We are active 24/7.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Contact form column */}
                <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs text-left">
                  <h3 className="text-xl font-extrabold text-gray-900 mb-5">Submit a Support Ticket</h3>

                  {contactSuccess ? (
                    <div className="bg-green-50 border border-green-100 text-green-700 p-6 rounded-2xl space-y-3">
                      <CheckCircle2 className="w-10 h-10" />
                      <h4 className="font-bold text-lg">Message Submitted Successfully</h4>
                      <p className="text-sm">Thank you! Your message has been received. Our customer service team will contact you shortly.</p>
                      <button
                        onClick={() => setContactSuccess(false)}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-4 py-2 rounded-lg"
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form 
                      onSubmit={(e) => { 
                        e.preventDefault(); 
                        setContactSuccess(true); 
                        setContactForm({ name: '', email: '', subject: '', message: '' }); 
                      }} 
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Your Full Name *</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g. Jane Doe"
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address *</label>
                          <input 
                            type="email"
                            required
                            placeholder="e.g. jane.doe@example.com"
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Subject Topic *</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Size Exchange Request / Return Query"
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Message Body *</label>
                        <textarea 
                          rows={5}
                          required
                          placeholder="Write down your queries or size exchange particulars here..."
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer flex items-center space-x-2 focus:outline-none"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* Contacts details column */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs text-left space-y-6 h-fit">
                  <h3 className="text-xl font-extrabold text-gray-900">Corporate Details</h3>

                  <div className="space-y-5 text-sm text-gray-600">
                    <div className="flex items-start space-x-3.5">
                      <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-xs uppercase tracking-wider">Headquarters</h4>
                        <p className="mt-1">123 Fashion Boulevard,</p>
                        <p>New York, NY 10001</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <Phone className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-xs uppercase tracking-wider">Phone Contacts</h4>
                        <p className="mt-1 font-semibold text-gray-800">+1 (800) 123-4567</p>
                        <p className="text-xs text-gray-400 mt-0.5">Mon - Sat: 9:00 AM - 6:00 PM EST</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <Mail className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-xs uppercase tracking-wider">Email Communications</h4>
                        <p className="mt-1 font-semibold text-red-600 hover:underline">support@redstore.com</p>
                        <p className="text-xs text-gray-400 mt-0.5">Response timeframe: Under 4 hours</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-red-50 p-4 border border-red-100 rounded-2xl">
                    <h4 className="font-extrabold text-red-700 text-xs uppercase tracking-wider mb-1">Affiliate Club</h4>
                    <p className="text-gray-600 text-xs leading-relaxed">
                      Are you a fitness trainer, lifestyle coach, or influencer? Contact our PR team at <span className="font-bold">partners@redstore.com</span> for custom brand deals.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 10. ADMIN PANEL SUB-INTERFACE */}
          {activePage === 'admin' && (
            <div id="view-admin" className="animate-in fade-in duration-200">
              {currentUser?.role === 'Admin' ? (
                <AdminDashboard 
                  token={token || ''}
                  categories={categories}
                  products={products}
                  onRefreshData={fetchCatalog}
                />
              ) : (
                <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
                  <div className="bg-red-50 text-red-600 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Access Denied</h3>
                  <p className="text-gray-500 text-sm">Administrator credentials are required to view this interface.</p>
                  <button onClick={() => handleNavigate('home')} className="bg-gray-900 text-white text-xs px-5 py-2 rounded-lg">Return Home</button>
                </div>
              )}
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Dynamic Footer Layout Component */}
      {activePage !== 'login' && <Footer onNavigate={handleNavigate} />}

      {/* Floating Demo Guide Sidebar / Widget */}
      {showDemoWidget && (
        <div className="fixed right-0 bottom-8 z-50 flex items-end animate-in slide-in-from-right-12 duration-500">
          {!isDemoWidgetExpanded ? (
            <button
              onClick={() => setIsDemoWidgetExpanded(true)}
              className="flex items-center gap-2.5 bg-gradient-to-l from-gray-900 to-red-950 hover:to-red-900 text-white pl-5 pr-4 py-3 rounded-l-2xl shadow-2xl border-y border-l border-red-900/40 hover:border-red-500/40 transition-all duration-300 group cursor-pointer focus:outline-none"
              id="admin-demo-trigger"
              title="Click to open Admin Demo Panel"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-500 group-hover:text-white group-hover:rotate-12 transition-all duration-300" />
                <span className="text-xs font-black tracking-wider text-red-500 group-hover:text-red-400 transition-colors">Client Demo: <span className="text-white">Try Admin Panel</span></span>
              </div>
            </button>
          ) : (
            <div className="bg-white rounded-l-2xl border-y border-l border-gray-200/80 shadow-[-10px_0_30px_rgba(0,0,0,0.15)] p-5 w-85 flex flex-col space-y-4 animate-in slide-in-from-right-10 duration-200 relative">
              <button 
                onClick={() => setIsDemoWidgetExpanded(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer p-1 rounded-full hover:bg-gray-100 transition-colors"
                title="Minimize Panel"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-2.5 pb-2 border-b border-gray-100">
                <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                  <Shield className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">RedStore Presentation Hub</h4>
                  <p className="text-[9px] text-red-500 font-bold uppercase tracking-wider">Interactive Client Demo Mode</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-gray-500 leading-relaxed">
                  Use this interactive controller to demonstrate the full capability of the application to your clients.
                </p>

                {/* What's inside section */}
                <div className="bg-gray-50/80 rounded-xl p-3 border border-gray-100 space-y-2">
                  <p className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">What to show in Admin Panel:</p>
                  <ul className="text-[10px] text-gray-500 space-y-1 list-disc pl-3.5">
                    <li><strong className="text-gray-700">Analytics Dashboard</strong>: Real-time sales, order count, and revenue metrics.</li>
                    <li><strong className="text-gray-700">Order Management</strong>: Process & dispatch orders with dynamic status updates.</li>
                    <li><strong className="text-gray-700">Catalog Editor</strong>: Add/edit premium products and set pricing dynamically.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5">
                {currentUser?.role === 'Admin' ? (
                  <div className="space-y-2">
                    <div className="bg-green-50 text-green-700 text-[10px] font-bold py-2 px-3 rounded-xl text-center border border-green-100 flex items-center justify-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                      Active Session: Store Administrator
                    </div>
                    <button
                      onClick={() => {
                        handleNavigate('admin');
                        setIsDemoWidgetExpanded(false);
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-black py-2.5 rounded-xl transition cursor-pointer text-center focus:outline-none shadow-md shadow-red-200 hover:shadow-lg transition-all"
                    >
                      Go to Admin Dashboard
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        handleQuickLogin('Admin');
                        setIsDemoWidgetExpanded(false);
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-black py-2.5 rounded-xl transition cursor-pointer text-center focus:outline-none shadow-md shadow-red-200 hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Log in as Administrator (One-Click)</span>
                    </button>
                    <button
                      onClick={() => {
                        handleQuickLogin('User');
                        setIsDemoWidgetExpanded(false);
                      }}
                      className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-black py-2.5 rounded-xl border border-gray-200 transition cursor-pointer text-center focus:outline-none"
                    >
                      Log in as Customer
                    </button>
                  </>
                )}

                {/* Manual Credentials Info */}
                <div className="bg-gray-50 p-2 rounded-lg border border-dashed border-gray-200 text-center">
                  <p className="text-[9px] text-gray-400 font-mono">
                    Admin: <span className="font-semibold text-gray-600">admin@redstore.com</span> / <span className="font-semibold text-gray-600">admin123</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setShowDemoWidget(false)}
                    className="text-[10px] font-bold text-gray-400 hover:text-red-500 transition-colors cursor-pointer focus:outline-none"
                  >
                    Hide Demo Panel
                  </button>
                  <button
                    onClick={() => setIsDemoWidgetExpanded(false)}
                    className="text-[10px] font-bold text-gray-500 hover:text-gray-700 transition-colors cursor-pointer focus:outline-none"
                  >
                    Minimize ←
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
