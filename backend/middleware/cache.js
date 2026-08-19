const NodeCache = require('node-cache');

// Standard TTL: 10 minutes (600s), check period: 2 minutes
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

const cacheMiddleware = (durationInSeconds = 600) => {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const key = req.originalUrl || req.url;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json(cachedResponse);
    }

    res.setHeader('X-Cache', 'MISS');
    const originalJson = res.json.bind(res);

    res.json = (body) => {
      // Only cache successful JSON responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, body, durationInSeconds);
      }
      return originalJson(body);
    };

    next();
  };
};

const clearCache = (keyPattern) => {
  if (!keyPattern) {
    cache.flushAll();
    return;
  }
  const keys = cache.keys();
  for (const k of keys) {
    if (k.includes(keyPattern)) {
      cache.del(k);
    }
  }
};

module.exports = { cache, cacheMiddleware, clearCache };
