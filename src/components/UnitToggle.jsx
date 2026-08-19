import React from 'react';
import { useWeather } from '../context/WeatherContext';

export default function UnitToggle() {
  const { unit, toggleUnit } = useWeather();

  return (
    <button
      onClick={toggleUnit}
      className="glass-button px-3 py-2 font-bold text-sm tracking-wide"
      title={`Switch to °${unit === 'C' ? 'F' : 'C'}`}
      aria-label="Toggle temperature unit"
    >
      <span className={unit === 'C' ? 'opacity-100' : 'opacity-40'}>°C</span>
      <span className="mx-1 opacity-30">/</span>
      <span className={unit === 'F' ? 'opacity-100' : 'opacity-40'}>°F</span>
    </button>
  );
}
