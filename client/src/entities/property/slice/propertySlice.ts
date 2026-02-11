//Redux Toolkit slice для управления состоянием properties
// Содержит Redux state, actions и reducers для работы с properties

import { createSlice } from '@reduxjs/toolkit';
import type {
  PropertyListItem,
  PropertyDetail,
  SearchFilters,
  PropertyPagination,
} from '../model';
import {
  searchPropertiesThunk,
  fetchPropertyByIdThunk,
  fetchMyPropertiesThunk,
  createPropertyThunk,
  fetchAdminPropertiesThunk,
  approvePropertyThunk,
  deletePropertyThunk,
} from '../api/PropertyApi';
import { deleteReviewThunk } from '@/entities/review/api/ReviewApi';

//Initial State для property slice
//Разделение на два основных блока:
// search - состояние для страницы поиска (PropertySearchPage)
// current - состояние для детальной страницы (PropertyDetailPage)

interface PropertyState {
  // Поиск properties
  searchResults: PropertyListItem[]; // Список найденных properties
  searchFilters: SearchFilters; // Текущие активные фильтры
  searchPagination: PropertyPagination | null; // Пагинация результатов
  searchLoading: boolean; // Загрузка результатов поиска
  searchError: string | null; // Ошибка при поиске

  // Детальная страница
  currentProperty: PropertyDetail | null; // Текущий property для детальной страницы
  propertyLoading: boolean; // Загрузка детальной информации
  propertyError: string | null; // Ошибка при загрузке детальной информации

  // Свои properties, опционально
  myProperties: PropertyListItem[]; // Список своих properties
  myPropertiesLoading: boolean;
  myPropertiesError: string | null;

  // Админ properties, опционально
  adminProperties: PropertyListItem[]; // Список своих properties
  adminPropertiesLoading: boolean;
  adminPropertiesError: string | null;
}

//начальное состояние

const initialState: PropertyState = {
  // Search
  searchResults: [],
  searchFilters: {
    page: 1,
    limit: 20,
    sort: 'newest',
  },
  searchPagination: null,
  searchLoading: false,
  searchError: null,

  // Current
  currentProperty: null,
  propertyLoading: false,
  propertyError: null,

  // My Properties
  myProperties: [],
  myPropertiesLoading: false,
  myPropertiesError: null,

  // Admin Properties
  adminProperties: [],
  adminPropertiesLoading: false,
  adminPropertiesError: null,
};

//Redux Toolkit Slice для Property
// Используем extraReducers для обработки async thunks
//Это позволяет автоматически обрабатывать pending/fulfilled/rejected состояния

