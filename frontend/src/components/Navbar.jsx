import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, PlusCircle, LayoutDashboard, LogOut, User, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
                FindIt<span className="text-indigo-400">AI</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                AI Lost & Found
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/lost-items" className="text-slate-300 hover:text-white text-sm font-medium transition-colors flex items-center gap-1.5">
              <Search className="w-4 h-4 text-slate-400" /> Lost Items
            </Link>
            <Link to="/found-items" className="text-slate-300 hover:text-white text-sm font-medium transition-colors flex items-center gap-1.5">
              <Search className="w-4 h-4 text-slate-400" /> Found Items
            </Link>

            {user && (
              <>
                <Link to="/report-lost" className="text-slate-300 hover:text-red-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-red-400" /> Report Lost
                </Link>
                <Link to="/report-found" className="text-slate-300 hover:text-emerald-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-emerald-400" /> Report Found
                </Link>
                <Link to="/dashboard" className="text-slate-300 hover:text-indigo-400 text-sm font-medium transition-colors flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4 text-indigo-400" /> Dashboard
                </Link>
              </>
            )}
          </div>

          {/* Auth Action Buttons */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-full text-xs font-medium text-slate-200">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{user.full_name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition-colors"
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
