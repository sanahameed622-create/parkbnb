export type UserRole = 'GUEST' | 'HOST' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  createdAt: string;
}

export type SpaceType = 
  | 'DRIVEWAY' 
  | 'GARAGE' 
  | 'COVERED_BAY' 
  | 'UNCOVERED_LOT' 
  | 'COMMERCIAL_FACILITY' 
  | 'EV_STATION';

export type SpaceStatus = 
  | 'DRAFT' 
  | 'PENDING' 
  | 'APPROVED' 
  | 'ACTIVE' 
  | 'REJECTED' 
  | 'SUSPENDED' 
  | 'ARCHIVED';

export interface SpaceFeature {
  id: number;
  code: string;
  label: string;
  iconName: string;
}

export interface ParkingSpace {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  hostRating: number;
  title: string;
  description: string;
  spaceType: SpaceType;
  addressStreet: string;
  addressCity: string;
  addressState: string;
  latitude: number;
  longitude: number;
  hourlyRate: number;
  dailyRate?: number;
  clearanceHeightMeters?: number;
  status: SpaceStatus;
  features: string[];
  vehicleTypes: string[];
  photos: string[];
  averageRating: number;
  totalReviews: number;
  instantBooking: boolean;
  accessInstructions?: string;
}

export type BookingStatus = 
  | 'PENDING_PAYMENT' 
  | 'CONFIRMED' 
  | 'ACTIVE' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'EXPIRED' 
  | 'DISPUTED';

export interface Booking {
  id: string;
  bookingReference: string;
  spaceId: string;
  spaceTitle: string;
  spaceAddress: string;
  spacePhoto: string;
  guestId: string;
  guestName: string;
  startAt: string;
  endAt: string;
  billableHours: number;
  hourlyRate: number;
  baseAmount: number;
  platformFee: number;
  totalAmount: number;
  status: BookingStatus;
  checkInPin: string;
  gateCode?: string;
  vehiclePlate: string;
  vehicleModel: string;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  spaceId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
  hostReply?: string;
}

export interface FinancialLedgerEntry {
  id: number;
  transactionRef: string;
  bookingRef: string;
  accountType: 'GUEST_ESCROW' | 'PLATFORM_REVENUE' | 'HOST_PAYABLE' | 'REFUND_CLEARING';
  entryType: 'DEBIT' | 'CREDIT';
  amount: number;
  description: string;
  createdAt: string;
}
