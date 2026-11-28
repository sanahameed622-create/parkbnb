import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Car, 
  Calendar, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  QrCode, 
  FileText, 
  XCircle, 
  Star, 
  CheckCircle2,
  AlertCircle,
  Heart
} from 'lucide-react';
import { Booking, ParkingSpace } from '../../types';
import { MOCK_BOOKINGS, MOCK_SPACES } from '../../data/mockSpaces';
import { useAuth } from '../../context/AuthContext';
import { SpaceCard } from '../../components/marketplace/SpaceCard';

interface GuestDashboardPageProps {
  bookings: Booking[];
  onCancelBooking?: (bookingId: string) => void;
}

export const GuestDashboardPage: React.FC<GuestDashboardPageProps> = ({ 
  bookings = MOCK_BOOKINGS, 
  onCancelBooking 
}) => {
  const { currentUser, favorites } = useAuth();
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'HISTORY' | 'FAVORITES'>('ACTIVE');
  const [reviewModalBooking, setReviewModalBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const activeBookings = bookings.filter((b) => b.status === 'ACTIVE' || b.status === 'CONFIRMED');
  const pastBookings = bookings.filter((b) => b.status === 'COMPLETED' || b.status === 'CANCELLED');
  const favoriteSpaces = MOCK_SPACES.filter((s) => favorites.includes(s.id));

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSuccess(true);
    setTimeout(() => {
      setReviewSuccess(false);
      setReviewModalBooking(null);
      setReviewComment('');
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card">
        <div className="flex items-center gap-4">
          <img 
            src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'} 
            alt={currentUser?.fullName} 
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-parkbnb-navy">
                Welcome back, {currentUser?.fullName}!
              </h1>
              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                Verified Driver
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage your active parking passes, gate codes, and simulated receipts.
            </p>
          </div>
        </div>

        <Link
          to="/search"
          className="px-5 py-2.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-colors text-center"
        >
          Book New Space
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('ACTIVE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'ACTIVE' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Active Passes ({activeBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'HISTORY' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Booking History ({pastBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('FAVORITES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'FAVORITES' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Saved Spaces ({favoriteSpaces.length})
        </button>
      </div>

      {/* Tab: Active Passes */}
      {activeTab === 'ACTIVE' && (
        <div className="space-y-6">
          {activeBookings.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <Car className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-sm">No active parking sessions</h3>
              <p className="text-xs text-slate-500">Need parking today? Reserve an open driveway in seconds.</p>
              <Link to="/search" className="inline-block px-4 py-2 rounded-xl bg-parkbnb-emerald text-white text-xs font-bold mt-2">
                Find Parking Now
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeBookings.map((booking) => (
                <div 
                  key={booking.id}
                  className="bg-white rounded-3xl border-2 border-emerald-500/30 shadow-card overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    
                    {/* Top Status */}
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-parkbnb-emerald text-xs font-black border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-parkbnb-emerald animate-ping" />
                        {booking.status === 'ACTIVE' ? 'PARKING SESSION IN PROGRESS' : 'RESERVATION CONFIRMED'}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {booking.bookingReference}
                      </span>
                    </div>

                    {/* Space Information */}
                    <div className="flex items-center gap-3">
                      <img 
                        src={booking.spacePhoto} 
                        alt={booking.spaceTitle} 
                        className="w-16 h-16 rounded-2xl object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-parkbnb-navy truncate">{booking.spaceTitle}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-parkbnb-emerald shrink-0" />
                          <span className="truncate">{booking.spaceAddress}</span>
                        </p>
                      </div>
                    </div>

                    {/* Digital Permit Pass Badge */}
                    <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Gate Access PIN</p>
                          <p className="text-3xl font-black font-mono tracking-widest text-emerald-400">
                            {booking.checkInPin}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-white rounded-xl p-1.5 flex items-center justify-center text-slate-900 text-center font-mono text-[9px] font-bold">
                          QR CODE
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-300 pt-2 border-t border-slate-800 flex justify-between">
                        <span>Vehicle: <strong>{booking.vehiclePlate}</strong></span>
                        <span>{booking.vehicleModel}</span>
                      </div>
                    </div>

                    {/* Times */}
                    <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <div>
                        <span className="text-slate-400 block text-[10px] font-bold">START TIME</span>
                        <span className="font-semibold text-slate-800">{new Date(booking.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] font-bold">END TIME</span>
                        <span className="font-semibold text-slate-800">{new Date(booking.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <span className="font-bold text-slate-700">Total: Rs. {booking.totalAmount} (Simulated)</span>
                    
                    {onCancelBooking && (
                      <button
                        onClick={() => onCancelBooking(booking.id)}
                        className="text-rose-600 hover:text-rose-700 font-bold hover:underline"
                      >
                        Cancel Booking (BR-12)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Booking History */}
      {activeTab === 'HISTORY' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Parking Space</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pastBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{bk.bookingReference}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{bk.spaceTitle}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">{bk.spaceAddress}</p>
                    </td>
                    <td className="p-4 text-slate-600">
                      {new Date(bk.startAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-slate-600">{bk.billableHours} hrs</td>
                    <td className="p-4 font-bold text-slate-800">Rs. {bk.totalAmount}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        bk.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {bk.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {bk.status === 'COMPLETED' && (
                        <button
                          onClick={() => setReviewModalBooking(bk)}
                          className="px-3 py-1 rounded-lg bg-emerald-50 text-parkbnb-emerald hover:bg-emerald-100 font-bold text-[11px] transition-colors"
                        >
                          Write Review
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Favorites */}
      {activeTab === 'FAVORITES' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteSpaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parkbnb-navy/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-black text-lg text-parkbnb-navy">Review Your Parking Experience</h3>
            <p className="text-xs text-slate-500">
              For booking: <strong>{reviewModalBooking.spaceTitle}</strong>
            </p>

            {reviewSuccess ? (
              <div className="p-6 text-center text-emerald-600 font-bold text-sm">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2" />
                Thank you! Review published.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1"
                      >
                        <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Feedback</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                    placeholder="How was the space access, gate code, and cleanliness?"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-parkbnb-emerald"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewModalBooking(null)}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white text-xs font-bold"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
