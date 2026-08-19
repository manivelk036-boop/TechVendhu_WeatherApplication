import React, { useRef } from 'react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherInfo, formatTemp, fmtHour } from '../utils/helpers';

export default function HourlyForecast() {
  const { weather, unit } = useWeather();
  const scrollRef = useRef(null);

  if (!weather) return null;

  // Start from the current hour
  const nowIdx = weather.hourly.time.findIndex((t) => new Date(t) > new Date());
  const startIdx = Math.max(0, nowIdx - 1);
  const slice = weather.hourly.time.slice(startIdx, startIdx + 25);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <div className="glass-card p-4 sm:p-5 text-white animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <span>⏰</span> 24-Hour Forecast
        </h2>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="glass-button p-1.5 text-sm" aria-label="Scroll left">◀</button>
          <button onClick={() => scroll(1)}  className="glass-button p-1.5 text-sm" aria-label="Scroll right">▶</button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-1 hourly-scroll snap-x"
        style={{ scrollbarWidth: 'thin' }}
      >
        {slice.map((time, i) => {
          const idx  = startIdx + i;
          const code = weather.hourly.weather_code[idx];
          const temp = weather.hourly.temperature_2m[idx];
          const prob = weather.hourly.precipitation_probability[idx];
          const wind = weather.hourly.wind_speed_10m[idx];
          const info = getWeatherInfo(code);
          const isNow = i === 0 || (i === 1 && nowIdx === startIdx);

          return (
            <div
              key={time}
              className={`
                flex flex-col items-center gap-1.5 rounded-xl p-3 min-w-[76px] snap-start
                transition-all duration-200 cursor-default
                ${isNow
                  ? 'bg-white/25 border border-white/30'
                  : 'bg-white/8 hover:bg-white/15 border border-transparent'}
              `}
              style={!isNow ? { background: 'rgba(255,255,255,0.08)' } : {}}
            >
              <span className={`text-xs font-semibold ${isNow ? 'text-white' : 'text-white/60'}`}>
                {isNow ? 'Now' : fmtHour(time)}
              </span>
              <span className="text-2xl leading-none">{info.emoji}</span>
              <span className="font-bold text-sm text-white">
                {formatTemp(temp, unit)}
              </span>
              {prob > 10 && (
                <span className="text-blue-300 text-xs flex items-center gap-0.5">
                  <span>💧</span>{prob}%
                </span>
              )}
              <span className="text-white/40 text-xs">{Math.round(wind)} <span className="text-[9px]">km/h</span></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
