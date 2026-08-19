import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useWeather } from '../context/WeatherContext';
import { getWeatherInfo, formatTemp } from '../utils/helpers';

// ── Fix default marker icons in Vite/Webpack builds ────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

/** Inner component to fly to new location when it changes */
function FlyTo({ lat, lon }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], 11, { duration: 1.5 });
  }, [lat, lon, map]);
  return null;
}

const MAP_LAYERS = [
  { id: 'streets',  label: '🗺️ Streets',  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',           attr: '© OpenStreetMap' },
  { id: 'topo',     label: '🏔️ Topo',     url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',              attr: '© OpenTopoMap' },
  { id: 'dark',     label: '🌑 Dark',      url: 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png', attr: '© Stadia Maps' },
];

export default function WeatherMap() {
  const { location, weather, unit } = useWeather();
  const [activeLayer, setActiveLayer] = React.useState('streets');
  if (!location) return null;

  const layer = MAP_LAYERS.find((l) => l.id === activeLayer) || MAP_LAYERS[0];
  const info  = weather ? getWeatherInfo(weather.current.weather_code) : null;

  return (
    <div className="glass-card p-4 sm:p-5 text-white animate-fade-in">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <span>🗺️</span> Weather Map
        </h2>

        {/* Layer switcher */}
        <div className="flex gap-1">
          {MAP_LAYERS.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveLayer(l.id)}
              className={`text-xs px-2.5 py-1 rounded-lg transition-all font-medium ${
                activeLayer === l.id
                  ? 'bg-white/30 text-white border border-white/40'
                  : 'glass-button text-white/60 text-xs'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 sm:h-80 rounded-[0.875rem] overflow-hidden">
        <MapContainer
          center={[location.lat, location.lon]}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
          zoomControl={true}
        >
          <TileLayer url={layer.url} attribution={layer.attr} />
          <FlyTo lat={location.lat} lon={location.lon} />
          <Marker position={[location.lat, location.lon]}>
            <Popup>
              <div className="text-sm font-semibold text-slate-800">
                {info?.emoji} {location.city}
                {location.country && `, ${location.country}`}
              </div>
              {weather && (
                <div className="text-slate-600 text-xs mt-0.5">
                  {formatTemp(weather.current.temperature_2m, unit)} · {info?.label}
                </div>
              )}
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      {/* Coordinates */}
      <p className="text-white/35 text-xs mt-2 text-right">
        {location.lat.toFixed(4)}°N, {location.lon.toFixed(4)}°E &nbsp;·&nbsp;
        Scroll to zoom · Click marker for details
      </p>
    </div>
  );
}
