
const express = require('express');

const router = express.Router();

const {
  registerUser,
  loginUser,
  updateProfile,
  changePassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// ===================================
// PUBLIC ROUTES
// ===================================

// Register new user
router.post('/register', registerUser);

// Login existing user
router.post('/login', loginUser);


// ===================================
// PROTECTED ROUTES
// ===================================

// Get logged-in user's profile
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User profile fetched successfully',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt
    }
  });
});

// Update user's profile
router.put('/profile', protect, updateProfile);

// Change user's password
router.put('/change-password', protect, changePassword);

module.exports = router;
