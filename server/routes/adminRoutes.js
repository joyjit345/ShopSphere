const express = require('express');
const router = express.Router();

const { getAllCustomers } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Get all customers
// GET /api/admin/customers
// Access: Admin only
router.get('/customers', protect, adminOnly, getAllCustomers);

module.exports = router;