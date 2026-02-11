//Модель данных для сущности Property (объекты недвижимости)

//Тип для Location
//Используется в PropertyListItem и PropertyDetail

export interface PropertyLocation {
  id: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
  address?: string;
}

//Тип для Owner
//Используется в результатах поиска

export interface PropertyOwner {
  id: string;
  username: string;
  avatar?: string; // В ответе API может быть avatar, трансформируем в avatar_url
}

//Тип для Amenity

export interface PropertyAmenity {
  id: string;
  title: string;
  icon: string;
}

//PropertyListItem - упрощенная версия Property для списка/поиска
//Используется в PropertySearchPage, PropertyList, MapView

//Структура данных должна соответствовать ответу API /api/properties
//API возвращает объекты с вложенными owner, location, amenities (lowercase)

export interface PropertyListItem {
  id: string;
  title: string;
  description?: string;
  address: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  max_guest?: number;
  square_meters?: number;
  main_photo: string;
  photos?: string[];
  latitude: number | null;
  longitude: number | null;
  average_rating: number;
  reviews_count: number;
  // Вложенные объекты из API (lowercase)
  owner?: PropertyOwner;
  location?: PropertyLocation;
  amenities?: PropertyAmenity[];
  is_approved?: boolean;
}

//PropertyDetail - полная версия Property для детальной страницы
//Используется в PropertyDetailPage
//Структура данных соответствует ответу API /api/properties/:id
//API трансформирует данные: location -> Location, owner -> User, amenities -> Amenities

export interface PropertyDetail {
  id: string;
  title: string;
  description: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  max_guest: number;
  square_meters?: number;
  photos: string[];
  main_photo: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  views_count: number;
  bookings_count?: number;
  average_rating: number;
  reviews_count: number;
  created_at?: string;
  updated_at?: string;
  is_approved?: boolean;
  // Трансформированные данные с сервера (capitalized)
  Location: PropertyLocation;
  User: {
    id: string;
    username: string;
    avatar_url: string; // Сервер трансформирует avatar -> avatar_url
    created_at: string;
  };
  Amenities: PropertyAmenity[];
  Reviews?: Array<{
    id: string;
    rating: number;
    comment: string;
    created_at: string;
    User: {
      id: string;
      username: string;
      avatar_url: string;
    };
  }>;
  isFavorite?: boolean; // Опционально, если есть авторизация
}

//SearchFilters - типы для фильтров поиска
//Соответствует параметрам API /api/properties

export interface SearchFilters {
  city?: string;
  country?: string;
  price_min?: number;
  price_max?: number;
  bedrooms?: number;
  bathrooms?: number;
  guests?: number;
  amenity_ids?: string[];
  property_type?: string[];
  check_in?: string; // YYYY-MM-DD
  check_out?: string; // YYYY-MM-DD
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating_desc';
  page?: number;
  limit?: number;
}

///Pagination - типы для пагинации результатов поиска

export interface PropertyPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

//SearchPropertiesResponse - ответ API для поиска

export interface SearchPropertiesResponse {
  properties: PropertyListItem[];
  pagination: PropertyPagination;
}

//GetPropertyByIdResponse - ответ API для получения по ID

export interface GetPropertyByIdResponse {
  property: PropertyDetail;
}

export interface PropertyFormData {
  location_id: string;
  title: string;
  description: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  max_guest: number;
  square_meters?: number;
  photos: string[];
  main_photo: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  amenity_ids: string[];
  property_type?: string;
  is_approved?: boolean;
}
