import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Lock, 
  Mail, 
  User, 
  Phone, 
  Car, 
  Building2, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState<UserRole>('GUEST');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Terms of Service.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await register(fullName, email, password, role);
      if (role === 'HOST') {
        navigate('/host', { replace: true });
      } else {
        navigate('/guest', { replace: true });
      }
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please try a different email.');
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
          Create Your Parkbnb Account
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Join thousands of drivers reserving stalls and hosts earning monthly income
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-3xl border border-slate-200/90 sm:px-10">
          
          {/* Account Type Selector */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              What would you like to do?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('GUEST')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                  role === 'GUEST'
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-100'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Car className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-extrabold text-slate-900">I Want to Park</span>
                  <span className="block text-[11px] text-slate-500">Driver searching for bays</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('HOST')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                  role === 'HOST'
                    ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-100'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-extrabold text-slate-900">I Want to Host</span>
                  <span className="block text-[11px] text-slate-500">Rent driveway or garage</span>
                </div>
              </button>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Legal Name
              </label>
              <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Zainab Ahmed"
                  required
                  className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Email Address */}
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
                  placeholder="name@domain.com"
                  required
                  className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mobile Phone (for Gate PIN & SMS)
              </label>
              <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm Password
                </label>
                <div className="relative rounded-xl border border-slate-300 focus-within:border-parkbnb-emerald focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="block w-full pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 bg-transparent rounded-xl focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start pt-1">
              <input
                id="agree-terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded border-slate-300 text-parkbnb-emerald focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="agree-terms" className="ml-2 block text-xs text-slate-600 font-medium cursor-pointer">
                I agree to the Parkbnb Marketplace Agreement, Host Standards, and Escrow Cancellation Policy.
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-parkbnb-navy hover:bg-parkbnb-emerald text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-parkbnb-emerald group-hover:text-white transition-colors" />
                  <span>Create Account & Continue</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Already have account */}
          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600 font-medium">
              Already have a Parkbnb account?{' '}
              <Link to="/login" className="text-emerald-700 hover:text-emerald-800 font-bold ml-1">
                Sign In here
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
