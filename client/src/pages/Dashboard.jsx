import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, Moon, Sun, Compass, LogIn } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Navbar */}
      <nav className="glass dark:glass-dark sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">L</span>
              </div>
              <span className="font-bold text-xl tracking-tight">Loop</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                {user ? (
                  <>
                    <Link to="/profile" className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-400 to-blue-400 flex items-center justify-center text-white font-medium overflow-hidden border border-white dark:border-gray-800 shadow-sm hover:ring-2 hover:ring-purple-500 transition-all">
                      {user.avatar ? (
                        <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user.name?.charAt(0).toUpperCase()
                      )}
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="hidden sm:inline">Logout</span>
                    </button>
                  </>
                ) : (
                  <Link 
                    to="/login"
                    className="flex items-center gap-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {user ? `Welcome back, ${user.name.split(' ')[0]}! 👋` : 'Welcome to Loop! 👋'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {user ? "Here's what's happening in your loops today." : "Join the ultimate social accountability platform."}
          </p>
        </div>

        {/* Skeleton Grid for upcoming modules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="glass dark:glass-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">{user ? 'Recent Activity' : 'Trending Activity'}</h2>
                <button className="text-sm text-purple-600 dark:text-purple-400 font-medium hover:underline">View All</button>
              </div>
              
              {/* Skeletons */}
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                  <Compass className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium mb-1">
                  {user ? 'No activity yet' : 'Discover new loops'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user ? 'Join a loop to see updates from friends.' : 'Sign in to start tracking habits with friends.'}
                </p>
                {!user && (
                  <div className="mt-6">
                    <Link to="/signup" className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all">
                      Join the Loop
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass dark:glass-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-white/5 bg-gradient-to-br from-purple-500/10 to-blue-500/10">
              <h2 className="text-lg font-semibold mb-4">Your Stats</h2>
              {user ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl text-center">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">0</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mt-1">Active Loops</div>
                    </div>
                    <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl text-center">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">0</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mt-1">Day Streak</div>
                    </div>
                  </div>
                  <button className="w-full mt-4 py-2.5 bg-white dark:bg-gray-800 text-sm font-medium rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm">
                    Explore Loops
                  </button>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <span className="text-xl">🔒</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Sign in to track your active loops and daily streaks.</p>
                  <Link to="/login" className="w-full inline-block py-2.5 bg-white dark:bg-gray-800 text-sm font-medium rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm">
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
