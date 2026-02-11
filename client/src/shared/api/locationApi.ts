/**
 * API для работы с локациями
 * Используется для автодополнения при поиске городов
 * 
 * FSD Architecture: shared/api (общая функциональность, не привязана к entity)
 */

import { axiosInstance } from '@/shared/lib/axiosInstance';
import type { ServerResponseType } from '@/shared/types';

/**
 * Тип для подсказки локации (автодополнение)
 */
export interface LocationSuggestion {
  city: string;
  country: string;
  display: string; // "Алматы, Kazakhstan" - формат для отображения
  value: string; // "Алматы" - значение для подстановки
  locationId: string;
  latitude?: number | null;
  longitude?: number | null;
}

/**
 * Ответ API для поиска локаций
 */
export interface SearchLocationsResponse {
  suggestions: LocationSuggestion[];
}

/**
 * Поиск локаций для автодополнения
 * 
 * @param query - поисковый запрос (минимум 2 символа)
 * @param limit - максимальное количество результатов (по умолчанию 5)
 * @returns массив подсказок локаций
 * 
 * API Endpoint: GET /api/locations/search?q=алмат&limit=5
 */
export async function searchLocations(
  query: string,
  limit: number = 20
): Promise<LocationSuggestion[]> {
  try {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const params = new URLSearchParams({
      q: query.trim(),
      limit: limit.toString(),
    });

    const response = await axiosInstance.get<ServerResponseType<SearchLocationsResponse>>(
      `/locations/search?${params.toString()}`
    );

    const data = response.data.data;
    return data?.suggestions || [];
  } catch (error) {
    console.error('Error searching locations:', error);
    return [];
  }
}

