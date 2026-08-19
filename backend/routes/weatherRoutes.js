const express = require('express');
const router = express.Router();
const {
  searchCities,
  getForecast,
  getAirQuality,
  reverseGeocode,
} = require('../controllers/weatherController');
const { cacheMiddleware } = require('../middleware/cache');

// Cached proxy routes
// Search cache: 30 minutes (1800s)
router.get('/search', cacheMiddleware(1800), searchCities);

// Forecast cache: 10 minutes (600s)
router.get('/forecast', cacheMiddleware(600), getForecast);

// AQI cache: 15 minutes (900s)
router.get('/aqi', cacheMiddleware(900), getAirQuality);

// Reverse geocode cache: 24 hours (86400s)
router.get('/reverse-geocode', cacheMiddleware(86400), reverseGeocode);

module.exports = router;
