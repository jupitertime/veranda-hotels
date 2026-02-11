//Redux Toolkit thunks для работы с API properties
//entities/property/api
//Содержит async thunks для загрузки данных properties с сервера
 

import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import handleAxiosError from '@/shared/utils/handleAxiosError';
import type {
  SearchFilters,
  SearchPropertiesResponse,
  PropertyListItem,
  GetPropertyByIdResponse,
  PropertyDetail,
  PropertyFormData,
} from '../model';
import axios from 'axios';

//Константы для thunk types
//Используются как уникальные идентификаторы для Redux
 
const PROPERTY_THUNK = {
  SEARCH: 'properties/search',
  FETCH_BY_ID: 'properties/fetchById',
  FETCH_MY: 'properties/fetchMy', // Опционально, для будущего использования
  CREATE: 'properties/create',
  UPDATE: 'properties/update',
  DELETE: 'properties/delete',
} as const;

//Константы для API endpoints
 
const PROPERTY_API = {
  SEARCH: '/properties',
  BY_ID: (id: string) => `/properties/${id}`,
  MY: '/properties/my',
  CREATE: '/properties',
  UPDATE: (id: string) => `/properties/${id}`,
  DELETE: (id: string) => `/properties/${id}`,

} as const;

//searchPropertiesThunk - Поиск properties с фильтрами
 //Использование:
 // dispatch(searchPropertiesThunk({ city: 'Алматы', price_min: 1000 }))
// filters - фильтры поиска (SearchFilters)
// возвращет SearchPropertiesResponse с массивом properties и пагинацией
//API Endpoint: GET /api/properties?city=...&price_min=...

export const searchPropertiesThunk = createAsyncThunk<
  SearchPropertiesResponse,
  SearchFilters,
  { rejectValue: ServerResponseType<null> }
