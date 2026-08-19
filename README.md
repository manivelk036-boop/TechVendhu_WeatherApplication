# 🌤️ TechVedu Weather App (Full Stack)

A modern full-stack Weather Application with client-side UI and an Express backend supporting caching, authentication, user preferences, and favorite locations sync.

---

## 🏗️ Architecture & Features

### 🖥️ Frontend (React 18 + Vite + Tailwind CSS)
- **City Search**: Debounced autocomplete search with keyboard navigation (↑ / ↓ / Enter / Esc).
- **Current Weather**: Temperature, feels-like, UV index, humidity, wind gusts, atmospheric pressure, sunrise/sunset, and dynamic weather animations.
- **24-Hour Forecast**: Horizontal scrollable hourly weather timeline.
- **7-Day Forecast**: Weekly outlook with relative temperature range bars and precipitation chances.
- **Air Quality (AQI)**: Circular gauge with European AQI scale and breakdown of PM2.5, PM10, NO₂, O₃, and CO.
- **Interactive Weather Map**: Leaflet map with 3 tile layers (Streets, Topo, Dark mode) and smooth animated fly-to transitions.
- **User Authentication**: Sign In / Register modal with JWT token management and cloud sync of preferences.
- **Personalization**: Saved favorite cities, °C / °F toggle, dark / light theme switcher with auto-persistence.

### ⚙️ Backend (Node.js + Express + MongoDB / In-Memory Fallback)
- **API Proxy & Cache**: High-performance cached weather endpoints using `node-cache` (reducing latency and external API load).
- **Authentication**: JWT authentication with `bcryptjs` password hashing.
- **User Management**: Cloud synchronization of user preferences (°C/°F, dark/light theme) and favorite cities.
- **Resilient Fallback**: Operates with MongoDB when available, or seamless in-memory store for instant zero-config setup.
- **Rate Limiting & Security**: Express rate limiting, CORS configuration, and input validation.

---

## 🚀 Running the App

### 1. Start the Backend (Port 5000)
```bash
cd backend
npm install
npm start
```
*Healthcheck available at: `http://localhost:5000/api/health`*

### 2. Start the Frontend (Port 3000)
```bash
# In the root TV directory:
npm install
npm run dev
```
*Open [http://localhost:3000](http://localhost:3000) in your browser.*

---

## 📡 Backend API Endpoints

| Method | Endpoint | Description | Cache TTL |
|---|---|---|---|
| `GET` | `/api/weather/search?q={query}` | Autocomplete search for cities | 30 mins |
| `GET` | `/api/weather/forecast?lat={lat}&lon={lon}` | 7-day & hourly weather data | 10 mins |
| `GET` | `/api/weather/aqi?lat={lat}&lon={lon}` | Air Quality Index & pollutants | 15 mins |
| `GET` | `/api/weather/reverse-geocode?lat={lat}&lon={lon}` | Reverse coordinates to city name | 24 hrs |
| `POST` | `/api/auth/register` | Register new user account | — |
| `POST` | `/api/auth/login` | Login and obtain JWT token | — |
| `GET` | `/api/auth/me` | Fetch logged-in user profile | — |
| `PUT` | `/api/auth/preferences` | Update unit & theme preferences | — |
| `GET` | `/api/auth/favorites` | Retrieve user saved favorite cities | — |
| `POST` | `/api/auth/favorites` | Add city to saved favorites | — |
| `DELETE` | `/api/auth/favorites/:city` | Remove city from saved favorites | — |
| `GET` | `/api/health` | Service uptime and database status | — |

---

## 📂 Project Directory Structure

```
TV/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── api/
│   │   └── weather.js              # Full-stack API client + direct fallback
│   ├── context/
│   │   └── WeatherContext.jsx       # State, auth, favorites, and preferences
│   ├── components/
│   │   ├── SearchBar.jsx
│   │   ├── CurrentWeather.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── DailyForecast.jsx
│   │   ├── AirQuality.jsx
│   │   ├── WeatherMap.jsx
│   │   ├── Favorites.jsx
│   │   ├── AuthModal.jsx            # User sign in / registration dialog
│   │   ├── ThemeToggle.jsx
│   │   ├── UnitToggle.jsx
│   │   └── LoadingSpinner.jsx
│   └── utils/
│       └── helpers.js
│
└── backend/
    ├── package.json
    ├── .env
    ├── server.js                   # Express server & middleware
    ├── config/
    │   └── db.js                   # MongoDB connection & status
    ├── models/
    │   └── User.js                 # User schema & password hashing
    ├── middleware/
    │   ├── auth.js                 # JWT verification
    │   └── cache.js                # Response caching
    ├── controllers/
    │   ├── weatherController.js    # Weather proxy & aggregation
    │   └── authController.js       # Register, login, prefs, favorites
    ├── routes/
    │   ├── weatherRoutes.js
    │   └── authRoutes.js
    └── services/
        └── memoryStore.js          # In-memory storage fallback
```
