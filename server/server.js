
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
// MIDDLEWARE
// ===============================

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

app.use(express.json());

// ===============================
// HOME ROUTE
// ===============================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to ShopSphere API!',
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
// PAYMENT ROUTES (RAZORPAY)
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

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
});

// ===============================
// MONGODB CONNECTION
// ===============================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from your .env file');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from your .env file');
    }

    if (!process.env.RAZORPAY_KEY_ID) {
      throw new Error('RAZORPAY_KEY_ID is missing from your .env file');
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('RAZORPAY_KEY_SECRET is missing from your .env file');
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