>(
  PROPERTY_THUNK.SEARCH,
  async (filters, { rejectWithValue }) => {
    try {
      // Преобразуем фильтры в query параметры
      const queryParams = new URLSearchParams();
      
      if (filters.city) queryParams.append('city', filters.city);
      if (filters.country) queryParams.append('country', filters.country);
      if (filters.price_min !== undefined) queryParams.append('price_min', filters.price_min.toString());
      if (filters.price_max !== undefined) queryParams.append('price_max', filters.price_max.toString());
      if (filters.bedrooms !== undefined) queryParams.append('bedrooms', filters.bedrooms.toString());
      if (filters.bathrooms !== undefined) queryParams.append('bathrooms', filters.bathrooms.toString());
      if (filters.guests !== undefined) queryParams.append('guests', filters.guests.toString());
      if (filters.amenity_ids && filters.amenity_ids.length > 0) {
        queryParams.append('amenity_ids', filters.amenity_ids.join(','));
      }
      if (filters.property_type && filters.property_type.length > 0) {
        queryParams.append('property_type', filters.property_type.join(','));
      }
      if (filters.check_in) queryParams.append('check_in', filters.check_in);
      if (filters.check_out) queryParams.append('check_out', filters.check_out);
      if (filters.sort) queryParams.append('sort', filters.sort);
      if (filters.page !== undefined) queryParams.append('page', filters.page.toString());
      if (filters.limit !== undefined) queryParams.append('limit', filters.limit.toString());

      const queryString = queryParams.toString();
      const url = queryString ? `${PROPERTY_API.SEARCH}?${queryString}` : PROPERTY_API.SEARCH;

      const res = await axiosInstance.get<ServerResponseType<SearchPropertiesResponse>>(url);
      
      // API возвращает { properties: [], pagination: {} }
      // Но структура может быть другой - проверяем и нормализуем
      const data = res.data.data;
      if (!data) {
        throw new Error('No data received from API');
      }

      // Трансформируем данные для фронтенда
      // API возвращает properties с вложенными owner, location, amenities (lowercase)
      // Нужно извлечь координаты и адрес для MapView
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transformedProperties: PropertyListItem[] = (data.properties || []).map((property: any) => {
        // Извлекаем координаты (приоритет: property > location)
        // В БД координаты могут быть в property или location
        // DECIMAL из PostgreSQL может приходить как строка, преобразуем в number
        const latValue = property.latitude ?? property.location?.latitude ?? null;
        const lngValue = property.longitude ?? property.location?.longitude ?? null;
        const latitude = latValue != null ? Number(latValue) : null;
        const longitude = lngValue != null ? Number(lngValue) : null;
        
        // Проверяем, что координаты валидны
        const validLat = latitude != null && !isNaN(latitude) && isFinite(latitude);
        const validLng = longitude != null && !isNaN(longitude) && isFinite(longitude);
        
        // Извлекаем address
        // Может быть в property.address или property.location.address или property.location.city
        const address = property.address ?? property.location?.address ?? 
                       (`${property.location?.city || ''}, ${property.location?.country || ''}`.trim() || '');

        return {
          ...property,
          latitude: validLat ? latitude : null,
          longitude: validLng ? longitude : null,
          address,
          // Нормализуем square_meters (может быть number или string)
          square_meters: property.square_meters ? Number(property.square_meters) : undefined,
          // Нормализуем price_per_night (может быть DECIMAL строка)
          price_per_night: Number(property.price_per_night),
        };
      });

      return {
        properties: transformedProperties,
        pagination: data.pagination || {
          total: transformedProperties.length,
          page: filters.page || 1,
          limit: filters.limit || 20,
          totalPages: 1,
        },
      };
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

//fetchPropertyByIdThunk - Получение детальной информации о property
//Использование:
//dispatch(fetchPropertyByIdThunk('property-id-123'))
// id - ID property
//returns PropertyDetail с полной информацией (Location, User, Amenities, Reviews)
//API Endpoint: GET /api/properties/:id

export const fetchPropertyByIdThunk = createAsyncThunk<
  PropertyDetail,
  string,
  { rejectValue: ServerResponseType<null> }
>(
  PROPERTY_THUNK.FETCH_BY_ID,
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get<ServerResponseType<GetPropertyByIdResponse>>(
        PROPERTY_API.BY_ID(id)
      );

      const data = res.data.data;
      if (!data || !data.property) {
        throw new Error('Property not found');
      }

      return data.property;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

//fetchMyPropertiesThunk - Получение своих properties (для владельца)
//Опционально, для будущего использования

export const fetchMyPropertiesThunk = createAsyncThunk<
  PropertyListItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(
  PROPERTY_THUNK.FETCH_MY,
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get<ServerResponseType<{ properties: PropertyListItem[] }>>(
        PROPERTY_API.MY
      );
      
      const data = res.data.data;
      return data?.properties || [];
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

export const createPropertyThunk = createAsyncThunk<
  PropertyDetail,
  PropertyFormData,
  { rejectValue: ServerResponseType<null> }
>(
  PROPERTY_THUNK.CREATE,
  async (propertyData, { rejectWithValue }) => {
    try {
      console.log('📤 Creating property with data:', propertyData);
      
      // Используйте правильный тип для ответа
      const res = await axiosInstance.post<ServerResponseType<PropertyDetail>>(
        PROPERTY_API.CREATE,
        propertyData
      );
      
      console.log('📥 API Response:', res.data);
      
      // Сервер возвращает data напрямую, а не вложенный объект property
      const data = res.data.data; // Это уже PropertyDetail
      
      if (!data || !data.id) {
        console.error('❌ Invalid property data in response:', res.data);
        throw new Error('Failed to create property - invalid response format');
      }
      
      // Возвращаем data как PropertyDetail
      return data as PropertyDetail;
    } catch (error) {
      console.error('❌ Error creating property:', error);
      
      if (axios.isAxiosError(error)) {
        console.error('🔍 Axios error details:', {
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers
        });
      }
      
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

export const fetchAdminPropertiesThunk = createAsyncThunk<
  PropertyListItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(
  'properties/fetchAdmin',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get('/admin/properties'); // Создайте этот endpoint
      return res.data?.data || [];
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

export const approvePropertyThunk = createAsyncThunk<
  PropertyListItem, // Возвращает обновленный property
  string, // id property
  { rejectValue: ServerResponseType<null> }
>(
  'properties/approve',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.patch<ServerResponseType<{ property: PropertyListItem }>>(
        `/admin/properties/${id}/approve`
      );
      
      const data = res.data.data;
      if (!data || !data.property) {
        throw new Error('Failed to approve property');
      }
      
      return data.property;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

export const deletePropertyThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: ServerResponseType<null> }
>(
  'properties/:id',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/properties/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);