import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Car, 
  Search, 
  Sparkles, 
  Menu, 
  X, 
  ShieldCheck, 
  LayoutDashboard,
  ChevronDown,
  LogIn,
  LogOut,
  Building2,
  PlusCircle,
  HelpCircle,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavbarProps {
  onOpenAI: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAI }) => {
  const { currentUser, currentRole, switchRole, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const roleLabels: Record<UserRole, { label: string; badge: string; path: string }> = {
    GUEST: { label: 'Driver Mode', badge: 'bg-blue-100 text-blue-800 border-blue-200', path: '/guest' },
    HOST: { label: 'Host Mode', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', path: '/host' },
    ADMIN: { label: 'Admin Console', badge: 'bg-purple-100 text-purple-800 border-purple-200', path: '/admin' },
  };

  const handleRoleSwitch = async (role: UserRole) => {
    setIsRoleDropdownOpen(false);
    await switchRole(role);
    if (role === 'HOST') {
      navigate('/host');
    } else if (role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/guest');
    }
  };

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo & Platform Tagline */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-parkbnb-navy flex items-center justify-center text-white shadow-md group-hover:bg-parkbnb-emerald transition-colors">
              <span className="font-black text-xl tracking-tight text-parkbnb-emerald group-hover:text-white">P</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl text-parkbnb-navy tracking-tight">Parkbnb</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-50 text-parkbnb-emerald border border-emerald-200">PROD</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium -mt-1 hidden sm:block">Peer-to-Peer Parking</p>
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
            
            {/* Contextual Stakeholder Portals */}
            <Link 
              to="/guest" 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/guest') 
                  ? 'text-blue-600 bg-blue-50 font-bold border border-blue-200/60' 
                  : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
              }`}
            >
              <Car className="w-4 h-4 text-blue-600" />
              <span>Driver Passes</span>
            </Link>

            <Link 
              to="/host" 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/host') 
                  ? 'text-emerald-700 bg-emerald-50 font-bold border border-emerald-200/60' 
                  : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Host Hub</span>
            </Link>

            <Link 
              to="/admin" 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/admin') 
                  ? 'text-purple-700 bg-purple-50 font-bold border border-purple-200/60' 
                  : 'text-slate-600 hover:text-parkbnb-navy hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Admin Console</span>
            </Link>
          </nav>

          {/* Right Action Items */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* AI Smart Assistant Header Button */}
            <button
              onClick={onOpenAI}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-sm hover:shadow hover:brightness-105 transition-all"
              title="Open Parkbnb AI Parking Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-200" />
              <span className="hidden xs:inline">Ask AI</span>
            </button>

            {/* Persona Quick Switcher Pill (Auto Navigates to Portal on Change) */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsRoleDropdownOpen(!isRoleDropdownOpen);
                  setIsUserMenuOpen(false);
                }}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${roleLabels[currentRole].badge}`}
                title="Switch portal view"
              >
                <span>{roleLabels[currentRole].label}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {isRoleDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                >
                  <div className="px-3 py-1 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Switch Active Portal
                  </div>
                  
                  <button
                    onClick={() => handleRoleSwitch('GUEST')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      currentRole === 'GUEST' ? 'font-bold text-blue-700 bg-blue-50/60' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                        <Car className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="block font-bold">Driver Portal</span>
                        <span className="text-[10px] text-slate-500">Zainab Ahmed</span>
                      </div>
                    </div>
                    {currentRole === 'GUEST' && <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">Active</span>}
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('HOST')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      currentRole === 'HOST' ? 'font-bold text-emerald-700 bg-emerald-50/60' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="block font-bold">Host Portal</span>
                        <span className="text-[10px] text-slate-500">Tariq Mehmood</span>
                      </div>
                    </div>
                    {currentRole === 'HOST' && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">Active</span>}
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('ADMIN')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      currentRole === 'ADMIN' ? 'font-bold text-purple-700 bg-purple-50/60' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="block font-bold">Admin Console</span>
                        <span className="text-[10px] text-slate-500">System Ops</span>
                      </div>
                    </div>
                    {currentRole === 'ADMIN' && <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-bold">Active</span>}
                  </button>
                </div>
              )}
            </div>

            {/* User Account / Sign In Dropdown */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(!isUserMenuOpen);
                    setIsRoleDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <img 
                    src={currentUser.avatarUrl} 
                    alt={currentUser.fullName} 
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/30"
                  />
                  <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
                </button>

                {isUserMenuOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                  >
                    {/* User Profile Header */}
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-black text-slate-900 truncate">{currentUser.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {currentUser.role} Account
                      </span>
                    </div>

                    {/* Portal Quick Links */}
                    <div className="py-1">
                      <Link
                        to="/guest"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-semibold"
                      >
                        <Car className="w-4 h-4 text-blue-600" />
                        <span>Driver Passes & Bookings</span>
                      </Link>

                      <Link
                        to="/host"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-semibold"
                      >
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        <span>Host Dashboard & Earnings</span>
                      </Link>

                      <Link
                        to="/admin"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-semibold"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600" />
                        <span>Platform Admin Console</span>
                      </Link>
                    </div>

                    {/* Sign In to another account / Register */}
                    <div className="border-t border-slate-100 py-1">
                      <Link
                        to="/login"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-semibold"
                      >
                        <LogIn className="w-4 h-4 text-slate-500" />
                        <span>Sign In / Switch User</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-bold transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 hover:border-parkbnb-navy text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all flex items-center gap-1.5 shadow-2xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>

                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-xl bg-parkbnb-navy hover:bg-parkbnb-emerald text-xs font-bold text-white transition-all shadow-xs hidden sm:flex items-center gap-1.5"
                >
                  <span>Register</span>
                </Link>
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
            <Car className="w-4 h-4 text-blue-500" />
            Driver Passes & Bookings
          </Link>
          <Link
            to="/host"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Building2 className="w-4 h-4 text-emerald-500" />
            Host Hub & Earnings
          </Link>
          <Link
            to="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="w-4 h-4 text-purple-500" />
            Admin Console
          </Link>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex-1 text-center py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex-1 text-center py-2 rounded-xl bg-parkbnb-navy text-xs font-bold text-white"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
