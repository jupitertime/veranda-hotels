import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import type { CreateReviewData, ReviewItem, UpdateReviewData } from '../model';
import handleAxiosError from '@/shared/utils/handleAxiosError';

const REVIEW_THUNK = {
  FETCH_BY_PROPERTY: 'reviews/fetchByProperty',
  FETCH_MINE: 'reviews/fetchMine',
  CREATE: 'reviews/create',
  UPDATE: 'reviews/update',
  DELETE: 'reviews/delete',
} as const;

const REVIEW_API = {
  BASE: '/reviews',
  BY_PROPERTY: (propertyId: string) => `/reviews/properties/${propertyId}/reviews`,
  MINE: '/reviews/me',
} as const;

export const fetchReviewsByProperty = createAsyncThunk<
  ReviewItem[],
  string,
  { rejectValue: ServerResponseType<null> }
>(REVIEW_THUNK.FETCH_BY_PROPERTY, async (propertyId, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get<ServerResponseType<ReviewItem[]>>(REVIEW_API.BY_PROPERTY(propertyId));
    return res.data.data || [];
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const fetchMyReviews = createAsyncThunk<
  ReviewItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(REVIEW_THUNK.FETCH_MINE, async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get<ServerResponseType<ReviewItem[]>>(REVIEW_API.MINE);
    return res.data.data || [];
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const createReviewThunk = createAsyncThunk<
  ReviewItem,
  CreateReviewData,
  { rejectValue: ServerResponseType<null> }
>(REVIEW_THUNK.CREATE, async (payload, { rejectWithValue }) => {
  try {
    console.log('=== CLIENT: Sending review data ===');
    console.log('Payload:', payload);
    console.log('Rating type:', typeof payload.rating, 'value:', payload.rating);
    console.log('Comment length:', payload.comment?.length);
    console.log('PropertyId:', payload.propertyId);
    
    // Проверяем токен перед отправкой
    const token = localStorage.getItem('accessToken');
    console.log('Access token present:', !!token);
    
    const res = await axiosInstance.post<ServerResponseType<ReviewItem>>(REVIEW_API.BASE, payload);
    console.log('=== CLIENT: Review created successfully ===');
    return res.data.data as ReviewItem;
  } catch (error: any) {
    console.error('=== CLIENT: Review creation failed ===');
    console.error('Error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    // Более детальная обработка ошибки
    const errorData = handleAxiosError(error);
    console.error('Handled error data:', errorData);
    return rejectWithValue(errorData);
  }
});

export const updateReviewThunk = createAsyncThunk<
  ReviewItem,
  UpdateReviewData,
  { rejectValue: ServerResponseType<null> }
>(REVIEW_THUNK.UPDATE, async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.patch<ServerResponseType<ReviewItem>>(`${REVIEW_API.BASE}/${payload.id}`, payload);
    return res.data.data as ReviewItem;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const deleteReviewThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: ServerResponseType<null> }
>(REVIEW_THUNK.DELETE, async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete<ServerResponseType<null>>(`${REVIEW_API.BASE}/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});


