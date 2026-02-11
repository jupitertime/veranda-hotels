import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ServerResponseType } from '@/shared/types';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import handleAxiosError from '@/shared/utils/handleAxiosError';
import type {
  Message,
  ChatListItem,
  CreateMessageData,
  MessageResponse,
  ChatsResponse,
  MessagesResponse,
  UnreadCountResponse,
} from '../model';

const MESSAGE_THUNK_TYPES = {
  CREATE: 'message/create',
  GET_CHATS: 'message/getChats',
  GET_MESSAGES: 'message/getMessages',
  GET_UNREAD_COUNT: 'message/getUnreadCount',
} as const;

const MESSAGE_API_ENDPOINTS = {
  CREATE: '/messages',
  CHATS: '/messages/chats',
  MESSAGES: (userId: string, propertyId?: string) => 
    propertyId ? `/messages/${userId}?propertyId=${propertyId}` : `/messages/${userId}`,
  UNREAD_COUNT: '/messages/unread-count',
} as const;

/**
 * Создание нового сообщения
 */
export const createMessageThunk = createAsyncThunk<
  Message,
  CreateMessageData,
  { rejectValue: ServerResponseType<null> }
>(MESSAGE_THUNK_TYPES.CREATE, async (messageData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<ServerResponseType<MessageResponse>>(
      MESSAGE_API_ENDPOINTS.CREATE,
      messageData
    );

    if (!response.data.data?.message) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось отправить сообщение',
        data: null,
        error: 'Не удалось отправить сообщение',
      });
    }

    return response.data.data.message;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Получение списка чатов
 */
export const getChatsThunk = createAsyncThunk<
  ChatListItem[],
  void,
  { rejectValue: ServerResponseType<null> }
>(MESSAGE_THUNK_TYPES.GET_CHATS, async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get<ServerResponseType<ChatsResponse>>(
      MESSAGE_API_ENDPOINTS.CHATS
    );

    if (!response.data.data?.chats) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось получить список чатов',
        data: null,
        error: 'Не удалось получить список чатов',
      });
    }

    return response.data.data.chats;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Получение сообщений с конкретным пользователем
 */
export const getMessagesThunk = createAsyncThunk<
  Message[],
  { userId: string; propertyId?: string },
  { rejectValue: ServerResponseType<null> }
>(MESSAGE_THUNK_TYPES.GET_MESSAGES, async ({ userId, propertyId }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get<ServerResponseType<MessagesResponse>>(
      MESSAGE_API_ENDPOINTS.MESSAGES(userId, propertyId)
    );

    if (!response.data.data?.messages) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось получить сообщения',
        data: null,
        error: 'Не удалось получить сообщения',
      });
    }

    return response.data.data.messages;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

/**
 * Получение количества непрочитанных сообщений
 */
export const getUnreadCountThunk = createAsyncThunk<
  number,
  void,
  { rejectValue: ServerResponseType<null> }
>(MESSAGE_THUNK_TYPES.GET_UNREAD_COUNT, async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get<ServerResponseType<UnreadCountResponse>>(
      MESSAGE_API_ENDPOINTS.UNREAD_COUNT
    );

    if (!response.data.data?.count && response.data.data?.count !== 0) {
      return rejectWithValue({
        statusCode: 500,
        message: 'Не удалось получить количество непрочитанных сообщений',
        data: null,
        error: 'Не удалось получить количество непрочитанных сообщений',
      });
    }

    return response.data.data.count;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

