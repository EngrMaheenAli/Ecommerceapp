import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

// Interfaces for our DB models (saved in JSON)
import { Product, Category, User, Order, Review, OrderStatus, OrderItem } from './src/types';

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'database.json');

// Simple Password hashing helper
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + 'redstore_salt_123').digest('hex');
}

// Initial Seed Data
const defaultCategories: Category[] = [
  { id: 'cat-1', name: 'Apparel', description: 'Trendy and comfortable clothing' },
  { id: 'cat-2', name: 'Footwear', description: 'Stylish shoes, sneakers, and boots' },
  { id: 'cat-3', name: 'Electronics', description: 'Modern gadgets and premium sound gear' },
  { id: 'cat-4', name: 'Watches', description: 'Timeless and elegant watches' },
  { id: 'cat-5', name: 'Accessories', description: 'Bags, caps, wallets, and more' }
];

const defaultProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Classic Red Running Shoes',
    description: 'Experience lightweight comfort with these premium red running sneakers. Built with breathable mesh upper, responsive cushioning, and durable traction outsole. Perfect for daily jogs and casual wear.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-2',
    stock: 25,
    rating: 4.8,
    reviewCount: 3,
    isFeatured: true
  },
  {
    id: 'prod-2',
    name: 'Premium Red Cotton Hoodie',
    description: 'Wrap yourself in warmth with our classic red hoodie. Made of 100% premium combed cotton, featuring a cozy fleece lining, adjustable drawstring hood, and spacious kangaroo pocket.',
    price: 49.99,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-1',
    stock: 40,
    rating: 4.5,
    reviewCount: 2,
    isFeatured: true
  },
  {
    id: 'prod-3',
    name: 'Minimalist Sleek Smartwatch',
    description: 'Stay connected in style. This modern watch features an elegant round face, premium leather band, heart rate tracker, blood oxygen sensor, and a vibrant active display with 7-day battery life.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-4',
    stock: 12,
    rating: 4.2,
    reviewCount: 1,
    isFeatured: true
  },
  {
    id: 'prod-4',
    name: 'Elegant Off-White T-Shirt',
    description: 'The ultimate basic. Crafted from soft, breathable organic cotton, this slim-fit t-shirt features a clean crew neck and double-stitched hems. Highly versatile for any layering or standalone styling.',
    price: 24.99,
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-1',
    stock: 50,
    rating: 4.6,
    reviewCount: 2,
    isFeatured: true
  },
  {
    id: 'prod-5',
    name: 'Pro Wireless Headphones',
    description: 'Immerse yourself in rich, high-fidelity sound. These studio headphones feature active noise cancellation (ANC), plush memory foam earcups, Bluetooth 5.2, and up to 40 hours of playtime.',
    price: 179.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-3',
    stock: 15,
    rating: 4.7,
    reviewCount: 1,
    isFeatured: false
  },
  {
    id: 'prod-6',
    name: 'Urban Explorer Red Backpack',
    description: 'Designed for the modern commuter. This heavy-duty water-resistant red canvas backpack features a padded 15.6-inch laptop compartment, ergonomic shoulder straps, and quick-access utility pockets.',
    price: 59.99,
    imageUrl: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-5',
    stock: 18,
    rating: 4.4,
    reviewCount: 1,
    isFeatured: false
  },
  {
    id: 'prod-7',
    name: 'Retro Crimson Baseball Cap',
    description: 'Add a vintage touch to your look. Crafted from durable 6-panel twill fabric, featuring an adjustable metal buckle strap, curved visor, and soft internal sweatband. Embroidered ventilation eyelets.',
    price: 19.99,
    imageUrl: 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-5',
    stock: 30,
    rating: 4.3,
    reviewCount: 1,
    isFeatured: false
  },
  {
    id: 'prod-8',
    name: 'Genuine Leather Slim Wallet',
    description: 'Compact utility at its finest. Made of genuine vegetable-tanned leather, featuring a sleek bifold design, 6 card slots, a cash compartment, and integrated RFID blocking security.',
    price: 34.99,
    imageUrl: 'https://images.unsplash.com/photo-1601574901248-9c900ed31d0c?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-5',
    stock: 22,
    rating: 4.9,
    reviewCount: 2,
    isFeatured: false
  },
  {
    id: 'prod-9',
    name: 'Crimson Windbreaker Jacket',
    description: 'Defy the elements in style. Engineered with windproof and water-resistant premium ripstop fabric, adjustable storm hood, zippered hand pockets, and high-contrast scarlet accent drawstrings.',
    price: 69.99,
    imageUrl: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-1',
    stock: 15,
    rating: 4.6,
    reviewCount: 0,
    isFeatured: true
  },
  {
    id: 'prod-10',
    name: 'Vanguard Leather Street Sneakers',
    description: 'Step up your footwear game. Handcrafted with top-grain crimson leather accents, breathable perforated toe box, orthopedic soft foam insoles, and non-slip vulcanized rubber outsole.',
    price: 109.99,
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-2',
    stock: 20,
    rating: 4.7,
    reviewCount: 0,
    isFeatured: false
  },
  {
    id: 'prod-11',
    name: 'Crimson LED Mechanical Keyboard',
    description: 'Elevate your typing or gaming setup. Features clicky mechanical switches with dynamic custom crimson backlighting, durable double-shot layout keycaps, and a sleek brushed-aluminum faceplate.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-3',
    stock: 12,
    rating: 4.5,
    reviewCount: 0,
    isFeatured: true
  },
  {
    id: 'prod-12',
    name: 'Elite Tech Sling Bag',
    description: 'Compact, secure, and built for life on the move. Features weather-resistant military-grade Cordura canvas, quick-access cards slot, RFID-blocking zipper pocket, and an ergonomic cross-body strap.',
    price: 39.99,
    imageUrl: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-5',
    stock: 25,
    rating: 4.8,
    reviewCount: 0,
    isFeatured: false
  }
];

