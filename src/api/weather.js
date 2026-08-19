import axios from 'axios';

const BACKEND_BASE = 'http://localhost:5000/api';

// Direct fallback URLs if backend is temporarily unreachable
const GEO_API    = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
const AQI_API    = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const NOMINATIM  = 'https://nominatim.openstreetmap.org/reverse';

/** Search cities by name → returns array of results */
export const searchCity = async (query) => {
  if (!query || query.trim().length < 2) return [];

  // Try backend proxy first
  try {
    const { data } = await axios.get(`${BACKEND_BASE}/weather/search`, {
      params: { q: query.trim() },
      timeout: 3500,
    });
    return data.results || [];
  } catch {
    // Fallback directly to Open-Meteo
    const { data } = await axios.get(GEO_API, {
      params: { name: query.trim(), count: 8, language: 'en', format: 'json' },
    });
    return data.results || [];
  }
};

/** Fetch full forecast for a lat/lon */
export const getWeather = async (lat, lon) => {
  // Try backend proxy first
  try {
    const { data } = await axios.get(`${BACKEND_BASE}/weather/forecast`, {
      params: { lat, lon },
      timeout: 4500,
    });
    return data.data;
  } catch {
    // Fallback directly to Open-Meteo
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
        forecast_days: 7,
      },
    });
    return data;
  }
};

/** Fetch Air Quality Index for a lat/lon */
export const getAirQuality = async (lat, lon) => {
  // Try backend proxy first
  try {
    const { data } = await axios.get(`${BACKEND_BASE}/weather/aqi`, {
      params: { lat, lon },
      timeout: 4000,
    });
    return data.data;
  } catch {
    // Fallback directly to Open-Meteo
    const { data } = await axios.get(AQI_API, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone',
      },
    });
    return data;
  }
};

/** Reverse-geocode coordinates → city name */
export const reverseGeocode = async (lat, lon) => {
  // Try backend proxy first
  try {
    const { data } = await axios.get(`${BACKEND_BASE}/weather/reverse-geocode`, {
      params: { lat, lon },
      timeout: 3500,
    });
    return { city: data.city, country: data.country };
  } catch {
    // Fallback directly to Nominatim
    try {
      const { data } = await axios.get(NOMINATIM, {
        params: { lat, lon, format: 'json' },
        headers: { 'Accept-Language': 'en' },
      });
      const addr = data.address || {};
      const city =
        addr.city || addr.town || addr.village || addr.county || 'My Location';
      const country = addr.country_code?.toUpperCase() || '';
      return { city, country };
    } catch {
      return { city: 'My Location', country: '' };
    }
  }
};

// ── Auth API calls ─────────────────────────────────────────────────────────

export const registerUser = async (name, email, password) => {
  const { data } = await axios.post(`${BACKEND_BASE}/auth/register`, {
    name,
    email,
    password,
  });
  return data;
};

export const loginUser = async (email, password) => {
  const { data } = await axios.post(`${BACKEND_BASE}/auth/login`, {
    email,
    password,
  });
  return data;
};

export const syncPreferences = async (token, prefs) => {
  const { data } = await axios.put(
    `${BACKEND_BASE}/auth/preferences`,
    prefs,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};

export const syncAddFavorite = async (token, fav) => {
  const { data } = await axios.post(
    `${BACKEND_BASE}/auth/favorites`,
    fav,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};

export const syncRemoveFavorite = async (token, city) => {
  const { data } = await axios.delete(
    `${BACKEND_BASE}/auth/favorites/${encodeURIComponent(city)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};
