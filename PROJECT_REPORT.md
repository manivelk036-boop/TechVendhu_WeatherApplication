# PROJECT REPORT
## TechVendhu Weather Application — Full-Stack Weather Monitoring & Forecasting System

---

**Project Title:** TechVendhu Weather Application  
**Domain:** Full-Stack Web Development / Cloud APIs / UI-UX Engineering  
**Author / Developer:** Manivel K  
**Repository:** [https://github.com/manivelk036-boop/TechVendhu_WeatherApplication](https://github.com/manivelk036-boop/TechVendhu_WeatherApplication)  
**Submission Date:** August 2026  

---

## TABLE OF CONTENTS
1. [Abstract](#1-abstract)
2. [Introduction & Objectives](#2-introduction--objectives)
3. [System Architecture & Data Flow](#3-system-architecture--data-flow)
4. [Technology Stack](#4-technology-stack)
5. [System Features & Modules](#5-system-features--modules)
   - 5.1 Frontend Client Architecture
   - 5.2 Backend API & Caching Layer
   - 5.3 Authentication & Cloud Synchronization
   - 5.4 Map & Visual Weather Exploration
6. [API Specifications & Database Schema](#6-api-specifications--database-schema)
7. [Testing & Verification](#7-testing--verification)
8. [Conclusion & Future Enhancements](#8-conclusion--future-enhancements)

---

## 1. ABSTRACT

The **TechVendhu Weather Application** is an enterprise-grade, responsive full-stack web application developed to provide accurate, real-time meteorological forecasts, atmospheric health parameters, and interactive geographic weather mapping. Built with a React 18, Vite, and Tailwind CSS frontend coupled with a robust Node.js, Express, and JWT-authenticated backend, the system delivers current weather metrics, 24-hour hourly outlooks, 7-day extended forecasts, and European Air Quality Index (AQI) readings with zero external API key requirements. The application incorporates intelligent client-side caching, server-side micro-caching (`node-cache`), dark/light mode theming, metric/imperial unit conversion, and resilient fallback storage mechanisms.

---

## 2. INTRODUCTION & OBJECTIVES

### 2.1 Problem Statement
Modern weather tracking applications often suffer from cluttered user interfaces, rigid external API rate limits, lack of comprehensive environmental pollution data (AQI), and inability to synchronize user preferences across multiple sessions and devices.

### 2.2 Project Objectives
- **Zero-Friction Weather Intelligence:** Deliver instant global weather forecasts without requiring users to supply individual API keys.
- **Rich Environmental Context:** Integrate multi-pollutant air quality tracking (PM2.5, PM10, NO₂, O₃, CO) alongside traditional meteorological metrics (UV index, barometric pressure, wind gusts, sunrise/sunset).
- **High Performance & Low Latency:** Implement server-side micro-caching to decrease downstream API overhead and latency.
- **Cross-Platform User Personalization:** Provide optional authentication allowing persistent storage of favorite cities and unit preferences.
- **Responsive & Modern UI:** Glassmorphic UI with dynamic ambient gradient backdrops matching current atmospheric conditions.

---

## 3. SYSTEM ARCHITECTURE & DATA FLOW

```
┌─────────────────────────────────────────────────────────────┐
│                       Client Browser                        │
│   (React 18 + Vite + Tailwind CSS + Leaflet + Axios)        │
└───────────────┬─────────────────────────────▲───────────────┘
                │ HTTP Requests               │ Reactive State
                ▼                             │
┌─────────────────────────────────────────────────────────────┐
│                 TechVendhu Express Server                   │
│                    (Node.js / Express)                      │
│                                                             │
│   ├── CORS & Rate Limiter (200 req / 10 min)                │
│   ├── Auth Middleware (JWT Verification)                    │
│   └── In-Memory Response Cache (node-cache)                 │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
        (Cache MISS)                  (Persistence)
                ▼                             ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│   External Weather Engines   │ │    Database / Storage      │
│  - Open-Meteo Weather API    │ │  - MongoDB / Mongoose      │
│  - Open-Meteo AQI API        │ │  - In-Memory MemoryStore   │
│  - Nominatim Reverse Geo     │ │    (Zero-Config Fallback)  │
└──────────────────────────────┘ └────────────────────────────┘
```

---

## 4. TECHNOLOGY STACK

| Layer | Technologies Used | Purpose |
|---|---|---|
| **Frontend Framework** | React 18, Vite 5 | Reactive UI rendering, ultra-fast Hot Module Replacement (HMR) |
| **Styling & Design** | Tailwind CSS 3, Glassmorphism | Responsive layout, modern glass card visual design |
| **Mapping Engine** | Leaflet, React-Leaflet | Multi-layer interactive map with marker popups and dynamic panning |
| **Backend Runtime** | Node.js, Express.js (v4) | RESTful API server, routing, request throttling |
| **Caching Engine** | `node-cache` | Server-side response caching with granular TTLs |
| **Authentication** | JSON Web Tokens (JWT), `bcryptjs` | Secure session tokens and password encryption |
| **Database Layer** | MongoDB, Mongoose, MemoryStore | Document persistence with in-memory automated fallback |
| **HTTP Client** | Axios | Network requests with automatic error interception and failover |

---

## 5. SYSTEM FEATURES & MODULES

### 5.1 Frontend Client Architecture
- **Dynamic Backdrop Engine:** Evaluates WMO weather codes and day/night state to apply seamless 1200ms background gradient transitions (e.g. Sunny Day, Stormy Night, Foggy Twilight).
- **Debounced Search Bar:** Instant city lookup with a 380ms debounce window and full keyboard navigation (<kbd>↑</kbd>, <kbd>↓</kbd>, <kbd>Enter</kbd>, <kbd>Esc</kbd>).
- **Hero Current Weather:** Large typography displays, animated floating weather iconography, feels-like indicator, high/low spread, and a 6-parameter weather stat grid.
- **Hourly Forecast Rail:** Smooth horizontal scrolling card carousel featuring precipitation percentage and wind velocity metrics.
- **7-Day Trend Visualizer:** Proportional temperature gradient bars showing the weekly range from coolest to warmest day.

### 5.2 Air Quality Index (AQI) Module
- Custom SVG radial meter calculating European AQI values (0–100+).
- Real-time pollutant tracking with categorized severity indicators:
  - **PM2.5 & PM10**: Fine and coarse inhalable particulate matter.
  - **NO₂ (Nitrogen Dioxide)** & **O₃ (Ozone)**: Traffic and photochemical emissions.
  - **CO (Carbon Monoxide)**: Combustion concentrations.

### 5.3 Interactive Geographic Map
- Integrates Leaflet tile mapping with three user-selectable layers:
  1. **Streets Layer:** Standard OpenStreetMap cartography.
  2. **Topographic Layer:** High-detail elevation contours via OpenTopoMap.
  3. **Dark Mode Layer:** Low-light Stadia Maps cartography.
- Animated programmatic camera fly-to on location switch.

### 5.4 Authentication & Cloud Synchronization
- Modal-based user onboarding (Register / Login).
- Automatic synchronization of:
  - Saved favorite locations list.
  - Preferred temperature units (°C vs °F).
  - UI Theme preference (Dark mode vs Light mode).

---

## 6. API SPECIFICATIONS & DATABASE SCHEMA

### 6.1 Core API Endpoints

```
GET    /api/health                       -> Service status and database connectivity
GET    /api/weather/search?q={city}      -> Geocoding city search (Cache: 30 mins)
GET    /api/weather/forecast?lat=&lon=   -> Current, hourly & 7-day data (Cache: 10 mins)
GET    /api/weather/aqi?lat=&lon=        -> Air Quality Index & pollutants (Cache: 15 mins)
GET    /api/weather/reverse-geocode      -> Coordinate-to-city resolution (Cache: 24 hrs)
POST   /api/auth/register                -> Create user profile and generate JWT
POST   /api/auth/login                   -> Authenticate user and return session token
GET    /api/auth/favorites               -> Retrieve user cloud-saved locations
POST   /api/auth/favorites               -> Add favorite location
DELETE /api/auth/favorites/:city         -> Remove favorite location
```

### 6.2 User Schema Definition
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  preferences: {
    unit: { type: String, enum: ['C', 'F'], default: 'C' },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    defaultCity: { city: String, country: String, lat: Number, lon: Number }
  },
  favorites: [
    { city: String, country: String, lat: Number, lon: Number, addedAt: Date }
  ],
  searchHistory: [
    { query: String, city: String, country: String, lat: Number, lon: Number, searchedAt: Date }
  ]
}
```

---

## 7. TESTING & VERIFICATION

- **Unit & Integration Testing:** Validated search, forecast, and AQI endpoints using automated Axios test scripts.
- **Failover Verification:** Tested frontend behavior during backend offline conditions to verify smooth direct fallback to Open-Meteo without client crashes.
- **Storage Resilience:** Tested authentication and user operations with both active MongoDB database and standalone in-memory `MemoryStore` fallback.
- **Responsive Layout Testing:** Verified across mobile, tablet, laptop, and ultra-wide monitor breakpoints.

---

## 8. CONCLUSION & FUTURE ENHANCEMENTS

The **TechVendhu Weather Application** successfully meets all project milestones by blending high-precision meteorological telemetry with an aesthetically refined user interface and a resilient backend service architecture.

### Planned Future Enhancements:
1. Push notifications for severe weather alerts (storms, high UV, extreme AQI).
2. Radar precipitation overlay layers on the interactive map.
3. Offline PWA (Progressive Web App) caching support with service workers.

---
*Report prepared for submission to TechVedhu Academy Internship Evaluation.*
