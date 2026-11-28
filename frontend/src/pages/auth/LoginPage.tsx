import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Car, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, switchRole } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Return to intended page or default portal based on role
  const from = (location.state as any)?.from?.pathname || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else if (email.includes('host') || email.includes('tariq')) {
        navigate('/host', { replace: true });
      } else if (email.includes('admin')) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/guest', { replace: true });
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (role: UserRole) => {
    setError(null);
    setIsLoading(true);
    try {
      await switchRole(role);
      if (role === 'HOST') {
        navigate('/host', { replace: true });
      } else if (role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/guest', { replace: true });
      }
    } catch (err: any) {
      setError(err?.message || 'Quick login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 via-white to-slate-100">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
          <div className="w-12 h-12 rounded-2xl bg-parkbnb-navy flex items-center justify-center text-white shadow-lg group-hover:bg-parkbnb-emerald transition-colors">
            <span className="font-black text-2xl text-parkbnb-emerald group-hover:text-white">P</span>
          </div>
          <div className="text-left">
            <span className="font-extrabold text-2xl text-parkbnb-navy tracking-tight block">Parkbnb</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block -mt-1">Verified Parking Marketplace</span>
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-parkbnb-navy tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Book reserved parking bays or manage your hosted driveways
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        
        {/* Main Card */}
        <div className="bg-white py-8 px-6 shadow-2xl rounded-3xl border border-slate-200/90 sm:px-10">
          
          {/* Quick Demo Personas - 1-Click Access */}
          <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-parkbnb-emerald" />
                1-Click Instant Sign In
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                Demo Accounts
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('GUEST')}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 hover:shadow-xs transition-all text-center group"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform">
                  <Car className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-800">Driver (Guest)</span>
                <span className="text-[10px] text-slate-500 truncate max-w-full">Zainab Ahmed</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('HOST')}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 hover:shadow-xs transition-all text-center group"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-800">Space Owner</span>
                <span className="text-[10px] text-slate-500 truncate max-w-full">Tariq Mehmood</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('ADMIN')}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-500 hover:bg-purple-50/50 hover:shadow-xs transition-all text-center group"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center mb-1 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-800">Admin Ops</span>
                <span className="text-[10px] text-slate-500 truncate max-w-full">Full Control</span>
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-slate-400 font-semibold uppercase tracking-wider">
                Or Sign In With Email
              </span>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="driver@example.com"
                  required
                  className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => alert('For demo accounts, use password: password123 (or admin123 for Admin).')}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-bold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="block w-full pl-9 pr-10 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-parkbnb-emerald focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-600 font-medium cursor-pointer">
                Keep me signed in on this browser
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-parkbnb-navy hover:bg-parkbnb-emerald text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserCheck className="w-4 h-4 text-parkbnb-emerald group-hover:text-white transition-colors" />
                  <span>Sign In to Parkbnb</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* New to Parkbnb footer */}
          <div className="mt-6 pt-6 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-600 font-medium">
              Don't have an account yet?
            </p>
            <Link
              to="/register"
              className="w-full block py-2.5 px-4 rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-bold transition-colors"
            >
              Create New Parkbnb Account
            </Link>
          </div>

          {/* Security & Guarantee Trust Seals */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Guaranteed Reserved Stalls
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Zero Double-Booking
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
