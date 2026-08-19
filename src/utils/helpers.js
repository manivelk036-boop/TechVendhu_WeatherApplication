/** WMO Weather Interpretation Codes → label, emoji, background theme */
export const WMO = {
  0:  { label: 'Clear Sky',                  emoji: '☀️',  bg: 'sunny'  },
  1:  { label: 'Mainly Clear',               emoji: '🌤️', bg: 'sunny'  },
  2:  { label: 'Partly Cloudy',              emoji: '⛅',  bg: 'cloudy' },
  3:  { label: 'Overcast',                   emoji: '☁️',  bg: 'cloudy' },
  45: { label: 'Foggy',                      emoji: '🌫️', bg: 'fog'    },
  48: { label: 'Icy Fog',                    emoji: '🌫️', bg: 'fog'    },
  51: { label: 'Light Drizzle',              emoji: '🌦️', bg: 'rainy'  },
  53: { label: 'Drizzle',                    emoji: '🌦️', bg: 'rainy'  },
  55: { label: 'Heavy Drizzle',              emoji: '🌧️', bg: 'rainy'  },
  61: { label: 'Light Rain',                 emoji: '🌧️', bg: 'rainy'  },
  63: { label: 'Moderate Rain',              emoji: '🌧️', bg: 'rainy'  },
  65: { label: 'Heavy Rain',                 emoji: '🌧️', bg: 'rainy'  },
  71: { label: 'Light Snow',                 emoji: '🌨️', bg: 'snowy'  },
  73: { label: 'Moderate Snow',              emoji: '❄️',  bg: 'snowy'  },
  75: { label: 'Heavy Snow',                 emoji: '❄️',  bg: 'snowy'  },
  77: { label: 'Snow Grains',                emoji: '🌨️', bg: 'snowy'  },
  80: { label: 'Light Showers',              emoji: '🌦️', bg: 'rainy'  },
  81: { label: 'Rain Showers',               emoji: '🌧️', bg: 'rainy'  },
  82: { label: 'Violent Showers',            emoji: '⛈️',  bg: 'stormy' },
  85: { label: 'Snow Showers',               emoji: '🌨️', bg: 'snowy'  },
  86: { label: 'Heavy Snow Showers',         emoji: '❄️',  bg: 'snowy'  },
  95: { label: 'Thunderstorm',               emoji: '⛈️',  bg: 'stormy' },
  96: { label: 'Thunderstorm w/ Hail',       emoji: '⛈️',  bg: 'stormy' },
  99: { label: 'Thunderstorm w/ Heavy Hail', emoji: '⛈️',  bg: 'stormy' },
};

/** Get weather info by WMO code (with fallback) */
export const getWeatherInfo = (code) =>
  WMO[code] ?? { label: 'Unknown', emoji: '🌡️', bg: 'default' };

// ─── Temperature ────────────────────────────────────────────────────────────

export const toF = (c) => (c * 9) / 5 + 32;

export const formatTemp = (celsius, unit) => {
  if (celsius == null) return '—';
  if (unit === 'F') return `${Math.round(toF(celsius))}°F`;
  return `${Math.round(celsius)}°C`;
};

// ─── Wind ────────────────────────────────────────────────────────────────────

const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

export const windDir = (deg) => {
  if (deg == null) return '—';
  return DIRS[Math.round(deg / 22.5) % 16];
};

// ─── AQI ─────────────────────────────────────────────────────────────────────

export const aqiMeta = (aqi) => {
  if (aqi == null) return { label: 'N/A', color: 'text-white/60', bar: 'bg-gray-400', pct: 0 };
  if (aqi <= 20) return { label: 'Good',          color: 'text-green-400',  bar: 'bg-green-500',  pct: Math.round((aqi / 20) * 20)   };
  if (aqi <= 40) return { label: 'Fair',           color: 'text-lime-400',   bar: 'bg-lime-500',   pct: Math.round((aqi / 40) * 40)   };
  if (aqi <= 60) return { label: 'Moderate',       color: 'text-yellow-400', bar: 'bg-yellow-500', pct: Math.round((aqi / 60) * 60)   };
  if (aqi <= 80) return { label: 'Poor',           color: 'text-orange-400', bar: 'bg-orange-500', pct: Math.round((aqi / 80) * 80)   };
  if (aqi <= 100)return { label: 'Very Poor',      color: 'text-red-400',    bar: 'bg-red-500',    pct: Math.round((aqi / 100) * 100) };
  return           { label: 'Hazardous',           color: 'text-purple-400', bar: 'bg-purple-600', pct: 100 };
};

// ─── Time helpers ─────────────────────────────────────────────────────────────

export const fmtHour = (isoStr) => {
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
};

export const fmtDay = (dateStr) => {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

export const fmtSunTime = (isoStr) => {
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

export const fmtFullDate = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

// ─── UV index label ───────────────────────────────────────────────────────────

export const uvLabel = (uv) => {
  if (uv == null) return '—';
  if (uv <= 2)  return 'Low';
  if (uv <= 5)  return 'Moderate';
  if (uv <= 7)  return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
};
