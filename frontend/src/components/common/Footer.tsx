import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Info, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-parkbnb-navy text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-parkbnb-emerald flex items-center justify-center text-white font-black text-lg">
                P
              </div>
              <span className="text-2xl font-black text-white tracking-tight">Parkbnb</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              The modern marketplace connecting unused driveways, private garages, and residential parking spaces with drivers seeking guaranteed, stress-free parking.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-400 text-xs font-semibold border border-emerald-800/60">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live Demo Environment
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-parkbnb-emerald" />
                Zero Overlap Guarantee
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">For Drivers</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search" className="hover:text-emerald-400 transition-colors">Find Parking</Link>
              </li>
              <li>
                <Link to="/search?type=EV_STATION" className="hover:text-emerald-400 transition-colors">EV Charging Bays</Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-emerald-400 transition-colors">How Booking Works</Link>
              </li>
              <li>
                <Link to="/guest" className="hover:text-emerald-400 transition-colors">Active Passes & Permits</Link>
              </li>
            </ul>
          </div>

          {/* For Hosts */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">For Space Owners</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/host" className="hover:text-emerald-400 transition-colors">List Your Driveway</Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-emerald-400 transition-colors">Earnings Calculator</Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-emerald-400 transition-colors">Host Guidelines</Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-emerald-400 transition-colors">Payout Simulation</Link>
              </li>
            </ul>
          </div>

          {/* Platform Governance */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Architecture</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/admin" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
                  Admin Console <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <a href="#rules" className="hover:text-emerald-400 transition-colors">Business Rules (BR-01..25)</a>
              </li>
              <li>
                <a href="#ledger" className="hover:text-emerald-400 transition-colors">Double-Entry Ledger</a>
              </li>
              <li>
                <a href="#concurrency" className="hover:text-emerald-400 transition-colors">PostgreSQL tsrange Lock</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Simulated Financial Ledger Notice:</strong> Parkbnb operates on a double-entry mock ledger for educational and architectural demonstration. No real bank accounts or currency transfers occur.
            </span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 whitespace-nowrap">v1.0.0-PROD-SPEC</span>
        </div>

        {/* Bottom Credits */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Parkbnb Marketplace Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Host Protection Policy</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
