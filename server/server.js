
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// ===============================
// IMPORT ROUTES
// ===============================

const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ===============================
// CORS CONFIGURATION
// ===============================

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header
    // (e.g. server-to-server requests and health checks)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log('Blocked by CORS:', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ===============================
// BODY PARSING
// ===============================

app.use(express.json());

// ===============================
// HOME / HEALTH CHECK ROUTE
// ===============================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to ShopSphere API!',
    status: 'Server is running',
  });
});

// ===============================
// PRODUCT ROUTES
// ===============================

app.use('/api/products', productRoutes);

// ===============================
// AUTHENTICATION ROUTES
// ===============================

app.use('/api/auth', authRoutes);

// ===============================
// ORDER ROUTES
// ===============================

app.use('/api/orders', orderRoutes);

// ===============================
// PAYMENT ROUTES
// ===============================

app.use('/api/payments', paymentRoutes);

// ===============================
// ADMIN ROUTES
// ===============================

app.use('/api/admin', adminRoutes);

// ===============================
// NOT FOUND ROUTE
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================

app.use((error, req, res, next) => {
  console.error('Server Error:', error.message);

  const statusCode = error.message === 'Not allowed by CORS'
    ? 403
    : 500;

  res.status(statusCode).json({
    success: false,
    message: error.message === 'Not allowed by CORS'
      ? 'Origin not allowed'
      : 'Internal Server Error',
  });
});

// ===============================
// MONGODB CONNECTION
// ===============================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing');
    }

    if (!process.env.RAZORPAY_KEY_ID) {
      throw new Error('RAZORPAY_KEY_ID is missing');
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('RAZORPAY_KEY_SECRET is missing');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`ShopSphere server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Server Startup Failed:', error.message);
    process.exit(1);
  }
};

startServer();
