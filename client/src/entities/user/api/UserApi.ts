import { createAsyncThunk } from '@reduxjs/toolkit';
import type {
  UserResponseType,
  UserSignInDataType,
  UserSignUpDataType,
  UserType,
  UserUpdateType,
} from '../model';
import type { ServerResponseType } from '@/shared/types';
import { axiosFormInstance, axiosInstance, setAccessToken } from '@/shared/lib/axiosInstance';
import handleAxiosError from '@/shared/utils/handleAxiosError';
import type { PropertyListItem } from '@/entities/property';

const USER_THUNK_TYPES = {
  SIGN_UP: 'user/signUp',
  SIGN_IN: 'user/signIn',
  SIGN_OUT: 'user/signOut',
  REFRESH_TOKENS: 'user/refreshTokens',
  UPDATE_PROFILE: 'user/update',
  DELETE_PROFILE: 'user/delete',
  UPDATE_AVATAR: 'user/uploadAvatar',
} as const;

const USER_API_ENDPOINTS = {
  SIGN_UP: '/auth/signUp',
  SIGN_IN: '/auth/signIn',
  SIGN_OUT: '/auth/signOut',
  REFRESH_TOKENS: '/auth/refreshTokens',
  UPDATE_PROFILE: `/auth/update`,
  DELETE_PROFILE: `/auth/delete`,
  UPDATE_AVATAR: `/auth/uploadAvatar`,
} as const;


export const uploadAvatarThunk = createAsyncThunk<
  UserType, // ТОЛЬКО UserType
  FormData,
  { rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.UPDATE_AVATAR, async (formData, { rejectWithValue }) => {
  console.log('🔄 uploadAvatarThunk: Загрузка аватара');
  
  try {
    const response = await axiosFormInstance.put<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.UPDATE_AVATAR,
      formData
    );
    
    console.log('Ответ сервера:', response.data);
    
    if (response.data.statusCode !== 200) {
      return rejectWithValue({
        statusCode: response.data.statusCode || 500,
        message: response.data.message || 'Не удалось загрузить аватар',
        data: null,
        error: response.data.error || 'Upload failed',
      });
    }
    
    if (!response.data.data?.user) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Сервер не вернул данные пользователя',
        data: null,
        error: 'User data missing in response',
      });
    }
    
    const userData = response.data.data.user;
    
    if (response.data.data.accessToken) {
      setAccessToken(response.data.data.accessToken);
    }
    
    return userData;
    
  } catch (error) {
    console.error('uploadAvatarThunk error:', error);
    return rejectWithValue(handleAxiosError(error));
  }
});

export const deleteUserThunk = createAsyncThunk<
void,
void,
{ rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.DELETE_PROFILE, async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.delete<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.DELETE_PROFILE
    );

    setAccessToken('');
    return;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
})

export const updateProfileThunk = createAsyncThunk<
UserType,
UserUpdateType,
{ rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.UPDATE_PROFILE, async (updateData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.UPDATE_PROFILE,
      updateData,
    );

    if(!response.data.data?.user) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось обновить профиль',
        data: null,
        error: 'Не удалось обновить профиль',
      })
    };
    if(response.data.data?.accessToken) {
      setAccessToken(response.data.data.accessToken);
    }
    return response.data.data.user;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
})

export const refreshTokensThunk = createAsyncThunk<
  UserType,
  void,
  { rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.REFRESH_TOKENS, async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.REFRESH_TOKENS,
    );

    if (!response.data.data?.accessToken) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось обновить токены',
        data: null,
        error: 'Не удалось обновить токены',
      });
    }

    setAccessToken(response.data.data.accessToken);

    return response.data.data.user;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const signUpThunk = createAsyncThunk<
  UserType,
  UserSignUpDataType,
  { rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.SIGN_UP, async (signUpData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.SIGN_UP,
      signUpData,
    );

    if (!response.data.data?.user) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось зарегистрироваться',
        data: null,
        error: 'Не удалось зарегистрироваться',
      });
    }
    setAccessToken(response.data.data.accessToken);
    return response.data.data.user;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const signInThunk = createAsyncThunk<
  UserType,
  UserSignInDataType,
  { rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.SIGN_IN, async (signInData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<ServerResponseType<UserResponseType>>(
      USER_API_ENDPOINTS.SIGN_IN,
      signInData,
    );

    if(!response.data.data?.user) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось войти',
        data: null,
        error: 'Не удалось войти',
      })
    }

    setAccessToken(response.data.data.accessToken);
    return response.data.data.user;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

export const signOutThunk = createAsyncThunk<
void,
void,
{ rejectValue: ServerResponseType<null> }
>(USER_THUNK_TYPES.SIGN_OUT, async (_, { rejectWithValue }) => {
  try {
    await axiosInstance.get(USER_API_ENDPOINTS.SIGN_OUT);
    setAccessToken('')
    return 
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});
