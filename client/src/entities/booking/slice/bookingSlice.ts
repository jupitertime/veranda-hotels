import { createSlice } from '@reduxjs/toolkit';
import type { Booking } from '../model';
import {
  createBookingThunk,
  getBookingByIdThunk,
  getMyBookingsThunk,
  updateBookingThunk,
  deleteBookingThunk,
  confirmBookingThunk,
} from '../api/BookingApi';

type BookingState = {
  bookings: Booking[];
  currentBooking: Booking | null;
  loading: boolean;
  creating: boolean;
  error: string | null;
};

const initialState: BookingState = {
  bookings: [],
  currentBooking: null,
  loading: false,
  creating: false,
  error: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create booking
      .addCase(createBookingThunk.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createBookingThunk.fulfilled, (state, action) => {
        state.creating = false;
        state.currentBooking = action.payload;
        // Добавляем в список бронирований
        const exists = state.bookings.some((b) => b.id === action.payload.id);
        if (!exists) {
          state.bookings.unshift(action.payload);
        }
      })
      .addCase(createBookingThunk.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload?.message || 'Ошибка создания бронирования';
      })
      // Get booking by ID
      .addCase(getBookingByIdThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBookingByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBooking = action.payload;
      })
      .addCase(getBookingByIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки бронирования';
      })
      // Get my bookings
      .addCase(getMyBookingsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyBookingsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(getMyBookingsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки бронирований';
      })
      // Update booking
      .addCase(updateBookingThunk.fulfilled, (state, action) => {
        const index = state.bookings.findIndex((b) => b.id === action.payload.id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
        if (state.currentBooking?.id === action.payload.id) {
          state.currentBooking = action.payload;
        }
      })
      .addCase(updateBookingThunk.rejected, (state, action) => {
        state.error = action.payload?.message || 'Ошибка обновления бронирования';
      })
      // Delete booking
      .addCase(deleteBookingThunk.fulfilled, (state, action) => {
        state.bookings = state.bookings.filter((b) => b.id !== action.payload);
        if (state.currentBooking?.id === action.payload) {
          state.currentBooking = null;
        }
      })
      .addCase(deleteBookingThunk.rejected, (state, action) => {
        state.error = action.payload?.message || 'Ошибка удаления бронирования';
      })
      // Confirm booking
      .addCase(confirmBookingThunk.fulfilled, (state, action) => {
        const index = state.bookings.findIndex((b) => b.id === action.payload.id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
        if (state.currentBooking?.id === action.payload.id) {
          state.currentBooking = action.payload;
        }
      })
      .addCase(confirmBookingThunk.rejected, (state, action) => {
        state.error = action.payload?.message || 'Ошибка подтверждения бронирования';
      });
  },
});

export const { clearCurrentBooking, clearError } = bookingSlice.actions;
export const bookingReducer = bookingSlice.reducer;

