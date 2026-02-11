import { axiosInstance } from "@/shared/lib/axiosInstance";
import type { Amenity, AmenityResponse } from "../model";

export const getAmenitiesThunk = async (): Promise<Amenity[]> => {
  try {
    const response = await axiosInstance.get('/amenities');
    const result: AmenityResponse = response.data;
    
    if (result.statusCode === 200 && result.data) {
      return result.data;
    }
    
    console.warn('Не удалось получить список удобств:', result.message);
    return [];
  } catch (error) {
    console.error('Ошибка при загрузке удобств:', error);
    throw error;
  }
};