import { createSlice } from '@reduxjs/toolkit';
import type { ReviewItem } from '../model';
import { createReviewThunk, deleteReviewThunk, fetchMyReviews, fetchReviewsByProperty, updateReviewThunk } from '../api/ReviewApi';

type ReviewsState = {
  byProperty: Record<string, ReviewItem[]>;
  mine: ReviewItem[];
  loading: boolean;
  error: string | null;
};

const initialState: ReviewsState = {
  byProperty: {},
  mine: [],
  loading: false,
  error: null,
};

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviewsByProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviewsByProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.byProperty[action.meta.arg] = action.payload;
      })
      .addCase(fetchReviewsByProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки отзывов';
      })
      .addCase(fetchMyReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.mine = action.payload;
      })
      .addCase(fetchMyReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки отзывов';
      })
      .addCase(createReviewThunk.fulfilled, (state, action) => {
        const propId = action.payload.property_id;
        state.byProperty[propId] = [action.payload, ...(state.byProperty[propId] || [])];
      })
      .addCase(updateReviewThunk.fulfilled, (state, action) => {
        const propId = action.payload.property_id;
        // Обновляем отзыв в byProperty
        const list = state.byProperty[propId] || [];
        const idx = list.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) list[idx] = action.payload;
        state.byProperty[propId] = list;
        // Обновляем отзыв в mine (для страницы "Мои отзывы")
        const mineIdx = state.mine.findIndex((r) => r.id === action.payload.id);
        if (mineIdx !== -1) {
          state.mine[mineIdx] = action.payload;
        }
      })
      .addCase(deleteReviewThunk.fulfilled, (state, action) => {
        // Удаляем отзыв из byProperty
        Object.keys(state.byProperty).forEach((propId) => {
          state.byProperty[propId] = (state.byProperty[propId] || []).filter((r) => r.id !== action.payload);
        });
        // Удаляем отзыв из mine (для страницы "Мои отзывы")
        state.mine = state.mine.filter((r) => r.id !== action.payload);
      });
  },
});

export const reviewsReducer = reviewSlice.reducer;


