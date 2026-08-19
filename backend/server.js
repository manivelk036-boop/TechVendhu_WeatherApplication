const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const { connectDB, getDBStatus } = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Enable CORS for frontend
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);

// Body parser
app.use(express.json());

// Global Rate Limiter: 200 requests per 10 minutes per IP
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 10 minutes.',
  },
});
app.use('/api/', limiter);

// Mount Routes
app.use('/api/weather', require('./routes/weatherRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'TechVedu Weather API',
    uptime: process.uptime(),
    dbConnected: getDBStatus(),
    timestamp: new Date(),
  });
});

// Root welcome route
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: system-ui; text-align: center; padding: 50px; background: #0f172a; color: white; min-height: 100vh;">
      <h1>🌤️ TechVedu Weather Backend API</h1>
      <p style="color: #94a3b8;">Status: <span style="color: #4ade80;">Active</span></p>
      <div style="background: rgba(255,255,255,0.05); max-width: 500px; margin: 30px auto; padding: 20px; border-radius: 12px; text-align: left;">
        <h3>API Endpoints:</h3>
        <ul>
          <li><code>GET /api/weather/search?q={city}</code></li>
          <li><code>GET /api/weather/forecast?lat={lat}&lon={lon}</code></li>
          <li><code>GET /api/weather/aqi?lat={lat}&lon={lon}</code></li>
          <li><code>GET /api/weather/reverse-geocode?lat={lat}&lon={lon}</code></li>
          <li><code>POST /api/auth/register</code></li>
          <li><code>POST /api/auth/login</code></li>
          <li><code>GET /api/health</code></li>
        </ul>
      </div>
    </div>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`🚀 TechVedu Weather Server running on port ${PORT}`);
  console.log(`📡 Healthcheck: http://localhost:${PORT}/api/health`);
});
