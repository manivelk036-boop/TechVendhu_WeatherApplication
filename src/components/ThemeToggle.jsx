import React from 'react';
import { useWeather } from '../context/WeatherContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useWeather();

  return (
    <button
      onClick={toggleTheme}
      className="glass-button p-2.5 text-xl leading-none"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
