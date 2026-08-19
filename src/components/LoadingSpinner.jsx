import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-16 text-white animate-fade-in">
      <div className="relative w-20 h-20">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-white/15" />
        {/* Spinning ring */}
        <div className="absolute inset-0 rounded-full border-4 border-white border-t-transparent animate-spin" />
        {/* Inner counter-spin ring */}
        <div
          className="absolute inset-3 rounded-full border-4 border-white/40 border-b-transparent animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.7s' }}
        />
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center text-2xl weather-emoji-float">
          🌤️
        </div>
      </div>
      <div className="text-center">
        <p className="text-white font-semibold text-lg">Fetching weather…</p>
        <p className="text-white/50 text-sm mt-1">Powered by Open-Meteo</p>
      </div>
    </div>
  );
}
