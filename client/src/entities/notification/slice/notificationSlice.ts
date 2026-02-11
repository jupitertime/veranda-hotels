import { createSlice } from '@reduxjs/toolkit';
import type { NotificationItem } from '../model';
import { fetchNotifications, markNotificationRead } from '../api/NotificationApi';

type NotificationsState = {
  items: NotificationItem[];
  loading: boolean;
  error: string | null;
};

const initialState: NotificationsState = {
  items: [],
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки уведомлений';
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const id = action.payload;
        const n = state.items.find((x) => x.id === id);
        if (n) n.is_read = true;
      });
  },
});

export const notificationsReducer = notificationSlice.reducer;


