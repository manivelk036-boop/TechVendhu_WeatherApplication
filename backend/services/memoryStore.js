const bcrypt = require('bcryptjs');

// In-memory fallback database when MongoDB server is not locally active
class MemoryStore {
  constructor() {
    this.users = new Map();
  }

  async createUser({ name, email, password }) {
    if (this.users.has(email.toLowerCase())) {
      throw new Error('Email already registered');
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = {
      _id: 'mem_' + Date.now() + Math.random().toString(36).substring(2, 7),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      preferences: {
        unit: 'C',
        theme: 'dark',
        defaultCity: { city: 'London', country: 'GB', lat: 51.5074, lon: -0.1278 },
      },
      favorites: [],
      searchHistory: [],
      createdAt: new Date(),
    };

    this.users.set(email.toLowerCase(), user);
    return this.sanitize(user);
  }

  async findByEmail(email, includePassword = false) {
    const user = this.users.get(email.toLowerCase());
    if (!user) return null;
    return includePassword ? { ...user } : this.sanitize(user);
  }

  async findById(id) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        return this.sanitize(user);
      }
    }
    return null;
  }

  async matchPassword(plain, hashed) {
    return await bcrypt.compare(plain, hashed);
  }

  async updatePreferences(id, preferences) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        user.preferences = { ...user.preferences, ...preferences };
        return this.sanitize(user);
      }
    }
    return null;
  }

  async addFavorite(id, fav) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        if (!user.favorites.some((f) => f.city.toLowerCase() === fav.city.toLowerCase())) {
          user.favorites.push({ ...fav, addedAt: new Date() });
        }
        return user.favorites;
      }
    }
    return [];
  }

  async removeFavorite(id, cityName) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        user.favorites = user.favorites.filter(
          (f) => f.city.toLowerCase() !== cityName.toLowerCase()
        );
        return user.favorites;
      }
    }
    return [];
  }

  async addSearchHistory(id, entry) {
    for (const user of this.users.values()) {
      if (user._id === id) {
        user.searchHistory.unshift({ ...entry, searchedAt: new Date() });
        if (user.searchHistory.length > 20) user.searchHistory.pop();
        return user.searchHistory;
      }
    }
    return [];
  }

  sanitize(user) {
    const copy = { ...user };
    delete copy.password;
    return copy;
  }
}

module.exports = new MemoryStore();
