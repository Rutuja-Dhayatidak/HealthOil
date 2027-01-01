const express = require("express");
const cors = require("cors");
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
app.use(cors());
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
app.use("/uploads", express.static("uploads"));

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
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {})
  });
});

module.exports = app;