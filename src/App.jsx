import React, { useState } from 'react';
import { useWeather } from './context/WeatherContext';
import { getWeatherInfo } from './utils/helpers';

import SearchBar       from './components/SearchBar';
import CurrentWeather  from './components/CurrentWeather';
import HourlyForecast  from './components/HourlyForecast';
import DailyForecast   from './components/DailyForecast';
import AirQuality      from './components/AirQuality';
import WeatherMap      from './components/WeatherMap';
import Favorites       from './components/Favorites';
import ThemeToggle     from './components/ThemeToggle';
import UnitToggle      from './components/UnitToggle';
import LoadingSpinner  from './components/LoadingSpinner';
import AuthModal       from './components/AuthModal';

// ── Background gradients keyed by weather type ──────────────────────────────
const GRADIENTS = {
  sunnyDay:   'from-orange-500 via-amber-400 to-sky-500',
  sunnyNight: 'from-indigo-900 via-slate-900 to-purple-900',
  cloudy:     'from-slate-600 via-slate-500 to-blue-600',
  fog:        'from-slate-500 via-gray-500 to-slate-500',
  rainy:      'from-slate-700 via-blue-900 to-slate-700',
  snowy:      'from-sky-700 via-slate-600 to-indigo-700',
  stormy:     'from-slate-900 via-purple-950 to-gray-900',
  default:    'from-sky-600 via-blue-700 to-indigo-700',
};

function getBg(weather) {
  if (!weather) return GRADIENTS.default;
  const info  = getWeatherInfo(weather.current.weather_code);
  const isDay = Boolean(weather.current.is_day);
  if (info.bg === 'sunny') return isDay ? GRADIENTS.sunnyDay : GRADIENTS.sunnyNight;
  return GRADIENTS[info.bg] || GRADIENTS.default;
}

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const { weather, loading, error, location, user } = useWeather();
  const [showMap,       setShowMap]       = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const bg = getBg(weather);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bg} transition-all duration-[1200ms]`}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center gap-2 sm:gap-3">
          {/* Logo */}
          <a
            href="/"
            className="flex items-center gap-2 shrink-0 group"
            onClick={(e) => e.preventDefault()}
          >
            <span className="text-2xl group-hover:animate-float transition-all">🌤️</span>
            <div className="hidden sm:block leading-none">
              <span className="font-black text-white text-base tracking-tight">TechVedu</span>
              <span className="block text-white/50 text-[10px] font-medium uppercase tracking-widest">
                Weather
              </span>
            </div>
          </a>

          {/* Search bar */}
          <div className="flex-1 min-w-0 max-w-xl">
            <SearchBar />
          </div>

          {/* Control buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <UnitToggle />
            <ThemeToggle />

            {/* Favorites toggle */}
            <button
              onClick={() => setShowFavorites((v) => !v)}
              className={`glass-button p-2.5 text-lg leading-none ${showFavorites ? 'bg-white/25' : ''}`}
              title="Saved cities"
              aria-label="Toggle favorites"
            >
              ❤️
            </button>

            {/* Map toggle */}
            <button
              onClick={() => setShowMap((v) => !v)}
              className={`glass-button p-2.5 text-lg leading-none ${showMap ? 'bg-white/25' : ''}`}
              title="Toggle map"
              aria-label="Toggle map"
            >
              🗺️
            </button>

            {/* User Account / Auth Button */}
            <button
              onClick={() => setShowAuthModal(true)}
              className={`glass-button px-3 py-2 text-sm font-semibold flex items-center gap-1.5 ${
                user ? 'bg-blue-500/30 border-blue-400/40 text-blue-100' : ''
              }`}
              title={user ? `Signed in as ${user.name}` : 'Sign In / Register'}
              aria-label="Account"
            >
              <span>{user ? '👤' : '🔑'}</span>
              <span className="hidden md:inline max-w-[80px] truncate">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </button>
          </div>
        </div>

        {/* Favorites panel (slides down under header) */}
        {showFavorites && (
          <div className="border-t border-white/10 animate-slide-down">
            <Favorites />
          </div>
        )}
      </header>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-5">

        {/* Loading */}
        {loading && <LoadingSpinner />}

        {/* Error */}
        {!loading && error && (
          <div className="glass-card p-8 text-center text-white animate-fade-in">
            <span className="text-5xl block mb-3">⚠️</span>
            <p className="text-xl font-bold mb-1">Something went wrong</p>
            <p className="text-white/60 text-sm">{error}</p>
          </div>
        )}

        {/* ── Weather content ─────────────────────────────────────────────── */}
        {!loading && weather && (
          <>
            {/* Current weather hero */}
            <CurrentWeather />

            {/* Hourly forecast */}
            <HourlyForecast />

            {/* 7-day + AQI side-by-side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <DailyForecast />
              <AirQuality />
            </div>

            {/* Map (toggle) */}
            {showMap && <WeatherMap />}
          </>
        )}
      </main>

      {/* ── Auth Modal ──────────────────────────────────────────────────────── */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="text-center text-white/30 text-xs py-6 px-4">
        <p>
          © {new Date().getFullYear()}{' '}
          <span className="font-semibold text-white/50">TechVedu Weather</span>
          {' '}· Backend API on{' '}
          <span className="text-white/60 font-mono">localhost:5000</span>
          {' '}· Data by{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-white/60 transition-colors"
          >
            Open-Meteo
          </a>
          {location && (
            <span className="block mt-1 text-white/20">
              Showing weather for {location.city}
              {location.country && `, ${location.country}`}
            </span>
          )}
        </p>
      </footer>
    </div>
  );
}
