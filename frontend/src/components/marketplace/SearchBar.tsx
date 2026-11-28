import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, Car, Search, ChevronRight } from 'lucide-react';

interface SearchBarProps {
  initialLocation?: string;
  initialVehicle?: string;
  compact?: boolean;
}

const QUICK_CITIES = ['All Cities', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Multan', 'Faisalabad', 'Dubai', 'London'];

export const SearchBar: React.FC<SearchBarProps> = ({ 
  initialLocation = '', 
  initialVehicle = 'ALL',
  compact = false 
}) => {
  const navigate = useNavigate();
  const [location, setLocation] = useState(initialLocation);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('14:00');
  const [vehicleType, setVehicleType] = useState(initialVehicle);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      location: location === 'All Cities' ? '' : location,
      date,
      start: startTime,
      end: endTime,
      vehicle: vehicleType
    });
    navigate(`/search?${params.toString()}`);
  };

  const handleCityClick = (city: string) => {
    const targetCity = city === 'All Cities' ? '' : city;
    setLocation(targetCity);
    const params = new URLSearchParams({
      location: targetCity,
      date,
      start: startTime,
      end: endTime,
      vehicle: vehicleType
    });
    navigate(`/search?${params.toString()}`);
  };

  if (compact) {
    return (
      <div className="w-full space-y-2">
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-card border border-slate-200/80 p-2 flex flex-col md:flex-row items-center gap-2">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 w-full">
            <MapPin className="w-4 h-4 text-parkbnb-emerald shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Search any city, area, or landmark (e.g. Lahore, Karachi, Islamabad...)"
              className="w-full text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>
          
          <div className="h-6 w-px bg-slate-200 hidden md:block" />

          <div className="flex items-center gap-2 px-3 py-2 w-full md:w-auto">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="time" 
              value={startTime} 
              onChange={(e) => setStartTime(e.target.value)}
              className="text-xs font-semibold text-slate-700 focus:outline-none bg-transparent"
            />
            <span className="text-slate-400 text-xs">to</span>
            <input 
              type="time" 
              value={endTime} 
              onChange={(e) => setEndTime(e.target.value)}
              className="text-xs font-semibold text-slate-700 focus:outline-none bg-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-parkbnb-emerald text-white font-bold text-sm hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        {/* Quick city pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-medium shrink-0">Quick jump:</span>
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleCityClick(city)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                (location === city || (city === 'All Cities' && !location))
                  ? 'bg-parkbnb-emerald text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3">
      <form 
        onSubmit={handleSearch} 
        className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-4 sm:p-5 md:p-6 transition-all"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          
          {/* Location Field */}
          <div className="flex flex-col gap-1 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 hover:border-parkbnb-emerald transition-colors">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-parkbnb-emerald" />
              Destination / City
            </span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Any city, airport, landmark..."
              className="w-full text-sm font-bold text-parkbnb-navy bg-transparent focus:outline-none truncate"
            />
          </div>

          {/* Date Field */}
          <div className="flex flex-col gap-1 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 hover:border-parkbnb-emerald transition-colors">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-parkbnb-emerald" />
              Reservation Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-sm font-bold text-parkbnb-navy bg-transparent focus:outline-none"
            />
          </div>

          {/* Time Slot Field */}
          <div className="flex flex-col gap-1 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 hover:border-parkbnb-emerald transition-colors">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-parkbnb-emerald" />
              Parking Duration
            </span>
            <div className="flex items-center gap-1.5 text-sm font-bold text-parkbnb-navy">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold focus:outline-none"
              />
              <span className="text-slate-400 font-normal">→</span>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold focus:outline-none"
              />
            </div>
          </div>

          {/* Vehicle Type Field */}
          <div className="flex flex-col gap-1 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 hover:border-parkbnb-emerald transition-colors">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-parkbnb-emerald" />
              Vehicle Size
            </span>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="w-full text-sm font-bold text-parkbnb-navy bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">Any Vehicle</option>
              <option value="SEDAN">Standard Sedan</option>
              <option value="SUV">SUV / Crossover</option>
              <option value="EV">Electric Vehicle (EV)</option>
              <option value="COMPACT">Compact / Hatchback</option>
              <option value="VAN">Van / Pickup</option>
              <option value="MOTORCYCLE">Motorcycle</option>
            </select>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-parkbnb-emerald" />
            <span>Guaranteed reserved stall with live host availability confirmation</span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-parkbnb-navy text-white hover:bg-parkbnb-emerald font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            <Search className="w-4 h-4 text-parkbnb-emerald group-hover:text-white transition-colors" />
            <span>Find Available Spaces</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </form>

      {/* Popular City Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
        <span className="text-slate-400 font-semibold mr-1">Popular Cities:</span>
        {QUICK_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => handleCityClick(city)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              (location === city || (city === 'All Cities' && !location))
                ? 'bg-parkbnb-emerald text-white shadow-sm scale-105'
                : 'bg-white/90 text-slate-700 border border-slate-200/80 hover:bg-emerald-50 hover:border-parkbnb-emerald'
            }`}
          >
            {city}
          </button>
        ))}
      </div>
    </div>
  );
};
