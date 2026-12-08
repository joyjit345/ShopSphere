
const express = require('express');
const router = express.Router();

const {
  createRazorpayOrder,
  verifyRazorpayPayment
} = require('../controllers/paymentController');

const { protect } = require('../middleware/authMiddleware');

// Create Razorpay payment order
router.post(
  '/razorpay/order/:orderId',
  protect,
  createRazorpayOrder
);

// Verify Razorpay payment
router.post(
  '/razorpay/verify',
  protect,
  verifyRazorpayPayment
);

module.exports = router;
