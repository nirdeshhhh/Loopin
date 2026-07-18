/**
 * Signup page — glassmorphism card with animated gradient background.
 */
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, Eye, EyeOff, Check } from 'lucide-react';

const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '6+ characters', pass: password.length >= 6 },
    { label: 'Has number', pass: /\d/.test(password) },
    { label: 'Has uppercase', pass: /[A-Z]/.test(password) },
  ];
  return (
    <div className="flex gap-3 mt-2">
      {checks.map(({ label, pass }) => (
        <span
          key={label}
          className={`flex items-center gap-1 text-xs font-medium transition-colors ${
            pass ? 'text-emerald-500' : 'text-zinc-400 dark:text-zinc-600'
          }`}
        >
          <Check className="w-3 h-3" /> {label}
        </span>
      ))}
    </div>
  );
};

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background-light dark:bg-background-dark relative overflow-hidden">
      {/* Animated blobs */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-cyan-500/20 dark:bg-cyan-700/20 rounded-full blur-3xl animate-float" />
      <div className="absolute top-1/3 -left-32 w-96 h-96 bg-purple-500/15 dark:bg-purple-700/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute -bottom-32 right-1/3 w-80 h-80 bg-indigo-500/15 dark:bg-indigo-700/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

      <div className="w-full max-w-md glass dark:glass-dark p-8 rounded-3xl shadow-2xl relative z-10 animate-scale-in">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-glow-purple">
              <Zap className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="font-black text-2xl tracking-tight text-gradient">loop</span>
          </Link>
          <h1 className="text-2xl font-black mb-1">Join the Loop 🔥</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Build better habits with your crew.</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="label">Your Name</label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password && <PasswordStrength password={password} />}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-gradient w-full py-3 text-base mt-2"
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating account...
              </span>
            ) : (
              '🚀 Create Account'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{' '}
          <Link to="/login" className="text-primary dark:text-primary-light font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
