import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Car, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  ArrowUpRight,
  Search,
  Filter
} from 'lucide-react';
import { MOCK_SPACES, MOCK_LEDGER } from '../../data/mockSpaces';
import { ParkingSpace, FinancialLedgerEntry } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface PendingListing {
  id: string;
  hostName: string;
  title: string;
  address: string;
  rate: number;
  submittedAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'MODERATION' | 'LEDGER' | 'DISPUTES' | 'USERS'>('MODERATION');
  
  const [pendingListings, setPendingListings] = useState<PendingListing[]>([
    {
      id: 'pl-101',
      hostName: 'Khurram Shahzad',
      title: 'Covered Carport near One Way Traffic Police Booth',
      address: 'Mall Road, Sector 3, Bahawalpur',
      rate: 180,
      submittedAt: '12 mins ago',
    },
    {
      id: 'pl-102',
      hostName: 'Dr. Nabeel Qureshi',
      title: 'Hospital Boundary Secure Spot with High Gate',
      address: 'Opposite DHQ Clinic, Bahawalpur',
      rate: 200,
      submittedAt: '45 mins ago',
    },
  ]);

  const [ledgerEntries, setLedgerEntries] = useState<FinancialLedgerEntry[]>(MOCK_LEDGER);
  const [adminStats, setAdminStats] = useState({
    totalUsers: 3,
    totalSpaces: 2,
    activeSpaces: 2,
    pendingSpaces: 0,
    gmv: 1250,
    commissionRetained: 125,
    openDisputes: 0,
    systemStatus: 'HEALTHY',
    ledgerIntegrity: 'BALANCED (BR-16)',
  });

  const loadAdminData = () => {
    api.admin.getDashboard()
      .then((data) => {
        setAdminStats({
          totalUsers: data.total_users || 3,
          totalSpaces: data.total_spaces || 2,
          activeSpaces: data.active_spaces || 2,
          pendingSpaces: data.pending_spaces || 0,
          gmv: data.gross_merchandise_volume || 1250,
          commissionRetained: data.platform_commission_retained || 125,
          openDisputes: data.open_disputes || 0,
          systemStatus: data.system_status || 'HEALTHY',
          ledgerIntegrity: data.ledger_integrity || 'BALANCED (BR-16)',
        });
      })
      .catch((err) => console.warn('Admin stats API fallback:', err));

    api.admin.getPendingListings()
      .then((data) => {
        if (data.length > 0) {
          const mapped = data.map((s) => ({
            id: s.id,
            hostName: s.hostName || 'Verified Host',
            title: s.title,
            address: `${s.addressStreet}, ${s.addressCity}`,
            rate: s.hourlyRate,
            submittedAt: 'Just now',
          }));
          setPendingListings(mapped);
        }
      })
      .catch((err) => console.warn('Admin pending listings fallback:', err));

    api.payments.getLedger()
      .then((data) => {
        if (data.length > 0) setLedgerEntries(data);
      })
      .catch((err) => console.warn('Admin ledger fallback:', err));
  };

  const { currentUser, currentRole } = useAuth();

  useEffect(() => {
    loadAdminData();
  }, [currentUser, currentRole]);

  const [disputes, setDisputes] = useState([
    {
      id: 'dsp-01',
      bookingRef: 'PKB-94812',
      guestName: 'Arham Khan',
      hostName: 'Tariq Mehmood',
      reason: 'Host driveway was blocked by personal vehicle on arrival.',
      amount: 450,
      status: 'OPEN',
    },
  ]);

  const handleApprove = async (id: string) => {
    try {
      await api.admin.approveListing(id);
    } catch (err) {
      console.warn('API approve error:', err);
    }
    setPendingListings(prev => prev.filter(l => l.id !== id));
    loadAdminData();
  };

  const handleReject = async (id: string) => {
    try {
      await api.admin.rejectListing(id);
    } catch (err) {
      console.warn('API reject error:', err);
    }
    setPendingListings(prev => prev.filter(l => l.id !== id));
    loadAdminData();
  };

  const handleResolveDispute = (id: string, resolution: 'REFUND' | 'DISMISS') => {
    setDisputes(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, status: resolution === 'REFUND' ? 'RESOLVED_REFUNDED' : 'RESOLVED_DISMISSED' };
      }
      return d;
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Admin Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">Platform Governance Console</h1>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-400/30 px-2 py-0.5 rounded-full font-bold">
                SUPER ADMIN
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Compliance enforcement • Simulated double-entry ledger • Dispute resolution
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono text-emerald-400 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
            System: {adminStats.systemStatus} • {adminStats.ledgerIntegrity}
          </span>
        </div>
      </div>

      {/* Global Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Gross Simulated GMV</span>
          <p className="text-2xl font-black text-parkbnb-navy">Rs. {adminStats.gmv.toLocaleString()}</p>
          <p className="text-xs text-emerald-600 font-bold">Live Double-Entry Ledger</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Platform 10% Retained</span>
          <p className="text-2xl font-black text-parkbnb-emerald">Rs. {adminStats.commissionRetained.toLocaleString()}</p>
          <p className="text-xs text-slate-400 font-medium">Automatic commission rule BR-10</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Inventory</span>
          <p className="text-2xl font-black text-parkbnb-navy">{adminStats.activeSpaces} Spaces</p>
          <p className="text-xs text-blue-600 font-bold">{pendingListings.length} awaiting review</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Platform Users</span>
          <p className="text-2xl font-black text-parkbnb-navy">{adminStats.totalUsers} Accounts</p>
          <p className="text-xs text-purple-600 font-bold">Role-Based Access Control</p>
        </div>

      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('MODERATION')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'MODERATION' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Listing Approvals ({pendingListings.length})
        </button>
        <button
          onClick={() => setActiveTab('LEDGER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'LEDGER' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Financial Ledger Inspector
        </button>
        <button
          onClick={() => setActiveTab('DISPUTES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'DISPUTES' 
              ? 'bg-parkbnb-navy text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Dispute Tickets ({disputes.length})
        </button>
      </div>

      {/* Moderation Queue */}
      {activeTab === 'MODERATION' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-parkbnb-navy">Pending Host Listing Applications</h3>
              <p className="text-xs text-slate-500">Inspect address, photos, and base pricing before publishing to public search (BR-02)</p>
            </div>
          </div>

          {pendingListings.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              All submitted host listings have been reviewed and approved!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingListings.map((listing) => (
                <div key={listing.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{listing.title}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                        PENDING APPROVAL
                      </span>
                    </div>
                    <p className="text-slate-500">{listing.address} • Submitted by <strong>{listing.hostName}</strong> ({listing.submittedAt})</p>
                    <p className="font-bold text-parkbnb-emerald text-xs">Proposed Rate: Rs. {listing.rate} / hour</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReject(listing.id)}
                      className="px-3.5 py-1.5 rounded-xl border border-rose-200 bg-white text-rose-600 font-bold hover:bg-rose-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(listing.id)}
                      className="px-4 py-1.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white font-bold shadow-xs"
                    >
                      Approve Listing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Double-Entry Ledger Inspector */}
      {activeTab === 'LEDGER' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <div>
            <h3 className="text-base font-black text-parkbnb-navy">Immutable Double-Entry Financial Ledger</h3>
            <p className="text-xs text-slate-500">Real-time audit log of balanced simulated transactions across platform accounts</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-3">TX Ref</th>
                  <th className="p-3">Booking Ref</th>
                  <th className="p-3">Account Type</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-slate-800">{entry.transactionRef}</td>
                    <td className="p-3 text-slate-600">{entry.bookingRef}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-bold">
                        {entry.accountType}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        entry.entryType === 'CREDIT' ? 'text-emerald-700 bg-emerald-50' : 'text-blue-700 bg-blue-50'
                      }`}>
                        {entry.entryType}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-slate-900">Rs. {entry.amount}</td>
                    <td className="p-3 text-slate-500 max-w-sm truncate">{entry.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dispute Center */}
      {activeTab === 'DISPUTES' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 space-y-4">
          <div>
            <h3 className="text-base font-black text-parkbnb-navy">Dispute Adjudication Center</h3>
            <p className="text-xs text-slate-500">Review claims raised by guests or hosts regarding space access</p>
          </div>

          <div className="space-y-4">
            {disputes.map((dsp) => (
              <div key={dsp.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">Dispute: {dsp.bookingRef}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    dsp.status === 'OPEN' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {dsp.status}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-slate-700">
                  <p><strong>Claim:</strong> "{dsp.reason}"</p>
                  <p className="mt-1 text-slate-500 text-[11px]">Guest: {dsp.guestName} • Host: {dsp.hostName} • Dispute Amount: Rs. {dsp.amount}</p>
                </div>

                {dsp.status === 'OPEN' && (
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => handleResolveDispute(dsp.id, 'DISMISS')}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold hover:bg-slate-100"
                    >
                      Dismiss Claim
                    </button>
                    <button
                      onClick={() => handleResolveDispute(dsp.id, 'REFUND')}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
                    >
                      Issue Full Simulated Refund (Rs. {dsp.amount})
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
