import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Zap, ShieldCheck, Heart, ArrowRight } from 'lucide-react';
import { ParkingSpace } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface SpaceCardProps {
  space: ParkingSpace;
  onBookNow?: (space: ParkingSpace) => void;
  featured?: boolean;
}

export const SpaceCard: React.FC<SpaceCardProps> = ({ space, onBookNow, featured = false }) => {
  const { isFavorite, toggleFavorite } = useAuth();
  const favorited = isFavorite(space.id);

  const getSpaceTypeLabel = (type: string) => {
    switch (type) {
      case 'DRIVEWAY': return 'Private Driveway';
      case 'GARAGE': return 'Sheltered Garage';
      case 'COVERED_BAY': return 'Covered Carport';
      case 'COMMERCIAL_FACILITY': return 'Commercial Plaza';
      case 'EV_STATION': return 'EV Dedicated Bay';
      default: return 'Parking Bay';
    }
  };

  return (
    <div className={`group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col ${
      featured ? 'ring-2 ring-parkbnb-emerald/40' : ''
    }`}>
      
      {/* Photo Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img 
          src={space.photos[0]} 
          alt={space.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        
        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="px-2.5 py-1 rounded-full bg-parkbnb-navy/80 backdrop-blur-md text-white text-[10px] font-bold tracking-wider uppercase border border-white/20">
            {getSpaceTypeLabel(space.spaceType)}
          </span>
          {space.features.includes('EV_CHARGING') && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
              <Zap className="w-3 h-3 fill-current" />
              EV Ready
            </span>
          )}
        </div>

        {/* Favorite Heart Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(space.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all z-10 ${
            favorited 
              ? 'bg-rose-50 text-rose-500 shadow-md scale-110' 
              : 'bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
          aria-label="Save to favorites"
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
        </button>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-md">
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-slate-500 font-medium">Rs.</span>
            <span className="text-base font-extrabold text-parkbnb-navy">{space.hourlyRate}</span>
            <span className="text-[11px] text-slate-500">/hr</span>
          </div>
        </div>
      </div>

      {/* Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating & City Row */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <div className="flex items-center gap-1 text-slate-700 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{space.averageRating.toFixed(2)}</span>
              <span className="text-slate-400 font-normal">({space.totalReviews})</span>
            </div>
            <div className="flex items-center gap-1 text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-parkbnb-emerald" />
              <span>{space.addressCity}</span>
            </div>
          </div>

          {/* Title */}
          <Link to={`/spaces/${space.id}`} className="block">
            <h3 className="font-bold text-base text-parkbnb-navy group-hover:text-parkbnb-emerald transition-colors line-clamp-1 mb-1.5">
              {space.title}
            </h3>
          </Link>

          {/* Description Snippet */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
            {space.description}
          </p>

          {/* Feature Badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {space.features.slice(0, 3).map((feat, idx) => (
              <span 
                key={idx} 
                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200"
              >
                {feat.replace(/_/g, ' ')}
              </span>
            ))}
            {space.features.length > 3 && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-50 text-slate-400">
                +{space.features.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {space.hostAvatar && (
              <img 
                src={space.hostAvatar} 
                alt={space.hostName} 
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200"
              />
            )}
            <span className="text-xs text-slate-600 font-medium truncate max-w-[110px]">
              {space.hostName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/spaces/${space.id}`}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Details
            </Link>

            {onBookNow && (
              <button
                onClick={() => onBookNow(space)}
                className="px-3.5 py-1.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1"
              >
                <span>Reserve</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
