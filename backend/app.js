const express = require("express");
const cors = require("cors");
const { validateSecurityConfig, corsOptions, trustProxy } = require('./config/security');
validateSecurityConfig();
const { sanitizeRequestMiddleware } = require("./utils/sanitize");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const vendorProductRoutes = require("./routes/vendorProductRoutes");
const publicShopRoutes = require("./routes/publicShopRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const cityRoutes = require("./routes/cityRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const rightSidebarNewsRoutes = require("./routes/rightSidebarNewsRoutes");

const app = express();

// Middleware
app.set('trust proxy', trustProxy());
app.use(cors(corsOptions()));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sanitizeRequestMiddleware);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/cities", cityRoutes);
app.use("/api/admin/right-sidebar-news", rightSidebarNewsRoutes);
app.use("/api/cities", cityRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/v1/vendor", vendorProductRoutes);
app.use("/api/public", publicShopRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use('/uploads', (req, res, next) => {
  // KYC files must never be delivered through the public static directory.
  if (!req.path.startsWith('/news/')) return res.status(404).json({ success: false, message: 'Asset not found' });
  next();
}, express.static(require('path').join(__dirname, 'uploads')));

// Test Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API is running..."
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR:', err);
  const status = err.code?.startsWith('LIMIT_') ? 413 : err.status || 500;
  res.status(status).json({
    success: false,
    message: status < 500 ? err.message : 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {})
  });
});

module.exports = app;
