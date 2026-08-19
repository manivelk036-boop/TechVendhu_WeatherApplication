import React from 'react';
import { useWeather } from '../context/WeatherContext';

export default function Favorites() {
  const { favorites, fetchWeather, removeFavorite } = useWeather();

  if (favorites.length === 0) {
    return (
      <div className="px-4 py-3 text-center text-white/50 text-sm">
        No saved cities yet — click 🤍 on a city to add it here.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto animate-slide-down">
      <span className="text-white/40 text-xs shrink-0 font-medium uppercase tracking-wider">
        Saved
      </span>
      {favorites.map((fav) => (
        <div
          key={`${fav.city}-${fav.country}`}
          className="flex items-center gap-1 glass-button px-3 py-1.5 shrink-0 group"
        >
          <button
            onClick={() => fetchWeather(fav.lat, fav.lon, fav.city, fav.country)}
            className="flex items-center gap-1.5 text-sm font-medium text-white"
          >
            <span>📍</span>
            <span>{fav.city}</span>
            {fav.country && (
              <span className="text-white/50 text-xs">{fav.country}</span>
            )}
          </button>
          <button
            onClick={() => removeFavorite(fav.city)}
            className="text-white/30 hover:text-red-400 ml-1 text-xs transition-colors leading-none"
            title="Remove"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
