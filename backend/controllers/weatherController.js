const axios = require('axios');

const GEO_API = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
const AQI_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';

// @desc    Search cities by query
// @route   GET /api/weather/search?q=London
// @access  Public
exports.searchCities = async (req, res) => {
  try {
    const { q, count = 8 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(200).json({ success: true, results: [] });
    }

    const { data } = await axios.get(GEO_API, {
      params: {
        name: q.trim(),
        count: Math.min(Number(count) || 8, 20),
        language: 'en',
        format: 'json',
      },
      timeout: 5000,
    });

    res.status(200).json({
      success: true,
      count: data.results ? data.results.length : 0,
      results: data.results || [],
    });
  } catch (error) {
    console.error('Error searching cities:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to search cities. Please try again.',
      error: error.message,
    });
  }
};

// @desc    Get detailed weather forecast (Current, Hourly, Daily)
// @route   GET /api/weather/forecast?lat=51.5&lon=-0.12
// @access  Public
exports.getForecast = async (req, res) => {
  try {
    const { lat, lon, days = 7 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both latitude and longitude query parameters.',
      });
    }

    const { data } = await axios.get(WEATHER_API, {
      params: {
        latitude: lat,
        longitude: lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'is_day',
          'precipitation',
          'weather_code',
          'cloud_cover',
          'wind_speed_10m',
          'wind_direction_10m',
          'wind_gusts_10m',
          'surface_pressure',
          'visibility',
          'uv_index',
        ].join(','),
        hourly: [
          'temperature_2m',
          'weather_code',
          'precipitation_probability',
          'wind_speed_10m',
          'relative_humidity_2m',
        ].join(','),
        daily: [
          'weather_code',
          'temperature_2m_max',
          'temperature_2m_min',
          'sunrise',
          'sunset',
          'precipitation_sum',
          'wind_speed_10m_max',
          'uv_index_max',
          'precipitation_probability_max',
        ].join(','),
        timezone: 'auto',
        forecast_days: Math.min(Number(days) || 7, 14),
      },
      timeout: 8000,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error fetching weather forecast:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather forecast.',
      error: error.message,
    });
  }
};

// @desc    Get Air Quality Index and pollutants
// @route   GET /api/weather/aqi?lat=51.5&lon=-0.12
// @access  Public
exports.getAirQuality = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        message: 'Please provide latitude and longitude query parameters.',
      });
    }

    const { data } = await axios.get(AQI_API, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone',
      },
      timeout: 5000,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error fetching air quality:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch air quality data.',
      error: error.message,
    });
  }
};

// @desc    Reverse geocode coordinates to city & country
// @route   GET /api/weather/reverse-geocode?lat=51.5&lon=-0.12
// @access  Public
exports.reverseGeocode = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        message: 'Please provide latitude and longitude parameters.',
      });
    }

    const { data } = await axios.get(NOMINATIM, {
      params: { lat, lon, format: 'json' },
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'TechVedu-Weather-App/1.0',
      },
      timeout: 5000,
    });

    const addr = data.address || {};
    const city =
      addr.city || addr.town || addr.village || addr.municipality || addr.county || 'My Location';
    const country = addr.country_code ? addr.country_code.toUpperCase() : '';

    res.status(200).json({
      success: true,
      city,
      country,
      displayName: data.display_name || `${city}, ${country}`,
    });
  } catch (error) {
    console.warn('Reverse geocode fallback:', error.message);
    res.status(200).json({
      success: true,
      city: 'My Location',
      country: '',
      displayName: 'My Location',
    });
  }
};
