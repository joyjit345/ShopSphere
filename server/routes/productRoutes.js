
const express = require('express');
const router = express.Router();

// ==========================================
// IMPORT CONTROLLERS
// ==========================================

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

// ==========================================
// IMPORT MIDDLEWARE
// ==========================================

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware');

const upload = require('../middleware/uploadMiddleware');


// ==========================================
// PUBLIC ROUTES
// ==========================================

// GET /api/products
// Access: Public
router.get('/', getProducts);

// GET /api/products/:id
// Access: Public
router.get('/:id', getProductById);


// ==========================================
// ADMIN-ONLY ROUTES
// ==========================================

// POST /api/products
// Access: Admin
// Upload field name: image
router.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  createProduct
);


// ==========================================
// UPDATE PRODUCT
// PUT /api/products/:id
// Access: Admin
// Image upload is optional
// ==========================================

router.put(
  '/:id',
  protect,
  adminOnly,
  upload.single('image'),
  updateProduct
);


// ==========================================
// DELETE PRODUCT
// DELETE /api/products/:id
// Access: Admin
// ==========================================

router.delete(
  '/:id',
  protect,
  adminOnly,
  deleteProduct
);


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
