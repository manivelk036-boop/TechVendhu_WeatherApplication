import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  getWeather,
  getAirQuality,
  reverseGeocode,
  registerUser,
  loginUser,
  syncPreferences,
  syncAddFavorite,
  syncRemoveFavorite,
} from '../api/weather';

const WeatherContext = createContext(null);

export const useWeather = () => useContext(WeatherContext);

export function WeatherProvider({ children }) {
  const [location, setLocation]     = useState(null);
  const [weather, setWeather]       = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  // User auth state
  const [user, setUser]   = useState(() => {
    const saved = localStorage.getItem('tv_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('tv_token') || null);

  // Persisted prefs
  const [unit, setUnit]       = useState(() => localStorage.getItem('tv_unit') || 'C');
  const [theme, setTheme]     = useState(() => localStorage.getItem('tv_theme') || 'dark');
  const [favorites, setFavorites] = useState(
    () => JSON.parse(localStorage.getItem('tv_favorites') || '[]')
  );

  // Apply dark / light class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('tv_theme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('tv_unit', unit); }, [unit]);
  useEffect(() => { localStorage.setItem('tv_favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => {
    if (token) localStorage.setItem('tv_token', token);
    else localStorage.removeItem('tv_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('tv_user', JSON.stringify(user));
    else localStorage.removeItem('tv_user');
  }, [user]);

  // ── Core fetch ─────────────────────────────────────────────────────────────
  const fetchWeather = useCallback(async (lat, lon, city, country) => {
    setLoading(true);
    setError(null);
    try {
      const [w, aq] = await Promise.all([
        getWeather(lat, lon),
        getAirQuality(lat, lon),
      ]);
      setWeather(w);
      setAirQuality(aq);
      setLocation({ lat, lon, city, country });
    } catch (err) {
      console.error(err);
      setError('Could not load weather data. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Geolocation on first load ──────────────────────────────────────────────
  useEffect(() => {
    const fallback = () => fetchWeather(40.7128, -74.006, 'New York', 'US');

    if (!navigator.geolocation) { fallback(); return; }

    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        const { city, country } = await reverseGeocode(latitude, longitude);
        fetchWeather(latitude, longitude, city, country);
      },
      fallback,
      { timeout: 8000 }
    );
  }, [fetchWeather]);

  // ── Favorites helpers ──────────────────────────────────────────────────────
  const addFavorite = async (fav) => {
    setFavorites((prev) =>
      prev.some((f) => f.city.toLowerCase() === fav.city.toLowerCase())
        ? prev
        : [...prev, fav]
    );

    if (token) {
      try {
        await syncAddFavorite(token, fav);
      } catch (err) {
        console.warn('Could not sync favorite to backend:', err.message);
      }
    }
  };

  const removeFavorite = async (city) => {
    setFavorites((prev) =>
      prev.filter((f) => f.city.toLowerCase() !== city.toLowerCase())
    );

    if (token) {
      try {
        await syncRemoveFavorite(token, city);
      } catch (err) {
        console.warn('Could not sync removal to backend:', err.message);
      }
    }
  };

  const isFavorite = (city) =>
    favorites.some((f) => f.city.toLowerCase() === city.toLowerCase());

  // ── Unit / Theme toggles ───────────────────────────────────────────────────
  const toggleUnit = () => {
    const newUnit = unit === 'C' ? 'F' : 'C';
    setUnit(newUnit);
    if (token) {
      syncPreferences(token, { unit: newUnit }).catch(() => {});
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (token) {
      syncPreferences(token, { theme: newTheme }).catch(() => {});
    }
  };

  // ── Auth actions ──────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const data = await loginUser(email, password);
    setToken(data.token);
    setUser(data.user);
    if (data.user.favorites && data.user.favorites.length > 0) {
      setFavorites(data.user.favorites);
    }
    if (data.user.preferences?.unit) {
      setUnit(data.user.preferences.unit);
    }
    if (data.user.preferences?.theme) {
      setTheme(data.user.preferences.theme);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const data = await registerUser(name, email, password);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <WeatherContext.Provider
      value={{
        location, weather, airQuality, loading, error,
        unit, theme, favorites, user, token,
        fetchWeather, toggleUnit, toggleTheme,
        addFavorite, removeFavorite, isFavorite,
        login, register, logout,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}
