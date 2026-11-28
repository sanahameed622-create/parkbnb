import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Zap, 
  DollarSign, 
  CheckCircle2, 
  ArrowRight, 
  Car, 
  Key, 
  Sparkles 
} from 'lucide-react';
import { SearchBar } from '../../components/marketplace/SearchBar';
import { SpaceCard } from '../../components/marketplace/SpaceCard';
import { MOCK_SPACES } from '../../data/mockSpaces';
import { ParkingSpace, Booking } from '../../types';
import { BookingModal } from '../../components/booking/BookingModal';
import { api } from '../../services/api';

interface HomePageProps {
  onOpenAI: () => void;
  onNewBooking?: (booking: Booking) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenAI, onNewBooking }) => {
  const [selectedSpaceForBooking, setSelectedSpaceForBooking] = useState<ParkingSpace | null>(null);
  const [spaces, setSpaces] = useState<ParkingSpace[]>(MOCK_SPACES);
  const [calcHours, setCalcHours] = useState(6);
  const [calcRate, setCalcRate] = useState(180);

  useEffect(() => {
    let isMounted = true;
    api.spaces.search()
      .then((data) => {
        if (isMounted) {
          const spaceMap = new Map<string, ParkingSpace>();
          MOCK_SPACES.forEach(s => spaceMap.set(s.id, s));
          if (Array.isArray(data)) {
            data.forEach(s => spaceMap.set(s.id, s));
          }
          setSpaces(Array.from(spaceMap.values()));
        }
      })
      .catch((err) => {
        console.warn('Backend spaces query fallback to mock:', err);
      });
    return () => { isMounted = false; };
  }, []);

  const estimatedMonthly = Math.round(calcHours * calcRate * 26);

  return (
    <div className="space-y-20 pb-16">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-gradient-to-b from-slate-100/80 via-white to-parkbnb-cloud">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Headline & Badges */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200/80 text-emerald-800 text-xs font-bold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-parkbnb-emerald" />
              <span>Next-Gen Parking Rental Marketplace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-parkbnb-navy tracking-tight leading-tight">
              Rent Private Driveways. <br />
              <span className="text-parkbnb-emerald">Park Stress-Free</span> in Seconds.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 font-medium max-w-2xl mx-auto">
              Eliminate circling the block. Reserve guaranteed private garages, gated driveways, and commercial stalls hosted by verified local property owners.
            </p>
          </div>

          {/* Master Search Bar */}
          <SearchBar />

          {/* Trust Badges Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-12 text-center">
            <div className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-parkbnb-navy">100%</p>
              <p className="text-xs text-slate-500 font-medium">Guaranteed Stall Hold</p>
            </div>
            <div className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-parkbnb-emerald">15 min</p>
              <p className="text-xs text-slate-500 font-medium">Average Time Saved</p>
            </div>
            <div className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-parkbnb-navy">0%</p>
              <p className="text-xs text-slate-500 font-medium">Overlapping Bookings</p>
            </div>
            <div className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 shadow-xs">
              <p className="text-2xl font-black text-parkbnb-emerald">24/7</p>
              <p className="text-xs text-slate-500 font-medium">AI & Host Concierge</p>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Available Spaces */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-parkbnb-emerald uppercase tracking-wider">Prime Locations</span>
            <h2 className="text-2xl sm:text-3xl font-black text-parkbnb-navy">Featured Parking Spaces</h2>
            <p className="text-sm text-slate-500 mt-1">Inspected, verified, and ready for instant reservation today.</p>
          </div>
          <Link 
            to="/search" 
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <span>Explore All Spaces</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spaces.slice(0, 6).map((space) => (
            <SpaceCard 
              key={space.id} 
              space={space} 
              onBookNow={(sp) => setSelectedSpaceForBooking(sp)}
              featured={space.id === 'sp-lhr-1' || space.id === 'sp-1'}
            />
          ))}
        </div>
      </section>

      {/* Popular Cities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-parkbnb-emerald uppercase tracking-wider">Anywhere, Nationwide & Global</span>
          <h2 className="text-2xl sm:text-3xl font-black text-parkbnb-navy">Explore Parking in Major Cities</h2>
          <p className="text-sm text-slate-500 mt-1">From commercial business centers to airport shuttles, discover reserved parking spots wherever you travel.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { name: 'Lahore', count: 'Gulberg • DHA • Airport', img: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=300&auto=format&fit=crop&q=80' },
            { name: 'Karachi', count: 'Clifton • PECHS • DHA', img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&auto=format&fit=crop&q=80' },
            { name: 'Islamabad', count: 'Blue Area • F-7 • Centaurus', img: 'https://images.unsplash.com/photo-1608493183570-36940d9e8df9?w=300&auto=format&fit=crop&q=80' },
            { name: 'Rawalpindi', count: 'Saddar • Cantt Station', img: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=300&auto=format&fit=crop&q=80' },
            { name: 'Dubai', count: 'Business Bay • Downtown', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=300&auto=format&fit=crop&q=80' },
            { name: 'London', count: 'Westminster • Victoria', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=300&auto=format&fit=crop&q=80' },
          ].map((city) => (
            <Link
              key={city.name}
              to={`/search?location=${encodeURIComponent(city.name)}`}
              className="group relative rounded-2xl overflow-hidden shadow-card border border-slate-200/80 aspect-[4/5] flex flex-col justify-end p-4 transition-transform hover:-translate-y-1 hover:shadow-lg"
            >
              <img 
                src={city.img} 
                alt={city.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-parkbnb-navy/90 via-parkbnb-navy/40 to-transparent" />
              <div className="relative z-10 text-white">
                <p className="font-extrabold text-base">{city.name}</p>
                <p className="text-[10px] text-emerald-300 font-medium truncate">{city.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3-Step Walkthrough: How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-parkbnb-navy rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl">
          
          <div className="relative z-10 max-w-3xl mb-12">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Effortless Workflow</span>
            <h2 className="text-3xl sm:text-4xl font-black mt-2">How Parkbnb Works</h2>
            <p className="text-sm text-slate-300 mt-2">
              From finding a spot on the interactive map to driving in with your personal check-in PIN.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            
            {/* Step 1 */}
            <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-6 border border-slate-700/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-parkbnb-emerald text-white flex items-center justify-center font-black text-lg">
                1
              </div>
              <h3 className="text-lg font-bold">Search & Reserve</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Choose your destination, reservation date, and arrival hours. Filter by EV charger, covered shade, or vehicle size.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-6 border border-slate-700/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-parkbnb-emerald text-white flex items-center justify-center font-black text-lg">
                2
              </div>
              <h3 className="text-lg font-bold">Simulated Checkout</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Atomic database concurrency locks the stall for 10 minutes. Complete the zero-dollar simulated ledger transaction.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-6 border border-slate-700/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-parkbnb-emerald text-white flex items-center justify-center font-black text-lg">
                3
              </div>
              <h3 className="text-lg font-bold">Arrive & Park</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Receive your digital parking pass with an access PIN and gate code. Park with total peace of mind under CCTV surveillance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Host Earnings Calculator */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-emerald-50 via-white to-slate-50 rounded-3xl p-8 sm:p-12 border border-emerald-200/80 shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            
            <div className="space-y-4">
              <span className="text-xs font-bold text-parkbnb-emerald uppercase tracking-wider">Host Opportunity</span>
              <h2 className="text-3xl sm:text-4xl font-black text-parkbnb-navy">
                Turn Your Empty Driveway into Steady Monthly Income
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Have an empty driveway while at work, or an extra garage bay? List it on Parkbnb in 4 minutes, set your own calendar hours, and enjoy automated simulated payouts.
              </p>

              <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-parkbnb-emerald" />
                  Free to list
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-parkbnb-emerald" />
                  Automated scheduling
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-parkbnb-emerald" />
                  100% Host Earnings
                </span>
              </div>

              <div className="pt-4">
                <Link
                  to="/host"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-parkbnb-navy hover:bg-parkbnb-emerald text-white font-bold text-sm shadow-md transition-colors"
                >
                  <span>Start Hosting Today</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Interactive Calculator Slider */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
              <h3 className="font-black text-lg text-parkbnb-navy">Estimate Your Monthly Earnings</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600">Hours Rented Daily</span>
                    <span className="text-parkbnb-emerald font-black text-sm">{calcHours} hrs/day</span>
                  </div>
                  <input 
                    type="range" 
                    min={2} 
                    max={12} 
                    value={calcHours}
                    onChange={(e) => setCalcHours(Number(e.target.value))}
                    className="w-full accent-parkbnb-emerald cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600">Hourly Rate Target</span>
                    <span className="text-parkbnb-emerald font-black text-sm">Rs. {calcRate} / hr</span>
                  </div>
                  <input 
                    type="range" 
                    min={100} 
                    max={400} 
                    step={20}
                    value={calcRate}
                    onChange={(e) => setCalcRate(Number(e.target.value))}
                    className="w-full accent-parkbnb-emerald cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 text-white text-center space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Estimated Monthly Earnings</p>
                <p className="text-3xl font-black text-emerald-400">Rs. {estimatedMonthly.toLocaleString()}</p>
                <p className="text-[10px] text-slate-500">Based on 26 active operating days per month</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Floating Booking Modal */}
      {selectedSpaceForBooking && (
        <BookingModal
          space={selectedSpaceForBooking}
          isOpen={!!selectedSpaceForBooking}
          onClose={() => setSelectedSpaceForBooking(null)}
          onBookingConfirmed={(b) => {
            if (onNewBooking) onNewBooking(b);
          }}
        />
      )}

    </div>
  );
};
