const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updatePreferences,
  getFavorites,
  addFavorite,
  removeFavorite,
  addHistory,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public auth routes
router.post('/register', register);
router.post('/login', login);

// Protected user routes
router.get('/me', protect, getMe);
router.put('/preferences', protect, updatePreferences);
router.get('/favorites', protect, getFavorites);
router.post('/favorites', protect, addFavorite);
router.delete('/favorites/:city', protect, removeFavorite);
router.post('/history', protect, addHistory);

module.exports = router;
