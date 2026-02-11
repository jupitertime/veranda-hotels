import type { ServerResponseType } from "../../../shared/types/index";

export type UserSignUpDataType = {
  username: string;
  email: string;
  password: string;
  phone: string;
  role?: string;
  avatar?: string;
};

export type AdminUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  phone?: string;
};

export type AdminProperty = {
  id: string;
  title: string;
  price_per_night: number | string;
  is_approved?: boolean;
};

export type ActiveSection = 'trips' | 'user' | 'help' | 'adminUsers' | 'adminProperties' | 'myProperties';

export type UserSignInDataType = {
  email: string;
  password: string;
};

export type UserType = {
  id: string;
  username: string;
  email: string;
  phone: string;
  role?: string;
  avatar?: string;
  created_at: string;
  updated_at: string;
};

export type UserUpdateType = {
  id: string | undefined;
  username?: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export type UserResponseType = {
  accessToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    phone: string;
    role: string;
    avatar?: string;
    created_at: string;
    updated_at: string;
  };
};

export type UserServerResponseType = ServerResponseType<UserResponseType>;

// типизация глобального состояния пользователя
export type UserStateType = {
  user: UserType | null;
  isLogged: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
};

// начальное состояние пользователя

export const initialUserState: UserStateType = {
  user: null,
  isLoading: false,
  isLogged: false,
  isInitialized: false,
  error: null,
};


export type OwnerProperty = {
  id: string;
  user_id: string;
  location_id: string; 
  title: string;
  description: string;
  price_per_night: number | string;
  bedrooms: number;
  bathrooms: number;
  max_guest: number;
  square_meters?: number | string;
  photos: string[];
  main_photo?: string;
  address?: string;
  latitude?: number | string;
  longitude?: number | string;
  views_count: number;
  bookings_count: number;
  average_rating: number | string;
  reviews_count: number;
  is_approved: boolean;

  created_at: string;
  updated_at: string;

  owner?: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
  
  location?: {
    id: string;
    city: string;
    country: string;
    address?: string;
    latitude?: number | string;
    longitude?: number | string;
  };
  
  amenities?: Array<{
    id: string;
    title: string;
    icon: string;
  }>;
};