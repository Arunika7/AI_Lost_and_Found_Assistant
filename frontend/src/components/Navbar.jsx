import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import { Search, PlusCircle, LayoutDashboard, LogOut, User, Sparkles, Sun, Moon, Bell, Check } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications/my-notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav border-b border-borderMain">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-textMain">
                FindIt<span className="text-indigo-600 dark:text-indigo-400">AI</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-indigo-400">
                AI Lost & Found
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/lost-items" className="text-textMuted hover:text-textMain text-sm font-medium transition-colors flex items-center gap-1.5">
              <Search className="w-4 h-4 text-textMuted" /> Lost Items
            </Link>
            <Link to="/found-items" className="text-textMuted hover:text-textMain text-sm font-medium transition-colors flex items-center gap-1.5">
              <Search className="w-4 h-4 text-textMuted" /> Found Items
            </Link>

            {user && (
              <>
                <Link to="/report-lost" className="text-textMuted hover:text-red-600 dark:hover:text-red-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-red-600 dark:text-red-400" /> Report Lost
                </Link>
                <Link to="/report-found" className="text-textMuted hover:text-emerald-600 dark:hover:text-emerald-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Report Found
                </Link>
                <Link to="/dashboard" className="text-textMuted hover:text-indigo-600 dark:hover:text-indigo-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Dashboard
                </Link>
              </>
            )}
          </div>

          {/* Auth & Utility Action Buttons */}
          <div className="flex items-center space-x-3">
            
            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-textMuted hover:text-textMain bg-bgCardSolid border border-borderMain rounded-full transition-all"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
            </button>

            {/* Notification Bell Dropdown */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-2 text-textMuted hover:text-textMain bg-bgCardSolid border border-borderMain rounded-full transition-all relative"
                  title="In-App Match Notifications"
                >
                  <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Dropdown Box */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-3 w-80 bg-bgCardSolid border border-borderMain rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in duration-200">
                    <div className="flex justify-between items-center pb-3 border-b border-borderMain">
                      <h4 className="font-bold text-sm text-textMain flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> AI Match Alerts
                      </h4>
                      <span className="text-xs text-textMuted font-semibold">{unreadCount} new</span>
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2 pt-3">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-textMuted text-center py-4">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 rounded-xl border transition-all ${
                              n.is_read
                                ? 'bg-bgMain border-borderMain text-textMuted'
                                : 'bg-indigo-500/10 border-indigo-500/30 text-textMain font-medium'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <h5 className="font-bold text-xs text-indigo-600 dark:text-indigo-300">{n.title}</h5>
                              {!n.is_read && (
                                <button
                                  onClick={() => markRead(n.id)}
                                  className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                                >
                                  <Check className="w-3 h-3" /> Read
                                </button>
                              )}
                            </div>
                            <p className="text-[11px] mt-1 line-clamp-2">{n.message}</p>
                            <span className="text-[9px] text-textMuted block mt-1">
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-bgCardSolid border border-borderMain px-3 py-1.5 rounded-full text-xs font-medium text-textMain">
                  <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>{user.full_name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-textMuted hover:text-red-600 dark:hover:text-red-400 hover:bg-bgCardSolid rounded-full transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-textMuted hover:text-textMain px-3 py-2 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-105"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