const propertySlice = createSlice({
  name: 'property',
  initialState,
  reducers: {
    //setSearchFilters - Установить фильтры поиска
    //Используется для обновления фильтров без выполнения запроса
    //Например, когда пользователь меняет фильтры в UI

    setSearchFilters: (state, action) => {
      state.searchFilters = {
        ...state.searchFilters,
        ...(action.payload as Partial<SearchFilters>),
      };
      // Сбрасываем ошибку при изменении фильтров
      state.searchError = null;
    },

    //clearSearchResults - Очистить результаты поиска
    //Используется при сбросе фильтров или навигации

    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchPagination = null;
      state.searchError = null;
    },

    //clearCurrentProperty - Очистить текущий property
    //Используется при переходе на другую страницу

    clearCurrentProperty: (state) => {
      state.currentProperty = null;
      state.propertyError = null;
    },

    //resetPropertyState - Полный сброс состояния
    //Используется при logout или других критических действиях

    resetPropertyState: () => initialState,
  },

  //extraReducers - Обработка async thunks
  //Redux Toolkit автоматически генерирует action types:
  //searchPropertiesThunk.pending
  //searchPropertiesThunk.fulfilled
  //searchPropertiesThunk.rejected

  extraReducers: (builder) => {
    builder
      .addCase(approvePropertyThunk.pending, (state) => {
        state.adminPropertiesLoading = true;
      })
      .addCase(approvePropertyThunk.fulfilled, (state, action) => {
        state.adminPropertiesLoading = false;
        const approvedProperty = action.payload;

        // 1. Обновляем в adminProperties
        state.adminProperties = state.adminProperties.map((p) =>
          p.id === approvedProperty.id ? { ...p, ...approvedProperty } : p,
        );

        // 2. Обновляем в myProperties (ВАЖНО для owner!)
        state.myProperties = state.myProperties.map((p) =>
          p.id === approvedProperty.id ? { ...p, ...approvedProperty } : p,
        );

        // 3. Обновляем в searchResults если property там есть
        state.searchResults = state.searchResults.map((p) =>
          p.id === approvedProperty.id ? { ...p, ...approvedProperty } : p,
        );

        // 4. Обновляем currentProperty если это тот же property
        if (state.currentProperty && state.currentProperty.id === approvedProperty.id) {
          state.currentProperty = { ...state.currentProperty, ...approvedProperty };
        }
      })
      .addCase(approvePropertyThunk.rejected, (state, action) => {
        state.adminPropertiesLoading = false;
        state.adminPropertiesError = action.payload?.message || 'Ошибка подтверждения';
      })
      .addCase(fetchAdminPropertiesThunk.pending, (state) => {
        state.adminPropertiesLoading = true;
        state.adminPropertiesError = null;
      })
      .addCase(fetchAdminPropertiesThunk.fulfilled, (state, action) => {
        state.adminPropertiesLoading = false;
        state.adminProperties = action.payload;
        state.adminPropertiesError = null;
      })
      .addCase(fetchAdminPropertiesThunk.rejected, (state, action) => {
        state.adminPropertiesLoading = false;
        state.adminPropertiesError =
          action.payload?.message || 'Ошибка загрузки административных объектов';
        state.adminProperties = [];
      });
    builder
      // === SEARCH PROPERTIES ===
      .addCase(searchPropertiesThunk.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(searchPropertiesThunk.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.properties;
        state.searchPagination = action.payload.pagination;
        state.searchError = null;
      })
      .addCase(searchPropertiesThunk.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.payload?.message || 'Ошибка загрузки properties';
        state.searchResults = [];
        state.searchPagination = null;
      })

      // === FETCH PROPERTY BY ID ===
      .addCase(fetchPropertyByIdThunk.pending, (state) => {
        state.propertyLoading = true;
        state.propertyError = null;
      })
      .addCase(fetchPropertyByIdThunk.fulfilled, (state, action) => {
        state.propertyLoading = false;
        state.currentProperty = action.payload;
        state.propertyError = null;
      })
      .addCase(fetchPropertyByIdThunk.rejected, (state, action) => {
        state.propertyLoading = false;
        state.propertyError = action.payload?.message || 'Ошибка загрузки property';
        state.currentProperty = null;
      })

      // === FETCH MY PROPERTIES ===
      .addCase(fetchMyPropertiesThunk.pending, (state) => {
        state.myPropertiesLoading = true;
        state.myPropertiesError = null;
      })
      .addCase(fetchMyPropertiesThunk.fulfilled, (state, action) => {
        state.myPropertiesLoading = false;
        state.myProperties = action.payload;
        state.myPropertiesError = null;
      })
      .addCase(fetchMyPropertiesThunk.rejected, (state, action) => {
        state.myPropertiesLoading = false;
        state.myPropertiesError =
          action.payload?.message || 'Ошибка загрузки своих properties';
        state.myProperties = [];
      })
      // === CREATE PROPERTY ===
      .addCase(createPropertyThunk.pending, (state) => {
        state.propertyLoading = true;
        state.propertyError = null;
      })
      .addCase(createPropertyThunk.fulfilled, (state, action) => {
        state.propertyLoading = false;
        state.currentProperty = action.payload;
        state.propertyError = null;
      })
      .addCase(createPropertyThunk.rejected, (state, action) => {
        state.propertyLoading = false;
        state.propertyError = action.payload?.message || 'Ошибка создания property';
        state.currentProperty = null;
      })
      // === DELETE PROPERTY ===
      .addCase(deletePropertyThunk.pending, (state) => {
        state.propertyLoading = true;
        state.propertyError = null;
      })
      .addCase(deletePropertyThunk.fulfilled, (state) => {
        state.propertyLoading = false;
        state.currentProperty = null;
        state.propertyError = null;
      })
      .addCase(deletePropertyThunk.rejected, (state, action) => {
        state.propertyLoading = false;
        state.propertyError = action.payload?.message || 'Ошибка удаления property';
        state.currentProperty = null;
      })
      // === REVIEW ACTIONS ===
      // Обновляем currentProperty.Reviews при удалении отзыва
      .addCase(deleteReviewThunk.fulfilled, (state, action) => {
        const deletedReviewId = action.payload;
        if (state.currentProperty?.Reviews) {
          // Фильтруем удаленный отзыв
          state.currentProperty.Reviews = state.currentProperty.Reviews.filter(
            (review) => review.id !== deletedReviewId
          );
          // Обновляем счетчик отзывов
          if (state.currentProperty.reviews_count > 0) {
            state.currentProperty.reviews_count -= 1;
          }
          // Пересчитываем средний рейтинг (если нужно)
          // Можно также пересчитать average_rating, но лучше обновить property с сервера
        }
      });
  },
});

//Экспортируем actions

export const {
  setSearchFilters,
  clearSearchResults,
  clearCurrentProperty,
  resetPropertyState,
} = propertySlice.actions;

// Экспортируем reducer для подключения в store

export const propertyReducer = propertySlice.reducer;

//Типы для использования в компонентах

export type { PropertyState };
