import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, DollarSign, ShoppingBag, Users, Plus, Edit2, Trash2, 
  Search, Eye, Check, X, ShieldAlert, Layers, CheckCircle2, Package
} from 'lucide-react';
import { Product, Category, User, Order, OrderStatus } from '../types';

interface AdminDashboardProps {
  token: string;
  categories: Category[];
  products: Product[];
  onRefreshData: () => void;
}

interface Stats {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  categoryRevenue: Record<string, number>;
  recentOrders: Order[];
  bestSellers: Array<{ name: string; salesCount: number; revenue: number; image: string }>;
}

type AdminTab = 'dashboard' | 'products' | 'categories' | 'orders' | 'users';

export default function AdminDashboard({ token, categories, products, onRefreshData }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Product Form states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    categoryId: '',
    stock: '',
    isFeatured: false
  });
  const [productFormError, setProductFormError] = useState<string | null>(null);

  // Category Form states
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: ''
  });
  const [categoryFormError, setCategoryFormError] = useState<string | null>(null);

  // Filter States
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');

  useEffect(() => {
    fetchStats();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'orders') fetchOrders();
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load admin statistics.');
      const data = await res.json();
      setStats(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load users.');
      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load orders.');
      const data = await res.json();
      setOrders(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  // User Actions
  const handleToggleUserRole = async (userId: string, currentRole: 'Admin' | 'User') => {
    const newRole = currentRole === 'Admin' ? 'User' : 'Admin';
    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;

    try {
      const res = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (!res.ok) throw new Error('Failed to update role.');
      fetchUsers();
      fetchStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Order Actions
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update status.');
      fetchOrders();
      fetchStats();
      if (selectedOrder && selectedOrder.id === orderId) {
        const updated = await res.json();
        setSelectedOrder(updated);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Product Actions
  const handleOpenProductCreate = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      categoryId: categories[0]?.id || '',
      stock: '',
      isFeatured: false
    });
    setProductFormError(null);
    setShowProductModal(true);
  };

  const handleOpenProductEdit = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: prod.price.toString(),
      imageUrl: prod.imageUrl,
      categoryId: prod.categoryId,
      stock: prod.stock.toString(),
      isFeatured: prod.isFeatured
    });
    setProductFormError(null);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, description, price, imageUrl, categoryId, stock, isFeatured } = productForm;
    if (!name || !description || !price || !imageUrl || !categoryId || !stock) {
      setProductFormError('Please fill in all required fields.');
      return;
    }

    const payload = {
      name,
      description,
      price: parseFloat(price),
      imageUrl,
      categoryId,
      stock: parseInt(stock, 10),
      isFeatured
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error occurred while saving product.');
      }

      setShowProductModal(false);
      onRefreshData();
      fetchStats();
    } catch (err: any) {
      setProductFormError(err.message);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the product catalog?`)) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete product.');
      onRefreshData();
      fetchStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Category Actions
  const handleOpenCategoryEdit = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      description: cat.description
    });
    setCategoryFormError(null);
  };

  const handleCancelCategoryEdit = () => {
    setEditingCategory(null);
    setCategoryForm({ name: '', description: '' });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) {
      setCategoryFormError('Category name is required.');
      return;
    }

    const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
    const method = editingCategory ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(categoryForm)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error saving category.');
      }

      setCategoryForm({ name: '', description: '' });
      setEditingCategory(null);
      setCategoryFormError(null);
      onRefreshData();
      fetchStats();
    } catch (err: any) {
      setCategoryFormError(err.message);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? Existing products in this category will remain unchanged but unassociated.`)) return;

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete category.');
      onRefreshData();
      fetchStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Filter products for the table view
  const filteredProductsTable = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.description.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCat = productCatFilter === 'all' || p.categoryId === productCatFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="admin-panel-container">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-8 mb-8 border-b border-gray-100 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-red-600 font-extrabold text-sm uppercase tracking-wider mb-1">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>Secure Admin Control Center</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Red Store Management</h1>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-gray-100/80 p-1.5 rounded-xl self-start">
          {(['dashboard', 'products', 'categories', 'orders', 'users'] as AdminTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg cursor-pointer transition focus:outline-none capitalize ${
                activeTab === tab 
                  ? 'bg-white text-red-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              id={`admin-tab-btn-${tab}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-in fade-in duration-200" id="admin-tab-content-dashboard">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-500 font-semibold">Loading system statistics...</div>
          ) : error ? (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl font-medium">{error}</div>
          ) : stats ? (
            <>
              {/* Sales Cards Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-xs sm:text-sm font-semibold uppercase tracking-wider">Gross Revenue</span>
                    <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-gray-900">${stats.totalSales.toLocaleString()}</h3>
                  <div className="flex items-center space-x-1.5 text-green-600 text-xs font-bold mt-2">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+12.4% vs last week</span>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-xs sm:text-sm font-semibold uppercase tracking-wider">Total Orders</span>
                    <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-gray-900">{stats.totalOrders}</h3>
                  <div className="text-gray-400 text-xs font-semibold mt-2.5">Including pending requests</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-xs sm:text-sm font-semibold uppercase tracking-wider">Products Catalog</span>
                    <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                      <Package className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-gray-900">{stats.totalProducts}</h3>
                  <div className="text-gray-400 text-xs font-semibold mt-2.5">Across {categories.length} categories</div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-xs sm:text-sm font-semibold uppercase tracking-wider">Active Customers</span>
                    <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-black text-gray-900">{stats.totalUsers}</h3>
                  <div className="text-gray-400 text-xs font-semibold mt-2.5">Registered accounts</div>
                </div>
              </div>

              {/* Graphical Analysis with Custom Responsive SVG Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Category Sales Distribution */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
                  <div className="mb-6 flex justify-between items-center">
                    <h3 className="text-lg font-extrabold text-gray-900">Revenue Distribution</h3>
                    <span className="text-xs text-gray-400 font-semibold tracking-wide uppercase">By Category</span>
                  </div>

                  {/* SVG Chart Bar implementation */}
                  <div className="space-y-5">
                    {categories.map((cat) => {
                      const revenue = stats.categoryRevenue[cat.name] || 0;
                      const maxRevenue = Math.max(...(Object.values(stats.categoryRevenue) as number[]), 1);
                      const percentage = Math.round((revenue / maxRevenue) * 100);

                      return (
                        <div key={cat.id} className="space-y-1">
                          <div className="flex justify-between text-sm font-medium">
                            <span className="text-gray-700">{cat.name}</span>
                            <span className="text-gray-900 font-bold">${revenue.toFixed(2)}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-red-600 h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Selling Products */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="mb-6 flex justify-between items-center">
                      <h3 className="text-lg font-extrabold text-gray-900">Best Sellers</h3>
                      <span className="text-xs text-gray-400 font-semibold tracking-wide uppercase">Top Sold Items</span>
                    </div>

                    <div className="space-y-4">
                      {stats.bestSellers.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 text-sm">No items sold yet.</div>
                      ) : (
                        stats.bestSellers.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition border border-gray-50">
                            <div className="flex items-center space-x-3">
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-10 h-10 rounded-lg object-cover shrink-0" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-gray-900 truncate max-w-[180px] sm:max-w-[280px]">
                                  {item.name}
                                </h4>
                                <p className="text-xs text-gray-400 font-medium">Total sold: {item.salesCount} units</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 pl-2">
                              <span className="text-sm font-extrabold text-red-600 block">${item.revenue.toFixed(2)}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-extrabold text-gray-900">Recent Transactions</h3>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline focus:outline-none"
                  >
                    View All Orders
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[11px] pb-4">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {stats.recentOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-gray-50/50 transition">
                          <td className="py-3.5 px-4 font-mono text-xs font-bold text-gray-900">#{ord.id}</td>
                          <td className="py-3.5 px-4 font-medium text-gray-800">{ord.userFullName}</td>
                          <td className="py-3.5 px-4 text-gray-500 text-xs">
                            {new Date(ord.orderDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-gray-900">${ord.totalAmount.toFixed(2)}</td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`inline-block text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                              ord.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                              ord.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                              ord.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {stats.recentOrders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-6 text-gray-400 font-medium">No recent orders yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-content-products">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Filter and Search Bar */}
            <div className="flex flex-wrap gap-3 items-center flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Search catalog products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                />
              </div>

              <select
                value={productCatFilter}
                onChange={(e) => setProductCatFilter(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-600 font-medium focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleOpenProductCreate}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-xs hover:shadow-md transition cursor-pointer self-start sm:self-center focus:outline-none"
              id="admin-create-product-btn"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Product Data Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-5">Image</th>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4 text-center">Stock</th>
                    <th className="py-3 px-4 text-center">Featured</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProductsTable.map((prod) => {
                    const cat = categories.find(c => c.id === prod.categoryId);
                    return (
                      <tr key={prod.id} className="hover:bg-gray-50/30 transition">
                        <td className="py-3 px-5">
                          <img 
                            src={prod.imageUrl} 
                            alt={prod.name} 
                            className="w-12 h-12 rounded-lg object-cover border border-gray-100 shadow-xs" 
                            referrerPolicy="no-referrer"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-gray-900 leading-snug">{prod.name}</div>
                          <p className="text-gray-400 text-xs line-clamp-1 mt-0.5 max-w-[250px]">{prod.description}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-semibold">
                            {cat ? cat.name : 'Unknown'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-gray-900">${prod.price.toFixed(2)}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`font-bold ${prod.stock <= 0 ? 'text-red-600 font-black' : prod.stock < 5 ? 'text-amber-600' : 'text-gray-700'}`}>
                            {prod.stock}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {prod.isFeatured ? (
                            <span className="inline-flex items-center text-green-600 bg-green-50 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest">Yes</span>
                          ) : (
                            <span className="text-gray-300 text-xs">-</span>
                          )}
                        </td>
                        <td className="py-3 px-5 text-right space-x-2">
                          <button
                            onClick={() => handleOpenProductEdit(prod)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer focus:outline-none"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer focus:outline-none"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProductsTable.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-400 font-medium">No products match your search.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-200" id="admin-tab-content-categories">
          {/* Category Input Form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs h-fit">
            <h3 className="text-lg font-extrabold text-gray-900 mb-4">
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Category Name *</label>
                <input 
                  type="text"
                  placeholder="e.g. Footwear"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Description</label>
                <textarea 
                  rows={3}
                  placeholder="Brief summary of category items..."
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              {categoryFormError && (
                <p className="text-xs text-red-600 font-medium bg-red-50 px-3 py-2 rounded-lg">{categoryFormError}</p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-xl shadow-xs cursor-pointer transition focus:outline-none"
                >
                  {editingCategory ? 'Update' : 'Create Category'}
                </button>
                {editingCategory && (
                  <button
                    type="button"
                    onClick={handleCancelCategoryEdit}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold px-4 py-2.5 rounded-xl cursor-pointer transition focus:outline-none"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Category List Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-center">Products Count</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map((cat) => {
                    const count = products.filter(p => p.categoryId === cat.id).length;
                    return (
                      <tr key={cat.id} className="hover:bg-gray-50/30 transition">
                        <td className="py-4 px-5 font-bold text-gray-900">{cat.name}</td>
                        <td className="py-4 px-4 text-gray-500 text-xs leading-relaxed max-w-[200px]">{cat.description || '-'}</td>
                        <td className="py-4 px-4 text-center font-bold text-gray-700">{count} items</td>
                        <td className="py-4 px-5 text-right space-x-2">
                          <button
                            onClick={() => handleOpenCategoryEdit(cat)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer focus:outline-none"
                            title="Edit Category"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            disabled={cat.id.startsWith('cat-') && parseInt(cat.id.split('-')[1]) <= 5} // Guard default categories from deletion
                            onClick={() => handleDeleteCategory(cat.id, cat.name)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500 focus:outline-none"
                            title="Delete Category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-content-orders">
          {ordersLoading ? (
            <div className="flex items-center justify-center py-20 text-gray-500 font-semibold">Loading transactional orders...</div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-400 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-5">ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Order Date</th>
                      <th className="py-3 px-4">Items Count</th>
                      <th className="py-3 px-4 text-right">Total Price</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((ord) => {
                      const totalQty = ord.items.reduce((sum, i) => sum + i.quantity, 0);
                      return (
                        <tr key={ord.id} className="hover:bg-gray-50/30 transition">
                          <td className="py-4 px-5 font-mono text-xs font-bold text-gray-900">#{ord.id}</td>
                          <td className="py-4 px-4 font-bold text-gray-800">
                            <div>{ord.userFullName}</div>
                            <span className="text-[10px] text-gray-400 font-normal">{ord.userEmail}</span>
                          </td>
                          <td className="py-4 px-4 text-gray-500 text-xs">
                            {new Date(ord.orderDate).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 font-semibold text-gray-600">{totalQty} units</td>
                          <td className="py-4 px-4 text-right font-black text-red-600">${ord.totalAmount.toFixed(2)}</td>
                          <td className="py-4 px-4 text-center">
                            <span className={`inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest ${
                              ord.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                              ord.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                              ord.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right space-x-1">
                            <button
                              onClick={() => setSelectedOrder(ord)}
                              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer focus:outline-none"
                              title="Inspect Details"
                            >
                              <Eye className="w-4.5 h-4.5" />
                            </button>
                            {ord.status === 'Pending' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'Shipped')}
                                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition cursor-pointer focus:outline-none"
                                title="Mark as Shipped"
                              >
                                <Check className="w-4.5 h-4.5" />
                              </button>
                            )}
                            {ord.status === 'Shipped' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, 'Delivered')}
                                className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded transition cursor-pointer focus:outline-none"
                                title="Mark as Delivered"
                              >
                                <CheckCircle2 className="w-4.5 h-4.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-gray-400 font-medium">No order files loaded in DB.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6 animate-in fade-in duration-200" id="admin-tab-content-users">
          {usersLoading ? (
            <div className="flex items-center justify-center py-20 text-gray-500 font-semibold">Loading system users...</div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-400 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-5">ID</th>
                      <th className="py-3 px-4">Full Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Joined Date</th>
                      <th className="py-3 px-4 text-center">System Role</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((usr) => (
                      <tr key={usr.id} className="hover:bg-gray-50/30 transition">
                        <td className="py-4 px-5 font-mono text-xs text-gray-500">{usr.id}</td>
                        <td className="py-4 px-4 font-bold text-gray-900">{usr.fullName}</td>
                        <td className="py-4 px-4 text-gray-600">{usr.email}</td>
                        <td className="py-4 px-4 text-gray-500 text-xs">
                          {new Date(usr.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider ${
                            usr.role === 'Admin' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            disabled={usr.id === 'user-admin'} // Protect primary admin from demotion
                            onClick={() => handleToggleUserRole(usr.id, usr.role)}
                            className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer disabled:opacity-30 disabled:hover:underline disabled:cursor-not-allowed focus:outline-none"
                          >
                            {usr.role === 'Admin' ? 'Demote to User' : 'Make Administrator'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- ADD/EDIT PRODUCT MODAL DIALOG --- */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl animate-in zoom-in-95 duration-150">
            <button 
              onClick={() => setShowProductModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 p-1.5 hover:bg-gray-100 rounded-full cursor-pointer focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-black text-gray-900 mb-6">
              {editingProduct ? 'Edit Catalog Product' : 'Add New Catalog Product'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Product Name *</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Red Leather Sneakers"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Category *</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Description *</label>
                <textarea 
                  required
                  rows={3}
                  placeholder="Provide product features, fit details, materials used..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Price ($) *</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    min="0"
                    placeholder="e.g. 49.99"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Stock Quantity *</label>
                  <input 
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 50"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Image URL *</label>
                <input 
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500"
                />
                <p className="text-[10px] text-gray-400 mt-1">Provide a high-quality online picture URL (e.g. from Unsplash)</p>
              </div>

              <div className="flex items-center space-x-2.5 pt-2">
                <input 
                  type="checkbox"
                  id="chk-featured"
                  checked={productForm.isFeatured}
                  onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                  className="rounded border-gray-300 text-red-600 focus:ring-red-500 h-4.5 w-4.5 cursor-pointer"
                />
                <label htmlFor="chk-featured" className="text-sm font-semibold text-gray-700 cursor-pointer">
                  Feature this product on the home landing page
                </label>
              </div>

              {productFormError && (
                <p className="text-xs text-red-600 font-medium bg-red-50 px-3 py-2 rounded-lg">{productFormError}</p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold px-5 py-3 rounded-xl cursor-pointer transition focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-xs cursor-pointer hover:shadow-md transition focus:outline-none"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- INSPECT ORDER DETAILS MODAL DIALOG --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh] animate-in zoom-in-95 duration-150">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 p-1.5 hover:bg-gray-100 rounded-full cursor-pointer focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-gray-100 pb-4 mb-5">
              <span className="text-[10px] bg-red-100 text-red-700 px-3 py-1 rounded-full uppercase tracking-widest font-extrabold">Order Summary</span>
              <h3 className="text-2xl font-black text-gray-900 mt-2">Order File #{selectedOrder.id}</h3>
              <p className="text-xs text-gray-400 mt-1">Placed on {new Date(selectedOrder.orderDate).toLocaleString()}</p>
            </div>

            {/* Customer & Shipping Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 pb-6 border-b border-gray-100">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Customer Details</h4>
                <div className="text-sm font-bold text-gray-800">{selectedOrder.userFullName}</div>
                <div className="text-xs text-gray-500 mt-0.5">{selectedOrder.userEmail}</div>
                <div className="text-xs text-gray-400 mt-2">ID: {selectedOrder.userId}</div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Shipping Information</h4>
                <div className="text-sm font-bold text-gray-800">{selectedOrder.shippingAddress.fullName}</div>
                <div className="text-xs text-gray-600 space-y-0.5 mt-1">
                  <p>{selectedOrder.shippingAddress.addressLine}</p>
                  <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}</p>
                  <p>{selectedOrder.shippingAddress.country}</p>
                  <p className="font-semibold text-gray-800 pt-1">Tel: {selectedOrder.shippingAddress.phone}</p>
                </div>
              </div>
            </div>

            {/* Order Items Table */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Items Ordered</h4>
              <div className="space-y-3.5">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center space-x-3.5">
                      <img 
                        src={item.productImage} 
                        alt={item.productName} 
                        className="w-12 h-12 rounded-lg object-cover border border-gray-100 shrink-0" 
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="text-sm font-bold text-gray-900 leading-tight max-w-[280px] sm:max-w-[350px]">{item.productName}</div>
                        <span className="text-xs text-gray-400 font-medium">Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right font-extrabold text-gray-900 pl-2">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Overview & Actions */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-gray-50/80 p-5 rounded-2xl border border-gray-100">
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase block">Payment Option</span>
                <span className="text-sm font-semibold text-gray-800">{selectedOrder.paymentMethod}</span>
              </div>

              <div className="sm:text-right">
                <span className="text-xs text-gray-400 font-bold uppercase block">Grand Total</span>
                <span className="text-2xl font-black text-red-600">${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Quick Status Update Section */}
            <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Update Status Flow</span>
                <div className="flex gap-1.5">
                  {(['Pending', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, st)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer border transition focus:outline-none ${
                        selectedOrder.status === st 
                          ? 'bg-red-600 border-red-600 text-white shadow-sm' 
                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-gray-900 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer hover:bg-black focus:outline-none self-end"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
