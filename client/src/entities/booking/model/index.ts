export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type BookingProperty = {
  id: string;
  title: string;
  main_photo?: string | null;
  price_per_night: number;
};

export type Booking = {
  id: string;
  property_id: string;
  user_id: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  nights_count: number;
  base_price_per_night: number;
  total_price: number;
  status: BookingStatus;
  cancellation_reason: string | null;
  cancelled_by: string | null;
  cancelled_at: string | null;
  special_requests: string | null;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
  // Вложенные данные из API
  property?: BookingProperty;
};

export type CreateBookingData = {
  property_id: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  special_requests?: string | null;
};

export type UpdateBookingData = {
  status?: BookingStatus;
  cancellation_reason?: string;
  special_requests?: string;
};

export type BookingResponse = {
  booking: Booking;
};

