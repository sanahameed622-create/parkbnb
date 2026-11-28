import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  ShieldCheck, 
  Zap, 
  Car, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowLeft, 
  Share2, 
  Heart,
  Info,
  UserCheck
} from 'lucide-react';
import { MOCK_SPACES, MOCK_REVIEWS } from '../../data/mockSpaces';
import { ParkingSpace, Booking } from '../../types';
import { BookingModal } from '../../components/booking/BookingModal';
import { SpaceMap } from '../../components/marketplace/SpaceMap';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface ListingDetailPageProps {
  onNewBooking?: (booking: Booking) => void;
}

export const ListingDetailPage: React.FC<ListingDetailPageProps> = ({ onNewBooking }) => {
  const { id } = useParams<{ id: string }>();
  const { isFavorite, toggleFavorite } = useAuth();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const fallbackSpace = MOCK_SPACES.find((s) => s.id === id) || MOCK_SPACES[0];
  const [space, setSpace] = useState<ParkingSpace>(fallbackSpace);

  useEffect(() => {
    if (id) {
      api.spaces.getById(id)
        .then((data) => setSpace(data))
        .catch((err) => {
          console.warn('API getById failed, using fallback:', err);
          const fb = MOCK_SPACES.find((s) => s.id === id);
          if (fb) setSpace(fb);
        });
    }
  }, [id]);

  const reviews = MOCK_REVIEWS.filter((r) => r.spaceId === space.id);
  const favorited = isFavorite(space.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back Link & Header Title */}
      <div className="space-y-3">
        <Link 
          to="/search" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-parkbnb-emerald transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search Results</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-parkbnb-navy tracking-tight">
              {space.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
              <span className="flex items-center gap-1 text-slate-800 font-bold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {space.averageRating.toFixed(2)}
                <span className="text-slate-400 font-normal">({space.totalReviews} verified reviews)</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-parkbnb-emerald" />
                {space.addressStreet}, {space.addressCity}, {space.addressState}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleFavorite(space.id)}
              className={`p-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-colors ${
                favorited ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
              <span>{favorited ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Photo Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-3xl overflow-hidden shadow-card max-h-[480px]">
        <div className="md:col-span-2 relative aspect-[16/10] md:aspect-auto overflow-hidden bg-slate-100">
          <img 
            src={space.photos[selectedPhotoIndex] || space.photos[0]} 
            alt={space.title} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="hidden md:flex flex-col gap-3">
          {space.photos.map((photo, idx) => (
            <div 
              key={idx}
              onClick={() => setSelectedPhotoIndex(idx)}
              className={`flex-1 relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                selectedPhotoIndex === idx ? 'border-parkbnb-emerald ring-2 ring-emerald-500/20' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={photo} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column (Details, Amenities, Host, Map) */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Host Card Banner */}
          <div className="flex items-center justify-between p-5 rounded-3xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <img 
                src={space.hostAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'} 
                alt={space.hostName} 
                className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-200"
              />
              <div>
                <p className="text-sm font-bold text-parkbnb-navy flex items-center gap-1.5">
                  Hosted by {space.hostName}
                  <UserCheck className="w-4 h-4 text-parkbnb-emerald" />
                </p>
                <p className="text-xs text-slate-500">Verified Space Owner • {space.hostRating} ★ Host Rating</p>
              </div>
            </div>

            <div className="hidden sm:block text-right">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Identity Confirmed
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-lg font-black text-parkbnb-navy">About This Space</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {space.description}
            </p>
          </div>

          {/* Amenities & Space Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-parkbnb-navy">Parking Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {space.features.map((feat, idx) => (
                <div 
                  key={idx}
                  className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-2.5 text-xs font-bold text-slate-800"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-parkbnb-emerald flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span>{feat.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location & Map */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-parkbnb-navy">Exact Space Location</h3>
            <p className="text-xs text-slate-500">
              Precise navigation coordinates and turn-by-turn guidance will be displayed on your digital parking pass upon booking.
            </p>
            <div className="h-72 rounded-3xl overflow-hidden border border-slate-200">
              <SpaceMap spaces={[space]} zoom={15} center={[space.latitude, space.longitude]} />
            </div>
          </div>

          {/* Verified Reviews */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-parkbnb-navy flex items-center gap-2">
                <span>Verified Guest Reviews</span>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                  {space.totalReviews}
                </span>
              </h3>
            </div>

            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={rev.reviewerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} 
                        alt={rev.reviewerName} 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-800">{rev.reviewerName}</p>
                        <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  {rev.hostReply && (
                    <div className="ml-4 p-2.5 rounded-xl bg-slate-50 border-l-2 border-parkbnb-emerald text-[11px] text-slate-600">
                      <span className="font-bold text-slate-800">Response from {space.hostName}: </span>
                      {rev.hostReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sticky Booking Widget */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-white rounded-3xl p-6 border border-slate-200 shadow-xl space-y-6">
            
            {/* Price Header */}
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-2xl font-black text-parkbnb-navy">Rs. {space.hourlyRate}</span>
                <span className="text-xs text-slate-500 font-medium"> / hour</span>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{space.averageRating.toFixed(2)}</span>
              </div>
            </div>

            {/* Quick Benefits */}
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-parkbnb-emerald shrink-0" />
                <span>Zero overlap guaranteed reservation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-parkbnb-emerald shrink-0" />
                <span>Automated keyless entry PIN</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-parkbnb-emerald shrink-0" />
                <span>Free cancellation up to 24h prior</span>
              </div>
            </div>

            {/* Book Now Trigger Button */}
            <button
              onClick={() => setIsBookingOpen(true)}
              className="w-full py-4 rounded-2xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <span>Reserve This Space</span>
            </button>

            <p className="text-[11px] text-center text-slate-400">
              Simulated checkout • No credit card charge
            </p>
          </div>
        </div>

      </div>

      {/* Booking Checkout Modal */}
      <BookingModal
        space={space}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onBookingConfirmed={(b) => {
          if (onNewBooking) onNewBooking(b);
        }}
      />

    </div>
  );
};
