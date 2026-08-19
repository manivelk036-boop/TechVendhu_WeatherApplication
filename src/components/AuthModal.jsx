import React, { useState } from 'react';
import { useWeather } from '../context/WeatherContext';

export default function AuthModal({ isOpen, onClose }) {
  const { user, login, register, logout } = useWeather();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Authentication failed. Please check your backend connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-md p-6 rounded-2xl border border-white/20 shadow-2xl text-white relative"
        style={{ background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(20px)' }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors text-lg"
          aria-label="Close"
        >
          ✕
        </button>

        {user ? (
          /* Profile view when logged in */
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-3xl mx-auto">
              👤
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-white/60 text-sm">{user.email}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-left text-sm space-y-2 border border-white/10">
              <p className="text-white/70">
                ✨ <span className="font-semibold">Favorites & Preferences:</span> Auto-synced with cloud backend
              </p>
              <p className="text-white/70">
                🌡️ <span className="font-semibold">Preferred Unit:</span> °{user.preferences?.unit || 'C'}
              </p>
            </div>
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 font-semibold border border-red-500/30 transition-colors"
            >
              Sign Out
            </button>
          </div>
        ) : (
          /* Login / Register Form */
          <div>
            <div className="text-center mb-6">
              <span className="text-3xl">🌤️</span>
              <h2 className="text-2xl font-bold mt-2">
                {isLogin ? 'Sign In' : 'Create Account'}
              </h2>
              <p className="text-white/60 text-xs mt-1">
                {isLogin
                  ? 'Sync your favorite cities and settings across devices'
                  : 'Join TechVedu Weather to save your preferences'}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:border-blue-400 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:border-blue-400 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:border-blue-400 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors text-sm shadow-lg shadow-blue-500/20 disabled:opacity-50 mt-2"
              >
                {loading ? 'Processing…' : isLogin ? 'Sign In' : 'Sign Up'}
              </button>
            </form>

            <div className="mt-5 text-center text-xs text-white/60">
              {isLogin ? (
                <>
                  Don't have an account?{' '}
                  <button
                    onClick={() => {
                      setIsLogin(false);
                      setError(null);
                    }}
                    className="text-blue-400 hover:underline font-semibold"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setIsLogin(true);
                      setError(null);
                    }}
                    className="text-blue-400 hover:underline font-semibold"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
