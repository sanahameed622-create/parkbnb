import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Car, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  DollarSign, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  HelpCircle,
  Lock,
  Layers
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-parkbnb-emerald uppercase tracking-wider">
          Marketplace Architecture
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-parkbnb-navy tracking-tight">
          How Parkbnb Works
        </h1>
        <p className="text-base text-slate-600 font-medium">
          Parkbnb connects property owners who have empty parking spaces with drivers seeking guaranteed, affordable parking in high-demand urban areas.
        </p>
      </div>

      {/* Dual Journey Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Guest Side */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-parkbnb-navy">For Drivers (Guests)</h2>
              <p className="text-xs text-slate-500">Find, reserve, and park in 4 simple steps</p>
            </div>
          </div>

          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0 text-[11px]">1</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Search by Location & Time</p>
                <p className="mt-0.5">Enter your destination (e.g. Victoria Hospital), choose your arrival date, hours, and vehicle type.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0 text-[11px]">2</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Compare Listings on Interactive Map</p>
                <p className="mt-0.5">Inspect verified photos, hourly/daily pricing, EV charging availability, security features, and community reviews.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0 text-[11px]">3</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Instant Simulated Checkout</p>
                <p className="mt-0.5">PostgreSQL locks the stall with an atomic temporary hold to prevent double-booking. Complete simulated checkout.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0 text-[11px]">4</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Check-in with Digital Parking Pass</p>
                <p className="mt-0.5">Access your reservation anytime with your automated gate PIN code and turn-by-turn navigation link.</p>
              </div>
            </div>
          </div>

          <Link
            to="/search"
            className="block text-center py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors"
          >
            Find a Parking Space
          </Link>
        </div>

        {/* Host Side */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-parkbnb-emerald flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-parkbnb-navy">For Space Owners (Hosts)</h2>
              <p className="text-xs text-slate-500">Monetize unused residential or commercial space</p>
            </div>
          </div>

          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center shrink-0 text-[11px]">1</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">List Your Space in Minutes</p>
                <p className="mt-0.5">Add driveway or garage dimensions, upload clear photos, and specify vehicle types accepted (sedans, SUVs, EVs).</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center shrink-0 text-[11px]">2</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Set Your Schedule & Rates</p>
                <p className="mt-0.5">Define recurring weekly availability (e.g. Mon–Fri 9am to 6pm while at work) and set your hourly rate.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center shrink-0 text-[11px]">3</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Automated Approvals & Bookings</p>
                <p className="mt-0.5">Admin reviews and activates the listing. Guests reserve automatically; guests receive automated gate instructions.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center shrink-0 text-[11px]">4</div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Track Earnings & Payouts</p>
                <p className="mt-0.5">100% of your base quoted rate accrues directly to your simulated host ledger balance with one-click payout requests.</p>
              </div>
            </div>
          </div>

          <Link
            to="/host"
            className="block text-center py-3 rounded-2xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-colors"
          >
            Go to Host Dashboard
          </Link>
        </div>

      </div>

      {/* Frequently Asked Questions */}
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-black text-parkbnb-navy">Frequently Asked Questions</h3>
          <p className="text-xs text-slate-500">Everything you need to know about Parkbnb's rules and simulation ledger</p>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <h4 className="font-bold text-sm text-slate-900">How is overlapping parking prevented?</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Parkbnb enforces a two-tier architectural guarantee: optimistic 10-minute hold reservation locks in FastAPI, backed by PostgreSQL physical <code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-700 font-mono">tsrange</code> exclusion constraints (<code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-700 font-mono">EXCLUDE USING gist</code>). It is mathematically impossible for two confirmed bookings to overlap.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <h4 className="font-bold text-sm text-slate-900">What is the cancellation policy?</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              In accordance with business rule BR-12, reservations cancelled more than 24 hours prior to check-in receive a 100% full simulated refund. Cancellations made within 24 hours of start time receive a 50% base rate refund.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <h4 className="font-bold text-sm text-slate-900">Are real bank accounts or credit cards charged?</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              No. Parkbnb is architected with a double-entry financial simulation ledger. All payment checkout flows, escrow balances, and host payout requests are recorded in real PostgreSQL ledger tables without touching fiat banking systems.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
