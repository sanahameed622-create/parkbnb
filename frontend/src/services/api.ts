import { ParkingSpace, Booking, FinancialLedgerEntry, User, UserRole, SpaceType } from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || '/api/v1';

// Token helpers
export const getToken = (): string | null => {
  return localStorage.getItem('parkbnb_token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('parkbnb_token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('parkbnb_token');
  localStorage.removeItem('parkbnb_user');
};

// Generic HTTP helper
async function request<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = `Request failed with status ${response.status}`;
    try {
      const errorJson = await response.json();
      if (errorJson.detail) {
        errorDetail = typeof errorJson.detail === 'string' ? errorJson.detail : JSON.stringify(errorJson.detail);
      }
    } catch {
      // Keep default error text
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

// Data Mappers: snake_case backend -> camelCase frontend
export function mapSpace(backendSpace: any): ParkingSpace {
  return {
    id: backendSpace.id,
    hostId: backendSpace.host_id || 'host-101',
    hostName: backendSpace.host_name || 'Verified Host',
    hostAvatar: backendSpace.host_avatar || undefined,
    hostRating: backendSpace.host_rating || 4.9,
    title: backendSpace.title,
    description: backendSpace.description,
    spaceType: (backendSpace.space_type || 'DRIVEWAY') as SpaceType,
    addressStreet: backendSpace.address_street,
    addressCity: backendSpace.address_city,
    addressState: backendSpace.address_state,
    latitude: backendSpace.latitude,
    longitude: backendSpace.longitude,
    hourlyRate: backendSpace.hourly_rate,
    dailyRate: backendSpace.daily_rate || undefined,
    clearanceHeightMeters: backendSpace.clearance_height_meters || undefined,
    status: backendSpace.status,
    features: backendSpace.features || [],
    vehicleTypes: ['SEDAN', 'SUV', 'HATCHBACK'],
    photos: backendSpace.photos && backendSpace.photos.length > 0 
      ? backendSpace.photos 
      : ['https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'],
    averageRating: backendSpace.average_rating || 4.9,
    totalReviews: backendSpace.total_reviews || 0,
    instantBooking: true,
    accessInstructions: backendSpace.access_instructions || undefined,
  };
}

export function mapBooking(backendBooking: any): Booking {
  return {
    id: backendBooking.id,
    bookingReference: backendBooking.booking_reference,
    spaceId: backendBooking.space_id,
    spaceTitle: backendBooking.space_title || 'Reserved Bay',
    spaceAddress: backendBooking.space_address || '',
    spacePhoto: backendBooking.space_photo || 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=400',
    guestId: backendBooking.guest_id,
    guestName: backendBooking.guest_name || 'Driver',
    startAt: backendBooking.start_at,
    endAt: backendBooking.end_at,
    billableHours: backendBooking.billable_hours,
    hourlyRate: backendBooking.hourly_rate,
    baseAmount: backendBooking.base_amount,
    platformFee: backendBooking.platform_fee,
    totalAmount: backendBooking.total_amount,
    status: backendBooking.status,
    checkInPin: backendBooking.check_in_pin,
    gateCode: backendBooking.gate_code || backendBooking.check_in_pin,
    vehiclePlate: backendBooking.vehicle_plate,
    vehicleModel: backendBooking.vehicle_model,
    createdAt: backendBooking.created_at,
  };
}

export function mapLedger(backendLedger: any): FinancialLedgerEntry {
  return {
    id: backendLedger.id,
    transactionRef: backendLedger.transaction_ref,
    bookingRef: backendLedger.booking_reference || `PKB-${backendLedger.id + 1000}`,
    accountType: backendLedger.account_type,
    entryType: backendLedger.entry_type,
    amount: backendLedger.amount,
    description: backendLedger.description,
    createdAt: backendLedger.created_at,
  };
}

// API Service
export const api = {
  // Authentication
  auth: {
    login: async (email: string, password = 'password123') => {
      const res = await request<any>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.access_token);
      const user: User = {
        id: res.user_id,
        email: res.email,
        fullName: res.full_name,
        role: res.role as UserRole,
        avatarUrl: res.role === 'HOST' 
          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
          : res.role === 'ADMIN'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('parkbnb_user', JSON.stringify(user));
      return { token: res.access_token, user };
    },

    register: async (userData: {
      email: string;
      password?: string;
      full_name: string;
      phone_number?: string;
      role?: string;
    }) => {
      return request<any>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: userData.email,
          password: userData.password || 'password123',
          full_name: userData.full_name,
          phone_number: userData.phone_number || '+92 300 0000000',
          role: userData.role || 'GUEST',
        }),
      });
    },

    me: async (): Promise<User> => {
      const res = await request<any>('/auth/me');
      return {
        id: res.id,
        email: res.email,
        fullName: res.full_name,
        role: res.role as UserRole,
        avatarUrl: res.avatar_url,
        phone: res.phone_number,
        createdAt: res.created_at,
      };
    },

    logout: () => {
      removeToken();
    },
  },

  // Spaces
  spaces: {
    search: async (params?: {
      location?: string;
      space_type?: string;
      min_price?: number;
      max_price?: number;
      ev_charging?: boolean;
      covered?: boolean;
      sort_by?: 'PRICE_ASC' | 'PRICE_DESC' | 'RATING';
    }): Promise<ParkingSpace[]> => {
      const query = new URLSearchParams();
      if (params?.location) query.append('location', params.location);
      if (params?.space_type && params.space_type !== 'ALL') query.append('space_type', params.space_type);
      if (params?.min_price !== undefined) query.append('min_price', params.min_price.toString());
      if (params?.max_price !== undefined) query.append('max_price', params.max_price.toString());
      if (params?.ev_charging) query.append('ev_charging', 'true');
      if (params?.covered) query.append('covered', 'true');
      if (params?.sort_by) query.append('sort_by', params.sort_by);

      const qs = query.toString();
      const res = await request<any[]>(`/spaces${qs ? `?${qs}` : ''}`);
      return res.map(mapSpace);
    },

    getById: async (id: string): Promise<ParkingSpace> => {
      const res = await request<any>(`/spaces/${id}`);
      return mapSpace(res);
    },

    create: async (data: {
      title: string;
      description: string;
      space_type?: string;
      address_street: string;
      address_city?: string;
      address_state?: string;
      latitude?: number;
      longitude?: number;
      hourly_rate: number;
      daily_rate?: number;
      clearance_height_meters?: number;
      feature_codes?: string[];
      photo_urls?: string[];
      access_instructions?: string;
    }): Promise<ParkingSpace> => {
      const res = await request<any>('/spaces', {
        method: 'POST',
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          space_type: data.space_type || 'DRIVEWAY',
          address_street: data.address_street,
          address_city: data.address_city || 'Bahawalpur',
          address_state: data.address_state || 'Punjab',
          latitude: data.latitude || 29.3956 + (Math.random() - 0.5) * 0.05,
          longitude: data.longitude || 71.6836 + (Math.random() - 0.5) * 0.05,
          hourly_rate: data.hourly_rate,
          daily_rate: data.daily_rate || data.hourly_rate * 8,
          clearance_height_meters: data.clearance_height_meters || 2.8,
          min_booking_hours: 1,
          access_instructions: data.access_instructions || 'Gate instructions will be provided in confirmed pass.',
          feature_codes: data.feature_codes || ['CCTV_247', 'PAVED_SURFACE'],
          photo_urls: data.photo_urls || [
            'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'
          ],
        }),
      });
      return mapSpace(res);
    },

    update: async (id: string, data: any): Promise<ParkingSpace> => {
      const res = await request<any>(`/spaces/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return mapSpace(res);
    },
  },

  // Bookings
  bookings: {
    getQuote: async (spaceId: string, startAt: string, endAt: string) => {
      return request<{
        space_id: string;
        billable_hours: number;
        hourly_rate: number;
        base_amount: number;
        platform_fee: number;
        total_amount: number;
        available: boolean;
      }>('/bookings/quote', {
        method: 'POST',
        body: JSON.stringify({
          space_id: spaceId,
          start_at: startAt,
          end_at: endAt,
        }),
      });
    },

    createHold: async (spaceId: string, startAt: string, endAt: string) => {
      return request<{
        hold_id: string;
        space_id: string;
        expires_at: string;
        expires_in_seconds: number;
      }>('/bookings/holds', {
        method: 'POST',
        body: JSON.stringify({
          space_id: spaceId,
          start_at: startAt,
          end_at: endAt,
        }),
      });
    },

    createBooking: async (data: {
      space_id: string;
      hold_id?: string;
      start_at: string;
      end_at: string;
      vehicle_plate: string;
      vehicle_model: string;
    }): Promise<Booking> => {
      const res = await request<any>('/bookings', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return mapBooking(res);
    },

    getMyBookings: async (): Promise<Booking[]> => {
      const res = await request<any[]>('/bookings/me');
      return res.map(mapBooking);
    },

    getById: async (id: string): Promise<Booking> => {
      const res = await request<any>(`/bookings/${id}`);
      return mapBooking(res);
    },

    cancel: async (id: string, reason = 'Plans changed') => {
      return request<any>(`/bookings/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
    },
  },

  // Payments & Financial Ledger
  payments: {
    simulate: async (bookingId: string, simulateFailure = false) => {
      return request<{
        transaction_ref: string;
        booking_id: string;
        amount: number;
        status: 'SUCCESS' | 'FAILED';
        currency: string;
        message: string;
      }>('/payments/simulate', {
        method: 'POST',
        body: JSON.stringify({
          booking_id: bookingId,
          simulate_failure: simulateFailure,
        }),
      });
    },

    getLedger: async (): Promise<FinancialLedgerEntry[]> => {
      const res = await request<any[]>('/payments/ledger');
      return res.map(mapLedger);
    },

    requestPayout: async (amount: number, bankDetails = 'HBL Main Branch Bahawalpur') => {
      return request<any>('/payments/payout', {
        method: 'POST',
        body: JSON.stringify({
          amount,
          bank_account_details: bankDetails,
        }),
      });
    },
  },

  // Host Portal
  host: {
    getDashboard: async () => {
      return request<{
        gross_earnings: number;
        total_bookings: number;
        completed_bookings: number;
        active_spaces: number;
        occupancy_rate: number;
        available_payout: number;
        recent_bookings: any[];
        weekly_trend: { name: string; revenue: number; bookings: number }[];
      }>('/host/dashboard');
    },

    getMySpaces: async (): Promise<ParkingSpace[]> => {
      const res = await request<any[]>('/host/spaces');
      return res.map(mapSpace);
    },
  },

  // Admin Portal
  admin: {
    getDashboard: async () => {
      return request<{
        total_users: number;
        total_spaces: number;
        active_spaces: number;
        pending_spaces: number;
        total_bookings: number;
        gross_merchandise_volume: number;
        platform_commission_retained: number;
        open_disputes: number;
        system_status: string;
        ledger_integrity: string;
      }>('/admin/dashboard');
    },

    getPendingListings: async (): Promise<ParkingSpace[]> => {
      const res = await request<any[]>('/admin/listings/pending');
      return res.map(mapSpace);
    },

    approveListing: async (spaceId: string, notes = 'Approved by platform administrator') => {
      return request<{ message: string; space_id: string }>(`/admin/listings/${spaceId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
    },

    rejectListing: async (spaceId: string, reason = 'Listing did not meet platform safety requirements') => {
      return request<any>(`/admin/listings/${spaceId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ notes: reason }),
      });
    },
  },

  // AI Assistant Concierge
  ai: {
    chat: async (message: string, spaceId?: string) => {
      return request<{
        reply: string;
        tool_executed?: string;
        data?: any;
      }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message,
          space_id: spaceId,
        }),
      });
    },
  },
};
