
const express = require('express');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById
} = require('../controllers/orderController');

const { protect } = require('../middleware/authMiddleware');

// Create a new order
router.post('/', protect, createOrder);

// Get logged-in user's orders
router.get('/myorders', protect, getMyOrders);

// Get individual order details
router.get('/:id', protect, getOrderById);

module.exports = router;
