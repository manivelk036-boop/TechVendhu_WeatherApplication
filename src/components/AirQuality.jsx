import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { aqiMeta } from '../utils/helpers';

const POLLUTANTS = [
  { key: 'pm2_5',          label: 'PM2.5', unit: 'μg/m³', safe: 25,   digits: 1 },
  { key: 'pm10',           label: 'PM10',  unit: 'μg/m³', safe: 50,   digits: 1 },
  { key: 'nitrogen_dioxide', label: 'NO₂', unit: 'μg/m³', safe: 200,  digits: 1 },
  { key: 'ozone',          label: 'O₃',    unit: 'μg/m³', safe: 180,  digits: 1 },
  { key: 'carbon_monoxide',label: 'CO',    unit: 'mg/m³', safe: 10000, digits: 0, divisor: 1000 },
];

export default function AirQuality() {
  const { airQuality } = useWeather();
  if (!airQuality) return null;

  const cur = airQuality.current;
  const aqi = cur.european_aqi;
  const meta = aqiMeta(aqi);

  // Arc circle constants
  const R = 40;
  const CIRC = 2 * Math.PI * R;          // ≈ 251.33
  const arcPct = Math.min(aqi / 100, 1);

  return (
    <div className="glass-card p-4 sm:p-5 text-white animate-fade-in">
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
        <span>💨</span> Air Quality
      </h2>

      {/* AQI gauge + label */}
      <div className="flex items-center gap-5 mb-5">
        {/* SVG ring gauge */}
        <div className="relative shrink-0 w-24 h-24">
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
            {/* Track */}
            <circle
              cx="50" cy="50" r={R}
              fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10"
            />
            {/* Value arc */}
            <circle
              cx="50" cy="50" r={R}
              fill="none"
              stroke={
                aqi <= 20 ? '#4ade80' :
                aqi <= 40 ? '#a3e635' :
                aqi <= 60 ? '#facc15' :
                aqi <= 80 ? '#fb923c' :
                aqi <= 100? '#f87171' : '#c084fc'
              }
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${arcPct * CIRC} ${CIRC}`}
              style={{ transition: 'stroke-dasharray 0.8s ease' }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-black text-2xl leading-none">{aqi ?? '—'}</span>
            <span className="text-white/50 text-xs">AQI</span>
          </div>
        </div>

        {/* Status text */}
        <div>
          <p className={`text-2xl font-black ${meta.color}`}>{meta.label}</p>
          <p className="text-white/50 text-xs mt-1">European AQI · EU Scale</p>
          <p className="text-white/40 text-xs mt-0.5">
            {aqi <= 20
              ? 'Air quality is excellent — enjoy outdoor activities!'
              : aqi <= 40
              ? 'Air quality is good — no restrictions.'
              : aqi <= 60
              ? 'Sensitive groups should limit outdoor exposure.'
              : aqi <= 80
              ? 'Reduce outdoor activities if sensitive.'
              : 'Avoid outdoor activities.'}
          </p>
        </div>
      </div>

      {/* AQI color scale */}
      <div className="flex gap-1 mb-4 h-2 rounded-full overflow-hidden">
        {['#4ade80','#a3e635','#facc15','#fb923c','#f87171','#c084fc'].map((c) => (
          <div key={c} className="flex-1 rounded-full" style={{ background: c }} />
        ))}
      </div>
      <div className="flex justify-between text-white/35 text-xs mb-4">
        <span>Good</span><span>Fair</span><span>Moderate</span>
        <span>Poor</span><span>V.Poor</span><span>Hazardous</span>
      </div>

      {/* Pollutant chips */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {POLLUTANTS.map(({ key, label, unit, safe, digits, divisor }) => {
          const raw = cur[key];
          const val = raw != null
            ? ((divisor ? raw / divisor : raw)).toFixed(digits)
            : null;
          const pct = val != null ? Math.min((parseFloat(val) / (divisor ? safe / divisor : safe)) * 100, 100) : 0;

          return (
            <div key={key} className="stat-chip text-left">
              <div className="flex items-baseline justify-between">
                <span className="text-white/55 text-xs font-semibold">{label}</span>
                <span className="text-white text-sm font-bold">{val ?? '—'}</span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-400 to-red-400"
                  style={{ width: `${pct}%`, transition: 'width 0.6s ease' }}
                />
              </div>
              <span className="text-white/35 text-xs">{unit}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
