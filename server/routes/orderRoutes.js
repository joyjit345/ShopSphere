
const express = require('express');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

const {
  protect,
  adminOnly
} = require('../middleware/authMiddleware');

// Customer routes
router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);

// Admin routes
router.get('/', protect, adminOnly, getAllOrders);

router.put(
  '/:id/status',
  protect,
  adminOnly,
  updateOrderStatus
);

// Customer order details
router.get('/:id', protect, getOrderById);

module.exports = router;
