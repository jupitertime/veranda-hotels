import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import handleAxiosError from '@/shared/utils/handleAxiosError';
import type {
  Booking,
  CreateBookingData,
  UpdateBookingData,
  BookingResponse,
} from '../model';

const BOOKING_THUNK_TYPES = {
  CREATE: 'booking/create',
  GET_BY_ID: 'booking/getById',
  GET_MY: 'booking/getMy',
  UPDATE: 'booking/update',
  DELETE: 'booking/delete',
  CONFIRM: 'booking/confirm',
} as const;

const BOOKING_API_ENDPOINTS = {
  CREATE: '/bookings',
  BY_ID: (id: string) => `/bookings/${id}`,
  MY: '/bookings',
  UPDATE: (id: string) => `/bookings/${id}`,
  DELETE: (id: string) => `/bookings/${id}`,
  CONFIRM: (id: string) => `/bookings/${id}/confirm`,
} as const;

/**
 * Создание нового бронирования
 */
export const createBookingThunk = createAsyncThunk<
  Booking,
  CreateBookingData,
  { rejectValue: ServerResponseType<null> }
>(BOOKING_THUNK_TYPES.CREATE, async (bookingData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<ServerResponseType<Booking>>(
      BOOKING_API_ENDPOINTS.CREATE,
      bookingData
    );

    if (!response.data.data) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось создать бронирование',
        data: null,
        error: 'Не удалось создать бронирование',
      });
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Получение бронирования по ID
 */
export const getBookingByIdThunk = createAsyncThunk<
  Booking,
  string,
  { rejectValue: ServerResponseType<null> }
>(BOOKING_THUNK_TYPES.GET_BY_ID, async (bookingId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get<ServerResponseType<Booking>>(
      BOOKING_API_ENDPOINTS.BY_ID(bookingId)
    );

    if (!response.data.data) {
      return rejectWithValue({
        statusCode: 404,
        message: 'Бронирование не найдено',
        data: null,
        error: 'Бронирование не найдено',
      });
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Получение всех бронирований текущего пользователя
 */
export const getMyBookingsThunk = createAsyncThunk<
  Booking[],
  { status?: string } | void,
  { rejectValue: ServerResponseType<null> }
>(
  BOOKING_THUNK_TYPES.GET_MY,
  async (params, { rejectWithValue }) => {
    try {
      let url = BOOKING_API_ENDPOINTS.MY;
      if (params && params.status) {
        url += `?status=${params.status}`;
      }

      const response = await axiosInstance.get<ServerResponseType<Booking[]>>(
        url
      );

      // Преобразуем данные: нормализуем total_price и base_price_per_night (могут быть DECIMAL строками)
      const bookings = (response.data.data || []).map((booking: any) => ({
        ...booking,
        total_price: Number(booking.total_price),
        base_price_per_night: Number(booking.base_price_per_night),
        // Property может быть включен в ответ
        property: booking.property || null,
      }));

      return bookings;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

/**
 * Обновление бронирования
 */
export const updateBookingThunk = createAsyncThunk<
  Booking,
  { id: string; data: UpdateBookingData },
  { rejectValue: ServerResponseType<null> }
>(
  BOOKING_THUNK_TYPES.UPDATE,
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put<ServerResponseType<Booking>>(
        BOOKING_API_ENDPOINTS.UPDATE(id),
        data
      );

      if (!response.data.data) {
        return rejectWithValue({
          statusCode: 500,
          message: 'Не удалось обновить бронирование',
          data: null,
          error: 'Не удалось обновить бронирование',
        });
      }

      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

/**
 * Удаление бронирования
 */
export const deleteBookingThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: ServerResponseType<null> }
>(BOOKING_THUNK_TYPES.DELETE, async (bookingId, { rejectWithValue }) => {
  try {
    await axiosInstance.delete<ServerResponseType<null>>(
      BOOKING_API_ENDPOINTS.DELETE(bookingId)
    );
    return bookingId;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Подтверждение бронирования (для владельца)
 */
export const confirmBookingThunk = createAsyncThunk<
  Booking,
  string,
  { rejectValue: ServerResponseType<null> }
>(BOOKING_THUNK_TYPES.CONFIRM, async (bookingId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<ServerResponseType<Booking>>(
      BOOKING_API_ENDPOINTS.CONFIRM(bookingId)
    );

    if (!response.data.data) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось подтвердить бронирование',
        data: null,
        error: 'Не удалось подтвердить бронирование',
      });
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

