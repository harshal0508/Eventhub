import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, Zap, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { BrandLogo } from '../components/BrandLogo';

export function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (!normalizedEmail.endsWith('@gmail.com') || normalizedEmail.startsWith('@')) {
      setError('Only @gmail.com email addresses are allowed');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }

    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Editorial Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(249,115,22,0.35),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(225,29,72,0.3),_transparent_55%)]" />
        <div className="relative z-10">
          <BrandLogo inverted />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-orange-200 backdrop-blur-md">
            <CalendarDays className="h-3.5 w-3.5 text-orange-400" />
            Live Events &amp; Experiences
          </span>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Your front-row pass to concerts, conferences &amp; sports.
          </h2>
          <p className="text-base text-slate-300">
            Browse upcoming shows, lock in your seats with instant confirmation, and manage your
            tickets in one place.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <Zap className="h-5 w-5 text-orange-400" />
              <p className="mt-2 text-sm font-bold">Instant Booking</p>
              <p className="mt-0.5 text-xs text-slate-400">Real-time seat availability</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-sm font-bold">Easy Cancellations</p>
              <p className="mt-0.5 text-xs text-slate-400">Cancel anytime before start</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          EventHub Ticketing Platform · Built with TDD
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo size="sm" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to your account to explore upcoming events
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your mail address"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-orange-600 active:scale-[0.99] disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-bold text-orange-600 hover:text-orange-500">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
