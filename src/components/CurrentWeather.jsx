import React from 'react';
import { useWeather } from '../context/WeatherContext';
import {
  getWeatherInfo, formatTemp, windDir, fmtSunTime, fmtFullDate, uvLabel,
} from '../utils/helpers';

export default function CurrentWeather() {
  const { weather, location, unit, addFavorite, removeFavorite, isFavorite } = useWeather();
  if (!weather || !location) return null;

  const { current, daily } = weather;
  const info  = getWeatherInfo(current.weather_code);
  const fav   = isFavorite(location.city);

  const handleFav = () => {
    if (fav) removeFavorite(location.city);
    else addFavorite({ city: location.city, country: location.country, lat: location.lat, lon: location.lon });
  };

  return (
    <div className="glass-card p-5 sm:p-7 text-white animate-fade-in">
      {/* Top row: Location + Temp */}
      <div className="flex flex-wrap items-start justify-between gap-6">
        {/* Left: Location info */}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{location.city}</h1>
            {location.country && (
              <span className="text-white/50 text-xl font-light">{location.country}</span>
            )}
            <button
              onClick={handleFav}
              className="text-2xl hover:scale-125 transition-transform duration-200"
              title={fav ? 'Remove from favorites' : 'Add to favorites'}
            >
              {fav ? '❤️' : '🤍'}
            </button>
          </div>
          <p className="text-white/55 text-sm mt-1">{fmtFullDate()}</p>
          <p className="text-white/80 mt-2 text-lg font-semibold">{info.label}</p>
          <p className="text-white/50 text-sm mt-0.5">
            {current.is_day ? '🌅 Daytime' : '🌃 Nighttime'} ·{' '}
            {current.cloud_cover}% cloud cover
          </p>
        </div>

        {/* Right: Big temperature */}
        <div className="text-right flex flex-col items-end">
          <div className="flex items-center gap-3">
            <span className="text-6xl sm:text-7xl weather-emoji-float leading-none">
              {info.emoji}
            </span>
            <span className="text-6xl sm:text-7xl font-black leading-none">
              {formatTemp(current.temperature_2m, unit)}
            </span>
          </div>
          <p className="text-white/60 text-sm mt-2">
            Feels like{' '}
            <span className="font-semibold text-white/80">
              {formatTemp(current.apparent_temperature, unit)}
            </span>
          </p>
          <p className="text-white/50 text-sm mt-1">
            ↑ {formatTemp(daily.temperature_2m_max[0], unit)} &nbsp;·&nbsp; ↓ {formatTemp(daily.temperature_2m_min[0], unit)}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
        <Stat icon="💧" label="Humidity"   value={`${current.relative_humidity_2m}%`} />
        <Stat
          icon="💨" label="Wind"
          value={`${Math.round(current.wind_speed_10m)} km/h`}
          sub={windDir(current.wind_direction_10m)}
        />
        <Stat icon="🌬️" label="Gusts"      value={`${Math.round(current.wind_gusts_10m)} km/h`} />
        <Stat
          icon="🔭" label="Visibility"
          value={current.visibility != null
            ? `${(current.visibility / 1000).toFixed(1)} km`
            : '—'
          }
        />
        <Stat
          icon="☀️" label="UV Index"
          value={current.uv_index?.toFixed(1) ?? '—'}
          sub={uvLabel(current.uv_index)}
        />
        <Stat icon="⬇️" label="Pressure"   value={`${Math.round(current.surface_pressure)} hPa`} />
      </div>

      {/* Sun + precipitation row */}
      <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t border-white/10">
        <InfoChip icon="🌅" label="Sunrise" value={fmtSunTime(daily.sunrise[0])} />
        <InfoChip icon="🌇" label="Sunset"  value={fmtSunTime(daily.sunset[0])} />
        <InfoChip icon="🌧️" label="Rain today" value={`${daily.precipitation_sum[0]} mm`} />
        <InfoChip icon="🌂" label="Rain chance" value={`${daily.precipitation_probability_max[0]}%`} />
      </div>
    </div>
  );
}

function Stat({ icon, label, value, sub }) {
  return (
    <div className="stat-chip flex flex-col items-center gap-0.5">
      <span className="text-xl">{icon}</span>
      <p className="text-white/55 text-xs mt-0.5">{label}</p>
      <p className="text-white font-bold text-sm">{value}</p>
      {sub && <p className="text-white/50 text-xs">{sub}</p>}
    </div>
  );
}

function InfoChip({ icon, label, value }) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-white/60">
      <span>{icon}</span>
      <span className="text-white/40">{label}:</span>
      <span className="text-white/80 font-medium">{value}</span>
    </div>
  );
}
