import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Car, 
  Search, 
  Sparkles, 
  Bell, 
  Menu, 
  X, 
  ShieldCheck, 
  PlusCircle, 
  UserCircle2, 
  ChevronDown,
  LayoutDashboard,
  Bookmark
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavbarProps {
  onOpenAI: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAI }) => {
  const { currentUser, currentRole, switchRole } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const roleLabels: Record<UserRole, { label: string; badge: string }> = {
    GUEST: { label: 'Guest Mode', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
    HOST: { label: 'Host Mode', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    ADMIN: { label: 'Admin Console', badge: 'bg-purple-100 text-purple-800 border-purple-200' },
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo & Platform Tagline */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-parkbnb-navy flex items-center justify-center text-white shadow-md group-hover:bg-parkbnb-emerald transition-colors">
              <span className="font-black text-xl tracking-tight text-parkbnb-emerald group-hover:text-white">P</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl text-parkbnb-navy tracking-tight">Parkbnb</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-50 text-parkbnb-emerald border border-emerald-200">PROD</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium -mt-1 hidden sm:block">Parking Marketplace</p>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link 
              to="/search" 
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/search') 
                  ? 'text-parkbnb-emerald bg-emerald-50/60 font-bold' 
                  : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              Find Parking
            </Link>
            <Link 
              to="/how-it-works" 
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive('/how-it-works') 
                  ? 'text-parkbnb-emerald bg-emerald-50/60 font-bold' 
                  : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
              }`}
            >
              How It Works
            </Link>
            
            {/* Contextual Portal Link based on Current Role */}
            {currentRole === 'GUEST' && (
              <Link 
                to="/guest" 
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  isActive('/guest') 
                    ? 'text-parkbnb-emerald bg-emerald-50/60 font-bold' 
                    : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                My Passes & Bookings
              </Link>
            )}

            {currentRole === 'HOST' && (
              <Link 
                to="/host" 
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  isActive('/host') 
                    ? 'text-parkbnb-emerald bg-emerald-50/60 font-bold' 
                    : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Host Hub & Listings
              </Link>
            )}

            {currentRole === 'ADMIN' && (
              <Link 
                to="/admin" 
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  isActive('/admin') 
                    ? 'text-parkbnb-emerald bg-emerald-50/60 font-bold' 
                    : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Console
              </Link>
            )}
          </nav>

          {/* Right Action Items */}
          <div className="flex items-center gap-2.5">
            
            {/* AI Smart Assistant Button */}
            <button
              onClick={onOpenAI}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-sm hover:shadow hover:brightness-105 transition-all"
              title="Open Parkbnb AI Parking Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Ask AI</span>
            </button>

            {/* Persona Switcher Pill (Critical for multi-stakeholder testing) */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all shadow-sm ${roleLabels[currentRole].badge}`}
              >
                <span>{roleLabels[currentRole].label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {isRoleDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2"
                  onClick={() => setIsRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-1 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Switch Test Persona
                  </div>
                  <button
                    onClick={() => switchRole('GUEST')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      currentRole === 'GUEST' ? 'font-bold text-blue-600 bg-blue-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span>🚗 Guest (Driver)</span>
                    {currentRole === 'GUEST' && <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">Active</span>}
                  </button>
                  <button
                    onClick={() => switchRole('HOST')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      currentRole === 'HOST' ? 'font-bold text-emerald-600 bg-emerald-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span>🅿️ Host (Space Owner)</span>
                    {currentRole === 'HOST' && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">Active</span>}
                  </button>
                  <button
                    onClick={() => switchRole('ADMIN')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      currentRole === 'ADMIN' ? 'font-bold text-purple-600 bg-purple-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span>🛡️ Platform Admin</span>
                    {currentRole === 'ADMIN' && <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">Active</span>}
                  </button>
                </div>
              )}
            </div>

            {/* Profile Avatar & Name */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-1 border-l border-slate-200">
                <img 
                  src={currentUser.avatarUrl} 
                  alt={currentUser.fullName} 
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200"
                />
                <span className="text-xs font-semibold text-slate-700 hidden lg:inline max-w-[100px] truncate">
                  {currentUser.fullName}
                </span>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-parkbnb-navy rounded-lg"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <Link
            to="/search"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Search className="w-4 h-4 text-parkbnb-emerald" />
            Find Parking
          </Link>
          <Link
            to="/guest"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LayoutDashboard className="w-4 h-4 text-blue-500" />
            Guest Portal
          </Link>
          <Link
            to="/host"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-500" />
            Host Hub
          </Link>
          <Link
            to="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="w-4 h-4 text-purple-500" />
            Admin Console
          </Link>
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenAI();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-bold mt-2"
          >
            <Sparkles className="w-4 h-4" />
            Launch AI Assistant
          </button>
        </div>
      )}
    </header>
  );
};
