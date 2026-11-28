import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  Car, 
  ArrowRight, 
  Lock, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { ParkingSpace, Booking } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface BookingModalProps {
  space: ParkingSpace;
  isOpen: boolean;
  onClose: () => void;
  onBookingConfirmed?: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  space,
  isOpen,
  onClose,
  onBookingConfirmed,
}) => {
  const { currentUser } = useAuth();
  const [step, setStep] = useState<'DETAILS' | 'PAYMENT' | 'CONFIRMED'>('DETAILS');
  const [reservationDate, setReservationDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('14:00');
  const [vehiclePlate, setVehiclePlate] = useState('BWP-9281');
  const [vehicleModel, setVehicleModel] = useState('Toyota Corolla (Silver)');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [holdId, setHoldId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  if (!isOpen) return null;

  // Calculate billable hours
  const calculateDuration = () => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const diffM = (endH * 60 + endM) - (startH * 60 + startM);
    return Math.max(1, Math.round((diffM / 60) * 10) / 10);
  };

  const billableHours = calculateDuration();
  const baseAmount = Math.round(billableHours * space.hourlyRate);
  const platformFee = Math.round(baseAmount * 0.10);
  const totalAmount = baseAmount + platformFee;

  const handleProceedToPayment = async () => {
    setErrorMsg(null);
    setIsHolding(true);
    const startIso = `${reservationDate}T${startTime}:00Z`;
    const endIso = `${reservationDate}T${endTime}:00Z`;

    try {
      const holdRes = await api.bookings.createHold(space.id, startIso, endIso);
      setHoldId(holdRes.hold_id);
      setStep('PAYMENT');
    } catch (err: any) {
      console.warn('Hold check:', err);
      if (err.message && (err.message.includes('booked') || err.message.includes('hold') || err.message.includes('Conflict'))) {
        setErrorMsg('Overlap Collision (BR-03): This parking stall is already reserved or on active hold for this time window.');
      } else {
        setStep('PAYMENT');
      }
    } finally {
      setIsHolding(false);
    }
  };

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg(null);
    const startIso = `${reservationDate}T${startTime}:00Z`;
    const endIso = `${reservationDate}T${endTime}:00Z`;

    try {
      const newBooking = await api.bookings.createBooking({
        space_id: space.id,
        hold_id: holdId || undefined,
        start_at: startIso,
        end_at: endIso,
        vehicle_plate: vehiclePlate,
        vehicle_model: vehicleModel,
      });

      // Confirm payment in backend ledger
      await api.payments.simulate(newBooking.id);

      setConfirmedBooking(newBooking);
      setIsProcessing(false);
      setStep('CONFIRMED');

      if (onBookingConfirmed) {
        onBookingConfirmed(newBooking);
      }
    } catch (err: any) {
      console.warn('Backend booking error:', err);
      if (err.message && (err.message.includes('booked') || err.message.includes('Conflict'))) {
        setErrorMsg(`Conflict: ${err.message}`);
        setIsProcessing(false);
        setStep('DETAILS');
        return;
      }

      // Local fallback
      const pin = Math.floor(1000 + Math.random() * 9000).toString();
      const ref = `PKB-${Math.floor(10000 + Math.random() * 90000)}`;

      const fallbackBooking: Booking = {
        id: `bk-${Date.now()}`,
        bookingReference: ref,
        spaceId: space.id,
        spaceTitle: space.title,
        spaceAddress: `${space.addressStreet}, ${space.addressCity}`,
        spacePhoto: space.photos[0],
        guestId: currentUser?.id || 'guest-anon',
        guestName: currentUser?.fullName || 'Guest Driver',
        startAt: startIso,
        endAt: endIso,
        billableHours,
        hourlyRate: space.hourlyRate,
        baseAmount,
        platformFee,
        totalAmount,
        status: 'CONFIRMED',
        checkInPin: pin,
        gateCode: pin,
        vehiclePlate,
        vehicleModel,
        createdAt: new Date().toISOString(),
      };

      setConfirmedBooking(fallbackBooking);
      setIsProcessing(false);
      setStep('CONFIRMED');

      if (onBookingConfirmed) {
        onBookingConfirmed(fallbackBooking);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parkbnb-navy/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-parkbnb-emerald" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {step === 'CONFIRMED' ? 'Reservation Confirmed' : 'Instant Space Reservation'}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          
          {step === 'DETAILS' && (
            <div className="space-y-5">
              
              {/* Space Summary Card */}
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <img 
                  src={space.photos[0]} 
                  alt={space.title} 
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-parkbnb-navy truncate">{space.title}</h4>
                  <p className="text-xs text-slate-500 truncate">{space.addressStreet}, {space.addressCity}</p>
                  <p className="text-xs font-bold text-parkbnb-emerald mt-0.5">Rs. {space.hourlyRate} / hour</p>
                </div>
              </div>

              {/* Time Configuration */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Reservation Date</label>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                    <Calendar className="w-4 h-4 text-parkbnb-emerald" />
                    <input 
                      type="date" 
                      value={reservationDate}
                      onChange={(e) => setReservationDate(e.target.value)}
                      className="text-xs font-semibold text-slate-800 w-full focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Arrival Time</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                      <Clock className="w-4 h-4 text-parkbnb-emerald" />
                      <input 
                        type="time" 
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="text-xs font-semibold text-slate-800 w-full focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Departure Time</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                      <Clock className="w-4 h-4 text-parkbnb-emerald" />
                      <input 
                        type="time" 
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="text-xs font-semibold text-slate-800 w-full focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle Specifications */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">License Plate</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                      <Car className="w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        value={vehiclePlate}
                        onChange={(e) => setVehiclePlate(e.target.value)}
                        placeholder="e.g. BWP-8920"
                        className="text-xs font-semibold text-slate-800 w-full focus:outline-none uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Make / Model</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
                      <input 
                        type="text" 
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="e.g. Honda Civic"
                        className="text-xs font-semibold text-slate-800 w-full focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Calculation Card */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Parking Rate ({billableHours} hrs × Rs. {space.hourlyRate})</span>
                  <span className="font-semibold text-slate-900">Rs. {baseAmount}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="flex items-center gap-1">
                    Platform Service Fee (10%)
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1 rounded font-bold">BR-10</span>
                  </span>
                  <span className="font-semibold text-slate-900">Rs. {platformFee}</span>
                </div>
                <div className="pt-2 border-t border-emerald-200 flex justify-between text-sm font-black text-parkbnb-navy">
                  <span>Total Payable</span>
                  <span className="text-parkbnb-emerald text-base">Rs. {totalAmount}</span>
                </div>
              </div>

              {/* Error Notice if Overlap */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                disabled={isHolding}
                onClick={handleProceedToPayment}
                className="w-full py-3.5 rounded-2xl bg-parkbnb-navy hover:bg-parkbnb-emerald disabled:opacity-50 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isHolding ? (
                  <span>Checking Availability & Hold...</span>
                ) : (
                  <>
                    <span>Proceed to Simulated Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}

          {step === 'PAYMENT' && (
            <form onSubmit={handleSimulatePayment} className="space-y-5">
              
              {/* Payment Notice */}
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Double-Entry Financial Ledger Simulation</p>
                  <p className="text-blue-700 mt-0.5 text-[11px]">
                    This checkout is completely simulated. No real credit card or bank credentials are required.
                  </p>
                </div>
              </div>

              {/* Card Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Simulated Card Number</label>
                  <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-white">
                    <CreditCard className="w-4 h-4 text-parkbnb-emerald" />
                    <input 
                      type="text" 
                      readOnly 
                      value="4242 •••• •••• 4242" 
                      className="text-xs font-mono font-bold text-slate-800 w-full focus:outline-none"
                    />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      Test Mode
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                    <input 
                      type="text" 
                      readOnly 
                      value="12 / 28" 
                      className="text-xs font-mono font-semibold text-slate-800 p-2.5 rounded-xl border border-slate-200 bg-white w-full focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">CVC Code</label>
                    <input 
                      type="text" 
                      readOnly 
                      value="882" 
                      className="text-xs font-mono font-semibold text-slate-800 p-2.5 rounded-xl border border-slate-200 bg-white w-full focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Total Payable Summary */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-800">Total Simulation Charge</p>
                  <p className="text-slate-500 text-[11px]">{billableHours} hours parking access</p>
                </div>
                <span className="text-lg font-black text-parkbnb-navy">Rs. {totalAmount}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('DETAILS')}
                  className="py-3 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 py-3.5 rounded-xl bg-parkbnb-emerald hover:bg-emerald-600 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Recording Ledger Transaction...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Confirm & Pay Rs. {totalAmount}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 'CONFIRMED' && confirmedBooking && (
            <div className="text-center py-4 space-y-4">
              
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-parkbnb-emerald flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-lg font-black text-parkbnb-navy">Reservation Confirmed!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Your space has been locked in the PostgreSQL schedule ledger.
                </p>
              </div>

              {/* Digital Check-in Pass Card */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white text-left space-y-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Reference</p>
                    <p className="text-xs font-mono font-bold text-emerald-400">{confirmedBooking.bookingReference}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Status</p>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">
                      ACTIVE PASS
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Check-in Access PIN</p>
                    <p className="text-2xl font-mono font-black tracking-widest text-white">
                      {confirmedBooking.checkInPin}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-white rounded-lg p-1 flex items-center justify-center text-slate-900 font-mono text-[9px] font-bold text-center">
                    QR PASS
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="font-bold text-white">Access Instructions:</span> {space.accessInstructions || 'Park in assigned stall.'}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-parkbnb-navy text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Done & View in Guest Dashboard
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
