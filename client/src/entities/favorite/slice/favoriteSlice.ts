import { createSlice } from '@reduxjs/toolkit';
import type { FavoriteItem } from '../model';
import { addFavoriteThunk, fetchMyFavorites, removeFavoriteThunk } from '../api/FavoriteApi';

type FavoritesState = {
  items: FavoriteItem[];
  loading: boolean;
  error: string | null;
};

const initialState: FavoritesState = {
  items: [],
  loading: false,
  error: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки избранного';
      })
      .addCase(addFavoriteThunk.fulfilled, (state, action) => {
        const exists = state.items.some((f) => f.property_id === action.payload.property_id);
        if (!exists) state.items.unshift(action.payload);
      })
      .addCase(removeFavoriteThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((f) => f.property_id !== action.payload);
      });
  },
});

export const favoritesReducer = favoritesSlice.reducer;


