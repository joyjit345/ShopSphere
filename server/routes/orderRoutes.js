
const express = require('express');

const router = express.Router();

const { createOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

// Create a new order (logged-in users only)
router.post('/', protect, createOrder);

module.exports = router;
