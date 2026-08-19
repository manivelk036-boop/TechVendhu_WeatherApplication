const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const FavoriteSchema = new mongoose.Schema({
  city: { type: String, required: true },
  country: { type: String, default: '' },
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
  addedAt: { type: Date, default: Date.now },
});

const SearchHistorySchema = new mongoose.Schema({
  query: { type: String, required: true },
  city: { type: String },
  country: { type: String },
  lat: { type: Number },
  lon: { type: Number },
  searchedAt: { type: Date, default: Date.now },
});

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false,
    },
    preferences: {
      unit: { type: String, enum: ['C', 'F'], default: 'C' },
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      defaultCity: {
        city: { type: String, default: 'London' },
        country: { type: String, default: 'GB' },
        lat: { type: Number, default: 51.5074 },
        lon: { type: Number, default: -0.1278 },
      },
    },
    favorites: [FavoriteSchema],
    searchHistory: [SearchHistorySchema],
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
