import React, { useState, useRef, useEffect, useCallback } from 'react';
import { searchCity } from '../api/weather';
import { useWeather } from '../context/WeatherContext';

export default function SearchBar() {
  const [query, setQuery]         = useState('');
  const [results, setResults]     = useState([]);
  const [open, setOpen]           = useState(false);
  const [busy, setBusy]           = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  const { fetchWeather } = useWeather();
  const timerRef    = useRef(null);
  const wrapperRef  = useRef(null);

  // ── Debounced search ────────────────────────────────────────────────────────
  const doSearch = useCallback(async (q) => {
    if (!q || q.trim().length < 2) { setResults([]); return; }
    setBusy(true);
    try {
      const data = await searchCity(q);
      setResults(data);
      setOpen(true);
      setActiveIdx(-1);
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(val), 380);
  };

  // ── Select a city ───────────────────────────────────────────────────────────
  const handleSelect = (city) => {
    fetchWeather(
      city.latitude,
      city.longitude,
      city.name,
      city.country_code?.toUpperCase() || ''
    );
    setQuery(city.name);
    setOpen(false);
    setResults([]);
  };

  // ── Keyboard navigation ─────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      handleSelect(results[activeIdx]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  // ── Close on outside click ─────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const clear = () => { setQuery(''); setResults([]); setOpen(false); };

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Input */}
      <div className="flex items-center gap-2 glass-button px-3 py-2">
        <span className="text-white/50 shrink-0">
          {busy ? (
            <svg className="w-4 h-4 animate-spin text-white/60" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          )}
        </span>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search for a city…"
          className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-sm min-w-0"
          aria-label="City search"
          aria-autocomplete="list"
          aria-expanded={open}
        />
        {query && (
          <button
            onClick={clear}
            className="text-white/40 hover:text-white/80 transition-colors shrink-0 text-sm"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div
          className="absolute top-full mt-2 w-full z-50 rounded-xl border border-white/15 overflow-hidden shadow-2xl animate-slide-down"
          style={{ background: 'rgba(10, 18, 40, 0.97)', backdropFilter: 'blur(20px)' }}
          role="listbox"
        >
          {results.map((city, i) => (
            <button
              key={`${city.name}-${city.latitude}-${i}`}
              onClick={() => handleSelect(city)}
              className={`
                w-full text-left flex items-center gap-3 px-4 py-3 transition-colors
                border-b border-white/5 last:border-0
                ${activeIdx === i ? 'bg-white/15' : 'hover:bg-white/10'}
              `}
              role="option"
              aria-selected={activeIdx === i}
            >
              <span className="text-white/50 text-base shrink-0">📍</span>
              <div className="min-w-0">
                <p className="text-white font-semibold text-sm truncate">{city.name}</p>
                <p className="text-white/50 text-xs truncate">
                  {[city.admin1, city.admin2, city.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
              <span className="ml-auto text-white/30 text-xs shrink-0">
                {city.country_code?.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
