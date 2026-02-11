import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import type { NotificationItem } from '../model';
import handleAxiosError from '@/shared/utils/handleAxiosError';

const NOTIF_THUNK = {
  FETCH: 'notifications/fetch',
  MARK_READ: 'notifications/markRead',
} as const;

const NOTIF_API = {
  BASE: '/notifications',
  MARK_READ: (id: string) => `/notifications/${id}/read`,
} as const;

export const fetchNotifications = createAsyncThunk<
  NotificationItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(NOTIF_THUNK.FETCH, async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get<ServerResponseType<NotificationItem[]>>(NOTIF_API.BASE);
    return res.data.data || [];
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const markNotificationRead = createAsyncThunk<
  string,
  string,
  { rejectValue: ServerResponseType<null> }
>(NOTIF_THUNK.MARK_READ, async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.patch<ServerResponseType<NotificationItem>>(NOTIF_API.MARK_READ(id));
    return id;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});


