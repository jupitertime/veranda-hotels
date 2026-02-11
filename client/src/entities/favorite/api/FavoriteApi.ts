import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import type { FavoriteItem } from '../model';
import handleAxiosError from '@/shared/utils/handleAxiosError';

const FAVORITES_THUNK = {
  FETCH_MY: 'favorites/fetchMy',
  ADD: 'favorites/add',
  REMOVE: 'favorites/remove',
} as const;

const FAVORITES_API = {
  MY: '/favorites/me',
  TOGGLE: (propertyId: string) => `/favorites/${propertyId}`,
} as const;

export const fetchMyFavorites = createAsyncThunk<
  FavoriteItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(FAVORITES_THUNK.FETCH_MY, async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get<ServerResponseType<FavoriteItem[]>>(FAVORITES_API.MY);
    return res.data.data || [];
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const addFavoriteThunk = createAsyncThunk<
  FavoriteItem,
  string,
  { rejectValue: ServerResponseType<null> }
>(FAVORITES_THUNK.ADD, async (propertyId, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post<ServerResponseType<FavoriteItem>>(FAVORITES_API.TOGGLE(propertyId));
    return res.data.data as FavoriteItem;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const removeFavoriteThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: ServerResponseType<null> }
>(FAVORITES_THUNK.REMOVE, async (propertyId, { rejectWithValue }) => {
  try {
    await axiosInstance.delete<ServerResponseType<null>>(FAVORITES_API.TOGGLE(propertyId));
    return propertyId;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});


