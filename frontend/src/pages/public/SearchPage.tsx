import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Filter, 
  Map, 
  List, 
  SlidersHorizontal, 
  Zap, 
  ShieldCheck, 
  Star, 
  Car,
  X
} from 'lucide-react';
import { MOCK_SPACES } from '../../data/mockSpaces';
import { ParkingSpace, Booking, SpaceType } from '../../types';
import { SpaceCard } from '../../components/marketplace/SpaceCard';
import { SpaceMap } from '../../components/marketplace/SpaceMap';
import { SearchBar } from '../../components/marketplace/SearchBar';
import { BookingModal } from '../../components/booking/BookingModal';
import { api } from '../../services/api';

interface SearchPageProps {
  onNewBooking?: (booking: Booking) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onNewBooking }) => {
  const [searchParams] = useSearchParams();
  const initialLocation = searchParams.get('location') || '';
  
  const [viewMode, setViewMode] = useState<'SPLIT' | 'LIST' | 'MAP'>('SPLIT');
  const [selectedSpaceType, setSelectedSpaceType] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(800);
  const [onlyEV, setOnlyEV] = useState<boolean>(false);
  const [onlyCovered, setOnlyCovered] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'PRICE_ASC' | 'PRICE_DESC' | 'RATING'>('PRICE_ASC');
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);
  const [bookingSpace, setBookingSpace] = useState<ParkingSpace | null>(null);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [rawSpaces, setRawSpaces] = useState<ParkingSpace[]>(MOCK_SPACES);

  useEffect(() => {
    let isMounted = true;
    const locParam = (initialLocation && initialLocation !== 'All Cities') ? initialLocation : undefined;
    api.spaces.search({
      location: locParam,
      space_type: selectedSpaceType !== 'ALL' ? selectedSpaceType : undefined,
      max_price: maxPrice,
      ev_charging: onlyEV || undefined,
      covered: onlyCovered || undefined,
      sort_by: sortBy,
    })
      .then((data) => {
        if (isMounted) {
          const spaceMap = new Map<string, ParkingSpace>();
          MOCK_SPACES.forEach(s => spaceMap.set(s.id, s));
          if (Array.isArray(data)) {
            data.forEach(s => spaceMap.set(s.id, s));
          }
          setRawSpaces(Array.from(spaceMap.values()));
        }
      })
      .catch((err) => {
        console.warn('API spaces query error, falling back to client filter:', err);
      });
    return () => { isMounted = false; };
  }, [initialLocation, selectedSpaceType, maxPrice, onlyEV, onlyCovered, sortBy]);

  // Filter & Sort Logic
  const filteredSpaces = useMemo(() => {
    let result = rawSpaces.filter((space) => {
      if (selectedSpaceType !== 'ALL' && space.spaceType !== selectedSpaceType) {
        return false;
      }
      if (space.hourlyRate > maxPrice) {
        return false;
      }
      if (onlyEV && !space.features.includes('EV_CHARGING')) {
        return false;
      }
      if (onlyCovered && !space.features.includes('COVERED_ROOF') && space.spaceType !== 'GARAGE') {
        return false;
      }
      return true;
    });

    // Location matching if provided
    if (initialLocation && initialLocation !== 'All Cities') {
      const q = initialLocation.toLowerCase().trim();
      const matched = result.filter(s => 
        s.addressCity.toLowerCase().includes(q) ||
        s.addressStreet.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.addressState.toLowerCase().includes(q)
      );
      if (matched.length > 0) {
        result = matched;
      }
    }

    return result.sort((a, b) => {
      if (sortBy === 'PRICE_ASC') return a.hourlyRate - b.hourlyRate;
      if (sortBy === 'PRICE_DESC') return b.hourlyRate - a.hourlyRate;
      if (sortBy === 'RATING') return b.averageRating - a.averageRating;
      return 0;
    });
  }, [rawSpaces, initialLocation, selectedSpaceType, maxPrice, onlyEV, onlyCovered, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Search Bar & View Controls */}
      <div className="space-y-4">
        <SearchBar compact initialLocation={initialLocation} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          
          {/* Quick Filters Pill Row */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-parkbnb-emerald" />
              <span>Filters</span>
            </button>

            <select
              value={selectedSpaceType}
              onChange={(e) => setSelectedSpaceType(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Space Types</option>
              <option value="DRIVEWAY">Driveway</option>
              <option value="GARAGE">Garage</option>
              <option value="COVERED_BAY">Covered Bay</option>
              <option value="COMMERCIAL_FACILITY">Commercial Plaza</option>
            </select>

            <button
              onClick={() => setOnlyEV(!onlyEV)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                onlyEV 
                  ? 'bg-emerald-500 text-white border-emerald-600' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-3 h-3 fill-current" />
              <span>EV Charging</span>
            </button>

            <button
              onClick={() => setOnlyCovered(!onlyCovered)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                onlyCovered 
                  ? 'bg-parkbnb-navy text-white border-parkbnb-navy' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Covered / Garage
            </button>
          </div>

          {/* Sort & View Mode Switcher */}
          <div className="flex items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="RATING">Highest Rated</option>
            </select>

            {/* View Mode Buttons */}
            <div className="hidden sm:flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs">
              <button
                onClick={() => setViewMode('SPLIT')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === 'SPLIT' ? 'bg-parkbnb-navy text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Split List & Map"
              >
                Split
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ${
                  viewMode === 'LIST' ? 'bg-parkbnb-navy text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('MAP')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ${
                  viewMode === 'MAP' ? 'bg-parkbnb-navy text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Map Only"
              >
                <Map className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Expanded Filter Drawer (When toggled) */}
      {isFilterDrawerOpen && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs animate-in fade-in">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Max Hourly Rate: Rs. {maxPrice}</label>
            <input 
              type="range" 
              min={100} 
              max={400} 
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-parkbnb-emerald cursor-pointer"
            />
          </div>

          <div>
            <span className="block font-bold text-slate-700 mb-1">Results</span>
            <p className="text-slate-500 font-medium">Found {filteredSpaces.length} spots matching criteria</p>
          </div>

          <div className="flex items-end justify-end">
            <button
              onClick={() => {
                setSelectedSpaceType('ALL');
                setMaxPrice(300);
                setOnlyEV(false);
                setOnlyCovered(false);
              }}
              className="text-xs font-bold text-rose-600 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
        
        {/* Listings Column */}
        {(viewMode === 'SPLIT' || viewMode === 'LIST') && (
          <div className={`${viewMode === 'SPLIT' ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Showing <strong>{filteredSpaces.length}</strong> available parking spaces</span>
              <span className="flex items-center gap-1 font-semibold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-parkbnb-emerald animate-pulse" />
                Live Availability Active
              </span>
            </div>

            {filteredSpaces.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <Car className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="font-bold text-slate-800 text-sm">No parking spaces match your filters</h3>
                <p className="text-xs text-slate-500">Try adjusting your price range or vehicle parameters.</p>
              </div>
            ) : (
              <div className={`grid gap-4 ${viewMode === 'LIST' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
                {filteredSpaces.map((space) => (
                  <SpaceCard 
                    key={space.id} 
                    space={space} 
                    onBookNow={(sp) => setBookingSpace(sp)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Map Column */}
        {(viewMode === 'SPLIT' || viewMode === 'MAP') && (
          <div className={`${viewMode === 'SPLIT' ? 'lg:col-span-5 h-[620px] sticky top-24' : 'lg:col-span-12 h-[700px]'}`}>
            <SpaceMap 
              spaces={filteredSpaces}
              selectedSpaceId={selectedSpaceId}
              onSelectSpace={(sp) => setSelectedSpaceId(sp.id)}
            />
          </div>
        )}

      </div>

      {/* Booking Checkout Modal */}
      {bookingSpace && (
        <BookingModal
          space={bookingSpace}
          isOpen={!!bookingSpace}
          onClose={() => setBookingSpace(null)}
          onBookingConfirmed={(b) => {
            if (onNewBooking) onNewBooking(b);
          }}
        />
      )}

    </div>
  );
};
