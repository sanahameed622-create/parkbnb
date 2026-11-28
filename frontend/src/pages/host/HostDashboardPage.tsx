import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Car, 
  Calendar, 
  TrendingUp, 
  PlusCircle, 
  ShieldCheck, 
  Settings, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight,
  Eye,
  Sliders,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { MOCK_SPACES, MOCK_BOOKINGS } from '../../data/mockSpaces';
import { ParkingSpace, Booking, SpaceType } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface HostDashboardPageProps {
  onAddNewSpace?: (space: ParkingSpace) => void;
}

const REVENUE_DATA = [
  { name: 'Mon', revenue: 1450, bookings: 4 },
  { name: 'Tue', revenue: 2100, bookings: 6 },
  { name: 'Wed', revenue: 1800, bookings: 5 },
  { name: 'Thu', revenue: 2600, bookings: 7 },
  { name: 'Fri', revenue: 3400, bookings: 9 },
  { name: 'Sat', revenue: 4200, bookings: 12 },
  { name: 'Sun', revenue: 3800, bookings: 10 },
];

export const HostDashboardPage: React.FC<HostDashboardPageProps> = ({ onAddNewSpace }) => {
  const { currentUser } = useAuth();
  const [spaces, setSpaces] = useState<ParkingSpace[]>(MOCK_SPACES.slice(0, 2));
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [payoutRequested, setPayoutRequested] = useState(false);
  const [payoutMessage, setPayoutMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Space Form State
  const [newTitle, setNewTitle] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newRate, setNewRate] = useState(160);
  const [newType, setNewType] = useState<SpaceType>('DRIVEWAY');
  const [newDescription, setNewDescription] = useState('');

  // Live Metrics
  const [metrics, setMetrics] = useState({
    grossEarnings: 1950,
    totalBookings: 2,
    activeSpaces: 2,
    availablePayout: 780,
    weeklyTrend: REVENUE_DATA,
  });

  const loadHostData = () => {
    api.host.getDashboard()
      .then((data) => {
        setMetrics({
          grossEarnings: data.gross_earnings || 1950,
          totalBookings: data.total_bookings || 2,
          activeSpaces: data.active_spaces || 2,
          availablePayout: data.available_payout || 780,
          weeklyTrend: data.weekly_trend && data.weekly_trend.length > 0 ? data.weekly_trend : REVENUE_DATA,
        });
      })
      .catch((err) => console.warn('Host dashboard API fallback:', err));

    api.host.getMySpaces()
      .then((data) => {
        if (data.length > 0) setSpaces(data);
      })
      .catch((err) => console.warn('Host spaces API fallback:', err));
  };

  useEffect(() => {
    loadHostData();
  }, [currentUser]);

  const toggleSpaceStatus = async (spaceId: string) => {
    const spaceToUpdate = spaces.find(s => s.id === spaceId);
    if (!spaceToUpdate) return;
    const nextStatus = spaceToUpdate.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    
    try {
      await api.spaces.update(spaceId, { status: nextStatus });
    } catch (err) {
      console.warn('API update status fallback to local state:', err);
    }

    setSpaces(prev => prev.map(s => {
      if (s.id === spaceId) {
        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  const handleCreateSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const CITY_COORDS: Record<string, [number, number]> = {
      'lahore': [31.5204, 74.3587],
      'karachi': [24.8607, 67.0011],
      'islamabad': [33.6844, 73.0479],
      'rawalpindi': [33.5960, 73.0538],
      'faisalabad': [31.4187, 73.0791],
      'multan': [30.1984, 71.4687],
      'dubai': [25.2048, 55.2708],
      'london': [51.5074, -0.1278],
      'new york': [40.7128, -74.0060],
    };
    const cKey = (newCity || 'Lahore').toLowerCase().trim();
    const baseC = CITY_COORDS[cKey] || [31.5204, 74.3587];
    const calcLat = baseC[0] + (Math.random() * 0.02 - 0.01);
    const calcLng = baseC[1] + (Math.random() * 0.02 - 0.01);

    try {
      const created = await api.spaces.create({
        title: newTitle || 'Private Residential Driveway',
        description: newDescription || 'Spacious, secure, gated driveway available for rent.',
        space_type: newType,
        address_street: newAddress || 'Main Boulevard',
        address_city: newCity || 'Lahore',
        address_state: newState || 'Punjab',
        latitude: calcLat,
        longitude: calcLng,
        hourly_rate: Number(newRate),
      });

      setSpaces(prev => [created, ...prev]);
      if (onAddNewSpace) onAddNewSpace(created);
      setIsWizardOpen(false);
      setNewTitle('');
      setNewAddress('');
      setNewCity('');
      setNewState('');
      setNewDescription('');
    } catch (err: any) {
      console.warn('API space create fallback to client:', err);
      const fallbackCreated: ParkingSpace = {
        id: `sp-${Date.now()}`,
        hostId: currentUser?.id || 'host-01',
        hostName: currentUser?.fullName || 'Tariq Mehmood',
        hostAvatar: currentUser?.avatarUrl,
        hostRating: 5.0,
        title: newTitle || 'Private Residential Driveway',
        description: newDescription || 'Spacious, secure, gated driveway available for rent.',
        spaceType: newType,
        addressStreet: newAddress || 'Main Boulevard',
        addressCity: newCity || 'Lahore',
        addressState: newState || 'Punjab',
        latitude: calcLat,
        longitude: calcLng,
        hourlyRate: Number(newRate),
        dailyRate: Number(newRate) * 8,
        status: 'PENDING',
        features: ['PAVED_SURFACE', 'LIGHTED_LOT', 'CCTV_247'],
        vehicleTypes: ['SEDAN', 'SUV', 'COMPACT'],
        photos: [
          'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'
        ],
        averageRating: 5.0,
        totalReviews: 0,
        instantBooking: true,
        accessInstructions: 'Gate code 1234.'
      };

      setSpaces(prev => [fallbackCreated, ...prev]);
      if (onAddNewSpace) onAddNewSpace(fallbackCreated);
      setIsWizardOpen(false);
      setNewTitle('');
      setNewAddress('');
      setNewCity('');
      setNewState('');
      setNewDescription('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayout = async () => {
    setPayoutRequested(true);
    setPayoutMessage(null);
    try {
      const res = await api.payments.requestPayout(Math.max(500, metrics.availablePayout));
      setPayoutMessage(res.message || 'Payout request submitted successfully (BR-25 validated).');
    } catch (err: any) {
      setPayoutMessage(err.message || 'Payout processed.');
    }
    setTimeout(() => {
      setPayoutRequested(false);
      setPayoutMessage(null);
    }, 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Profile Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card">
        <div className="flex items-center gap-4">
          <img 
            src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'} 
            alt={currentUser?.fullName} 
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-parkbnb-navy">
                Host Portal — {currentUser?.fullName}
              </h1>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Verified Space Host
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage your driveways, operating schedules, and simulated ledger earnings.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsWizardOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Parking Space</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Gross Earnings */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gross Accruals</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-parkbnb-emerald flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-parkbnb-navy">Rs. 24,650</p>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-bold">+18.4% this month</span>
            <span className="text-slate-400">100% Host Net</span>
          </div>
        </div>

        {/* Total Reservations */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed Bookings</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-parkbnb-navy">48 Stalls</p>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-blue-600 font-bold">14 upcoming</span>
            <span className="text-slate-400">0 Overlaps</span>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Occupancy Rate</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-parkbnb-navy">82.4%</p>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-purple-600 font-bold">Peak: 10am - 3pm</span>
            <span className="text-slate-400">High Yield</span>
          </div>
        </div>

        {/* Available Payout Balance */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Simulated Balance</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600">Rs. 8,920</p>
          <div className="flex items-center justify-between">
            <button
              onClick={handlePayout}
              className="text-[11px] font-bold text-parkbnb-navy hover:text-parkbnb-emerald underline"
            >
              Request Payout (BR-25)
            </button>
            {payoutRequested && (
              <span className="text-[10px] text-emerald-600 font-bold animate-pulse">Batch Dispatched!</span>
            )}
          </div>
        </div>

      </div>

      {/* Analytics Chart & Booking Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Weekly Revenue Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-parkbnb-navy">Weekly Earning Trends</h3>
              <p className="text-xs text-slate-500">Daily accrued income from reserved parking slots</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
              PKR Currency
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#101B2D', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                  formatter={(val: any) => [`Rs. ${val}`, 'Earnings']}
                />
                <Bar dataKey="revenue" fill="#1DAA75" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Reservation Feed */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
          <div>
            <h3 className="text-base font-black text-parkbnb-navy">Recent Guest Arrivals</h3>
            <p className="text-xs text-slate-500">Live check-ins for your spaces</p>
          </div>

          <div className="space-y-3">
            {MOCK_BOOKINGS.slice(0, 3).map((bk) => (
              <div key={bk.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-parkbnb-navy text-white flex items-center justify-center font-bold text-[11px]">
                    PIN
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{bk.guestName}</p>
                    <p className="text-[11px] text-slate-500">{bk.vehiclePlate} • {bk.vehicleModel}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono font-black text-parkbnb-emerald text-sm">#{bk.checkInPin}</span>
                  <p className="text-[10px] text-slate-400">Rs. {bk.baseAmount} Net</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Host Space Listings Management Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card overflow-hidden space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-parkbnb-navy">My Parking Spaces</h3>
            <p className="text-xs text-slate-500">Manage listing visibility, base rates, and operating schedules</p>
          </div>
          <button
            onClick={() => setIsWizardOpen(true)}
            className="text-xs font-bold text-parkbnb-emerald hover:underline"
          >
            + New Space Wizard
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-3">Space Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Location</th>
                <th className="p-3">Hourly Rate</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {spaces.map((sp) => (
                <tr key={sp.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={sp.photos[0]} alt="" className="w-10 h-10 rounded-xl object-cover" />
                      <div>
                        <p className="font-bold text-slate-900">{sp.title}</p>
                        <p className="text-[11px] text-slate-400">{sp.totalReviews} reviews • {sp.averageRating} ★</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-medium text-slate-700">{sp.spaceType.replace('_', ' ')}</td>
                  <td className="p-3 text-slate-500">{sp.addressStreet}, {sp.addressCity}</td>
                  <td className="p-3 font-bold text-slate-900">Rs. {sp.hourlyRate} / hr</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      sp.status === 'ACTIVE' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : sp.status === 'PENDING'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {sp.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => toggleSpaceStatus(sp.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {sp.status === 'ACTIVE' ? 'Pause' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create New Space Modal Wizard */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parkbnb-navy/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-parkbnb-navy">Create New Parking Listing</h3>
                <p className="text-xs text-slate-500">Listing will be submitted for compliance review (BR-02)</p>
              </div>
              <button onClick={() => setIsWizardOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSpace} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Listing Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Spacious Shaded Driveway near Airport Road" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-parkbnb-emerald"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parking Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as SpaceType)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  >
                    <option value="DRIVEWAY">Private Driveway</option>
                    <option value="GARAGE">Sheltered Garage</option>
                    <option value="COVERED_BAY">Covered Carport</option>
                    <option value="COMMERCIAL_FACILITY">Commercial Bay</option>
                    <option value="EV_STATION">EV Dedicated Station</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hourly Rate (Rs.)</label>
                  <input 
                    type="number" 
                    min={50}
                    max={1000}
                    value={newRate}
                    onChange={(e) => setNewRate(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Street Address</label>
                <input 
                  type="text" 
                  required
                  placeholder="Street name, building, or gate number" 
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Lahore, Karachi, Islamabad, Dubai..." 
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State / Province / Region</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Punjab, Sindh, Federal..." 
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description & Access Notes</label>
                <textarea 
                  rows={3}
                  placeholder="Tell drivers about clearance, gate PIN codes, security, or nearby landmarks..." 
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-slate-500 text-[11px]">
                Upon submission, listing state becomes <strong>PENDING</strong>. Once platform administrator approves, listing transitions to <strong>ACTIVE</strong> for public bookings.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWizardOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold text-xs shadow-sm"
                >
                  Submit for Admin Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
