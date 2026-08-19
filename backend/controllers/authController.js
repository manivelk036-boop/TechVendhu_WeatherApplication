const jwt = require('jsonwebtoken');
const User = require('../models/User');
const memoryStore = require('../services/memoryStore');
const { getDBStatus } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'tv_ultra_secret_jwt_key_2026_techvedu_weather';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    let user;
    if (getDBStatus()) {
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists.',
        });
      }
      user = await User.create({ name, email, password });
    } else {
      try {
        user = await memoryStore.createUser({ name, email, password });
      } catch (err) {
        return res.status(400).json({ success: false, message: err.message });
      }
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        favorites: user.favorites || [],
      },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to register user.',
      error: error.message,
    });
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    let user;
    let isMatch = false;

    if (getDBStatus()) {
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    } else {
      user = await memoryStore.findByEmail(email, true);
      if (user) {
        isMatch = await memoryStore.matchPassword(password, user.password);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        favorites: user.favorites || [],
        searchHistory: user.searchHistory || [],
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to login.',
      error: error.message,
    });
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update user preferences (unit, theme, defaultCity)
// @route   PUT /api/auth/preferences
// @access  Private
exports.updatePreferences = async (req, res) => {
  try {
    const { unit, theme, defaultCity } = req.body;
    const newPrefs = {};
    if (unit) newPrefs.unit = unit;
    if (theme) newPrefs.theme = theme;
    if (defaultCity) newPrefs.defaultCity = defaultCity;

    let updatedUser;

    if (getDBStatus()) {
      updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { preferences: { ...req.user.preferences, ...newPrefs } } },
        { new: true }
      ).select('-password');
    } else {
      updatedUser = await memoryStore.updatePreferences(req.user._id, newPrefs);
    }

    res.status(200).json({
      success: true,
      preferences: updatedUser.preferences,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update preferences.' });
  }
};

// @desc    Get user's favorites
// @route   GET /api/auth/favorites
// @access  Private
exports.getFavorites = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      favorites: req.user.favorites || [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch favorites.' });
  }
};

// @desc    Add a city to favorites
// @route   POST /api/auth/favorites
// @access  Private
exports.addFavorite = async (req, res) => {
  try {
    const { city, country, lat, lon } = req.body;

    if (!city || lat == null || lon == null) {
      return res.status(400).json({
        success: false,
        message: 'City name, latitude, and longitude are required.',
      });
    }

    let favorites;

    if (getDBStatus()) {
      const user = await User.findById(req.user._id);
      const exists = user.favorites.some((f) => f.city.toLowerCase() === city.toLowerCase());
      if (!exists) {
        user.favorites.push({ city, country, lat, lon });
        await user.save();
      }
      favorites = user.favorites;
    } else {
      favorites = await memoryStore.addFavorite(req.user._id, { city, country, lat, lon });
    }

    res.status(200).json({
      success: true,
      favorites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add favorite.' });
  }
};

// @desc    Remove a city from favorites
// @route   DELETE /api/auth/favorites/:city
// @access  Private
exports.removeFavorite = async (req, res) => {
  try {
    const { city } = req.params;

    let favorites;

    if (getDBStatus()) {
      const user = await User.findById(req.user._id);
      user.favorites = user.favorites.filter(
        (f) => f.city.toLowerCase() !== decodeURIComponent(city).toLowerCase()
      );
      await user.save();
      favorites = user.favorites;
    } else {
      favorites = await memoryStore.removeFavorite(req.user._id, decodeURIComponent(city));
    }

    res.status(200).json({
      success: true,
      favorites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove favorite.' });
  }
};

// @desc    Add query to search history
// @route   POST /api/auth/history
// @access  Private
exports.addHistory = async (req, res) => {
  try {
    const { query, city, country, lat, lon } = req.body;

    if (!query) {
      return res.status(400).json({ success: false, message: 'Query is required.' });
    }

    let history;

    if (getDBStatus()) {
      const user = await User.findById(req.user._id);
      user.searchHistory.unshift({ query, city, country, lat, lon });
      if (user.searchHistory.length > 20) user.searchHistory.pop();
      await user.save();
      history = user.searchHistory;
    } else {
      history = await memoryStore.addSearchHistory(req.user._id, {
        query,
        city,
        country,
        lat,
        lon,
      });
    }

    res.status(200).json({
      success: true,
      searchHistory: history,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save search history.' });
  }
};
