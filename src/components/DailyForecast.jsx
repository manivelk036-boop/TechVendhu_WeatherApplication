import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherInfo, formatTemp, fmtDay } from '../utils/helpers';

export default function DailyForecast() {
  const { weather, unit } = useWeather();
  if (!weather) return null;

  const { daily } = weather;

  // Temperature range for relative bar widths
  const absMin = Math.min(...daily.temperature_2m_min);
  const absMax = Math.max(...daily.temperature_2m_max);
  const range  = absMax - absMin || 1;

  return (
    <div className="glass-card p-4 sm:p-5 text-white animate-fade-in">
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
        <span>📅</span> 7-Day Forecast
      </h2>

      <div className="space-y-1">
        {daily.time.map((date, i) => {
          const info    = getWeatherInfo(daily.weather_code[i]);
          const lo      = daily.temperature_2m_min[i];
          const hi      = daily.temperature_2m_max[i];
          const precip  = daily.precipitation_probability_max[i];

          // Bar positioning (relative to week range)
          const barLeft  = ((lo - absMin) / range) * 100;
          const barWidth = ((hi - lo) / range) * 100;

          return (
            <div
              key={date}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/8 transition-colors"
              style={{ background: 'transparent' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {/* Day label */}
              <span className="w-20 text-white/70 text-sm shrink-0 font-medium">
                {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmtDay(date)}
              </span>

              {/* Weather emoji + label */}
              <span className="text-xl shrink-0">{info.emoji}</span>
              <span className="text-white/55 text-xs w-20 shrink-0 hidden sm:block truncate">
                {info.label}
              </span>

              {/* Precip chance */}
              {precip > 0 ? (
                <span className="text-blue-300 text-xs shrink-0 w-8 text-right">
                  {precip}%
                </span>
              ) : (
                <span className="w-8" />
              )}

              {/* Temp bar */}
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <span className="text-white/50 text-xs w-10 text-right shrink-0">
                  {formatTemp(lo, unit)}
                </span>
                <div className="flex-1 relative h-1.5 bg-white/10 rounded-full">
                  <div
                    className="absolute h-full rounded-full"
                    style={{
                      left: `${barLeft}%`,
                      width: `${Math.max(barWidth, 4)}%`,
                      background: 'linear-gradient(to right, #60a5fa, #fb923c)',
                    }}
                  />
                </div>
                <span className="text-white font-semibold text-xs w-10 shrink-0">
                  {formatTemp(hi, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