const defaultUsers: User[] = [
  {
    id: 'user-admin',
    email: 'admin@redstore.com',
    fullName: 'Store Admin',
    role: 'Admin',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'user-regular',
    email: 'user@redstore.com',
    fullName: 'John Doe',
    role: 'User',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Hash default user passwords
const passwordHashes: Record<string, string> = {
  'user-admin': hashPassword('admin123'),
  'user-regular': hashPassword('user123')
};

const defaultReviews: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    userId: 'user-regular',
    userFullName: 'John Doe',
    rating: 5,
    comment: 'The absolute best running shoes I have owned! Extremely comfortable, lightweight, and the color is amazing.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    userId: 'user-admin',
    userFullName: 'Store Admin',
    rating: 4,
    comment: 'Great arch support and great quality. Highly recommend!',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev-3',
    productId: 'prod-2',
    userId: 'user-regular',
    userFullName: 'John Doe',
    rating: 5,
    comment: 'Incredibly cozy, perfect red hue. It fits true to size and stays soft even after multiple washes.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev-4',
    productId: 'prod-3',
    userId: 'user-regular',
    userFullName: 'John Doe',
    rating: 4,
    comment: 'Very sleek look, works great with my phone. Highly satisfied!',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Seed 1 existing order for the charts and history
const defaultOrders: Order[] = [
  {
    id: 'ord-1001',
    userId: 'user-regular',
    userEmail: 'user@redstore.com',
    userFullName: 'John Doe',
    orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 164.97,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine: '123 Red Street',
      city: 'Chicago',
      postalCode: '60601',
      country: 'USA',
      phone: '1234567890'
    },
    paymentMethod: 'Credit Card',
    status: 'Delivered',
    items: [
      {
        id: 'item-1',
        orderId: 'ord-1001',
        productId: 'prod-1',
        productName: 'Classic Red Running Shoes',
        productImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        quantity: 1,
        unitPrice: 89.99
      },
      {
        id: 'item-2',
        orderId: 'ord-1001',
        productId: 'prod-2',
        productName: 'Premium Red Cotton Hoodie',
        productImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600',
        quantity: 1,
        unitPrice: 49.99
      },
      {
        id: 'item-3',
        orderId: 'ord-1001',
        productId: 'prod-4',
        productName: 'Elegant Off-White T-Shirt',
        productImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600',
        quantity: 1,
        unitPrice: 24.99
      }
    ]
  }
];

// Local JSON Database structure
interface DB {
  categories: Category[];
  products: Product[];
  users: User[];
  passwordHashes: Record<string, string>;
  orders: Order[];
  reviews: Review[];
}

function initDB(): DB {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading database, creating new one', e);
    }
  }
  const db: DB = {
    categories: defaultCategories,
    products: defaultProducts,
    users: defaultUsers,
    passwordHashes,
    orders: defaultOrders,
    reviews: defaultReviews
  };
  saveDB(db);
  return db;
}

