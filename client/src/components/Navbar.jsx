/**
 * Navbar — sticky top navigation bar with glassmorphism.
 * Used on all authenticated pages.
 */
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LogOut, Moon, Sun, Plus, Bell,
  LayoutDashboard, Zap
} from 'lucide-react';

const Navbar = ({ onCreateLoop }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow-purple group-hover:scale-110 transition-transform duration-200">
              <Zap className="w-4.5 h-4.5 text-white" fill="white" />
            </div>
            <span className="font-black text-xl tracking-tight text-gradient hidden sm:block">
              loop
            </span>
          </Link>

          {/* Right actions */}
          <div className="flex items-center gap-2">

            {/* Create loop button (authenticated) */}
            {user && onCreateLoop && (
              <button
                onClick={onCreateLoop}
                className="btn-gradient text-xs sm:text-sm px-3 sm:px-5 py-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Loop</span>
              </button>
            )}

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="btn-ghost p-2"
              aria-label="Toggle theme"
            >
              {isDarkMode
                ? <Sun className="w-4.5 h-4.5" />
                : <Moon className="w-4.5 h-4.5" />
              }
            </button>

            {/* Authenticated user menu */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
                <Link
                  to="/profile"
                  className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-sm overflow-hidden ring-2 ring-transparent hover:ring-primary/50 transition-all duration-200 shrink-0"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{user.name?.charAt(0).toUpperCase()}</span>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-ghost p-2"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
                <Link to="/login" className="btn-ghost text-xs sm:text-sm px-3">Sign in</Link>
                <Link to="/signup" className="btn-primary text-xs sm:text-sm px-3 py-2">Join</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