function saveDB(db: DB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

// Load DB
let db = initDB();

async function startServer() {
  const app = express();
  app.use(express.json());

  // Simple token map for active login sessions (kept in memory)
  const activeSessions: Record<string, { userId: string; email: string; role: 'Admin' | 'User'; name: string }> = {};

  // Authentication Middleware
  const authenticate = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers['authorization']?.replace('Bearer ', '');
    if (!token || !activeSessions[token]) {
      return res.status(401).json({ message: 'Unauthorized. Please login.' });
    }
    (req as any).user = activeSessions[token];
    next();
  };

  // Admin Verification Middleware
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (!user || user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
    }
    next();
  };

  // --- AUTH ENDPOINTS ---

  app.post('/api/auth/register', (req, res) => {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: 'Please provide email, password, and full name.' });
    }

    const emailNormalized = email.trim().toLowerCase();
    const existingUser = db.users.find(u => u.email.toLowerCase() === emailNormalized);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const newId = 'user-' + Date.now();
    const newUser: User = {
      id: newId,
      email: emailNormalized,
      fullName: fullName.trim(),
      role: 'User',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    db.passwordHashes[newId] = hashPassword(password);
    saveDB(db);

    // Auto login
    const token = crypto.randomUUID();
    activeSessions[token] = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.fullName
    };

    res.status(201).json({ token, user: newUser });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please fill in all fields.' });
    }

    const emailNormalized = email.trim().toLowerCase();
    const user = db.users.find(u => u.email.toLowerCase() === emailNormalized);
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const hashedInput = hashPassword(password);
    const savedHash = db.passwordHashes[user.id];

    if (hashedInput !== savedHash) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const token = crypto.randomUUID();
    activeSessions[token] = {
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.fullName
    };

    res.json({ token, user });
  });

  app.get('/api/auth/me', (req, res) => {
    const token = req.headers['authorization']?.replace('Bearer ', '');
    if (!token || !activeSessions[token]) {
      return res.status(401).json({ message: 'Not logged in.' });
    }
    const session = activeSessions[token];
    const user = db.users.find(u => u.id === session.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = req.headers['authorization']?.replace('Bearer ', '');
    if (token && activeSessions[token]) {
      delete activeSessions[token];
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // --- PRODUCT ENDPOINTS ---

  app.get('/api/products', (req, res) => {
    const { categoryId, search, sort } = req.query;
    let filtered = [...db.products];

    if (categoryId && categoryId !== 'all') {
      filtered = filtered.filter(p => p.categoryId === categoryId);
    }

    if (search) {
      const q = (search as string).toLowerCase().trim();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    if (sort) {
      if (sort === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sort === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      }
    }

    res.json(filtered);
  });

  app.get('/api/products/:id', (req, res) => {
    const product = db.products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(product);
  });

  app.post('/api/products', authenticate, requireAdmin, (req, res) => {
    const { name, description, price, imageUrl, categoryId, stock, isFeatured } = req.body;
    if (!name || !description || price === undefined || !imageUrl || !categoryId || stock === undefined) {
      return res.status(400).json({ message: 'Please provide all required product details.' });
    }

    const newProduct: Product = {
      id: 'prod-' + Date.now(),
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      imageUrl: imageUrl.trim(),
      categoryId,
      stock: parseInt(stock, 10),
      rating: 5.0,
      reviewCount: 0,
      isFeatured: !!isFeatured
    };

    db.products.push(newProduct);
    saveDB(db);
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', authenticate, requireAdmin, (req, res) => {
    const index = db.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { name, description, price, imageUrl, categoryId, stock, isFeatured } = req.body;
    const current = db.products[index];

    db.products[index] = {
      ...current,
      name: name !== undefined ? name.trim() : current.name,
      description: description !== undefined ? description.trim() : current.description,
      price: price !== undefined ? parseFloat(price) : current.price,
      imageUrl: imageUrl !== undefined ? imageUrl.trim() : current.imageUrl,
      categoryId: categoryId !== undefined ? categoryId : current.categoryId,
      stock: stock !== undefined ? parseInt(stock, 10) : current.stock,
      isFeatured: isFeatured !== undefined ? !!isFeatured : current.isFeatured
    };

    saveDB(db);
    res.json(db.products[index]);
  });

  app.delete('/api/products/:id', authenticate, requireAdmin, (req, res) => {
    const index = db.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const deleted = db.products.splice(index, 1);
    saveDB(db);
    res.json({ success: true, message: 'Product deleted.', product: deleted[0] });
  });

  // --- REVIEWS ---

  app.get('/api/products/:productId/reviews', (req, res) => {
    const reviews = db.reviews.filter(r => r.productId === req.params.productId);
    res.json(reviews);
  });

  app.post('/api/products/:productId/reviews', authenticate, (req, res) => {
    const { rating, comment } = req.body;
    const productId = req.params.productId;
    const user = (req as any).user;

    if (rating === undefined || !comment) {
      return res.status(400).json({ message: 'Please provide rating and review comment.' });
    }

    const newReview: Review = {
      id: 'rev-' + Date.now(),
      productId,
      userId: user.userId,
      userFullName: user.name,
      rating: parseInt(rating, 10),
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    };

    db.reviews.push(newReview);

    // Recalculate average product rating
    const productReviews = db.reviews.filter(r => r.productId === productId);
    const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;

    const prodIndex = db.products.findIndex(p => p.id === productId);
    if (prodIndex !== -1) {
      db.products[prodIndex].rating = parseFloat(avgRating.toFixed(1));
      db.products[prodIndex].reviewCount = productReviews.length;
    }

    saveDB(db);
    res.status(201).json(newReview);
  });

  // --- CATEGORIES ---

  app.get('/api/categories', (req, res) => {
    res.json(db.categories);
  });

  app.post('/api/categories', authenticate, requireAdmin, (req, res) => {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const newCategory: Category = {
      id: 'cat-' + Date.now(),
      name: name.trim(),
      description: (description || '').trim()
    };

    db.categories.push(newCategory);
    saveDB(db);
    res.status(201).json(newCategory);
  });

  app.put('/api/categories/:id', authenticate, requireAdmin, (req, res) => {
    const index = db.categories.findIndex(c => c.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const { name, description } = req.body;
    db.categories[index].name = name !== undefined ? name.trim() : db.categories[index].name;
    db.categories[index].description = description !== undefined ? description.trim() : db.categories[index].description;

    saveDB(db);
    res.json(db.categories[index]);
  });

  app.delete('/api/categories/:id', authenticate, requireAdmin, (req, res) => {
    const index = db.categories.findIndex(c => c.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    const deleted = db.categories.splice(index, 1);
    saveDB(db);
    res.json({ success: true, message: 'Category deleted.', category: deleted[0] });
  });

  // --- ORDERS ---

  app.get('/api/orders', authenticate, (req, res) => {
    const user = (req as any).user;
    if (user.role === 'Admin') {
      res.json(db.orders);
    } else {
      const userOrders = db.orders.filter(o => o.userId === user.userId);
      res.json(userOrders);
    }
  });

  app.post('/api/orders', authenticate, (req, res) => {
    const { items, shippingAddress, paymentMethod, totalAmount } = req.body;
    const user = (req as any).user;

    if (!items || !items.length || !shippingAddress || !paymentMethod || !totalAmount) {
      return res.status(400).json({ message: 'Incomplete order information.' });
    }

    // Verify stock and construct items
    const orderItems: OrderItem[] = [];
    const ordId = 'ord-' + (1000 + db.orders.length + 1);

    for (const item of items) {
      const prodIndex = db.products.findIndex(p => p.id === item.productId);
      if (prodIndex === -1) {
        return res.status(400).json({ message: `Product ${item.productName} not found in catalog.` });
      }

      const product = db.products[prodIndex];
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}. Only ${product.stock} left.` });
      }

      // Deduct stock
      db.products[prodIndex].stock -= item.quantity;

      orderItems.push({
        id: 'item-' + Date.now() + Math.random().toString(36).substr(2, 5),
        orderId: ordId,
        productId: product.id,
        productName: item.productName || product.name,
        productImage: product.imageUrl,
        quantity: item.quantity,
        unitPrice: product.price
      });
    }

    const newOrder: Order = {
      id: ordId,
      userId: user.userId,
      userEmail: user.email,
      userFullName: user.name,
      orderDate: new Date().toISOString(),
      totalAmount: parseFloat(totalAmount),
      shippingAddress,
      paymentMethod,
      status: 'Pending',
      items: orderItems
    };

    db.orders.push(newOrder);
    saveDB(db);
    res.status(201).json(newOrder);
  });

  app.put('/api/orders/:id/status', authenticate, requireAdmin, (req, res) => {
    const { status } = req.body;
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!status) {
      return res.status(400).json({ message: 'Please provide status.' });
    }

    order.status = status as OrderStatus;
    saveDB(db);
    res.json(order);
  });

  // --- ADMIN STATS ---

  app.get('/api/admin/stats', authenticate, requireAdmin, (req, res) => {
    const totalSales = db.orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const totalOrders = db.orders.length;
    const totalProducts = db.products.length;
    const totalUsers = db.users.length;

    // Revenue by category
    const categoryRevenue: Record<string, number> = {};
    db.categories.forEach(c => { categoryRevenue[c.name] = 0; });

    db.orders.forEach(o => {
      if (o.status === 'Cancelled') return;
      o.items.forEach(item => {
        const prod = db.products.find(p => p.id === item.productId);
        if (prod) {
          const cat = db.categories.find(c => c.id === prod.categoryId);
          if (cat) {
            categoryRevenue[cat.name] = (categoryRevenue[cat.name] || 0) + (item.quantity * item.unitPrice);
          }
        }
      });
    });

    // Recent orders (last 5)
    const recentOrders = [...db.orders]
      .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
      .slice(0, 5);

    // Best selling products (sorted by total quantity sold)
    const productSalesCount: Record<string, { name: string; salesCount: number; revenue: number; image: string }> = {};
    db.orders.forEach(o => {
      if (o.status === 'Cancelled') return;
      o.items.forEach(item => {
        if (!productSalesCount[item.productId]) {
          productSalesCount[item.productId] = {
            name: item.productName,
            salesCount: 0,
            revenue: 0,
            image: item.productImage
          };
        }
        productSalesCount[item.productId].salesCount += item.quantity;
        productSalesCount[item.productId].revenue += item.quantity * item.unitPrice;
      });
    });

    const bestSellers = Object.values(productSalesCount)
      .sort((a, b) => b.salesCount - a.salesCount)
      .slice(0, 5);

    res.json({
      totalSales: parseFloat(totalSales.toFixed(2)),
      totalOrders,
      totalProducts,
      totalUsers,
      categoryRevenue,
      recentOrders,
      bestSellers
    });
  });

  // --- USER MANAGEMENT ---

  app.get('/api/users', authenticate, requireAdmin, (req, res) => {
    // Return all users with password hashes stripped
    const safeUsers = db.users.map(u => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      createdAt: u.createdAt
    }));
    res.json(safeUsers);
  });

  app.put('/api/users/:id/role', authenticate, requireAdmin, (req, res) => {
    const { role } = req.body;
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (role !== 'Admin' && role !== 'User') {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    user.role = role;
    saveDB(db);
    res.json(user);
  });

  // Serve static assets in production, and run Vite dev server in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Red Store] full-stack server active at http://localhost:${PORT}`);
  });
}

startServer();
