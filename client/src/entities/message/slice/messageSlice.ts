import { createSlice } from '@reduxjs/toolkit';
import type { Message, ChatListItem } from '../model';
import {
  createMessageThunk,
  getChatsThunk,
  getMessagesThunk,
  getUnreadCountThunk,
} from '../api/MessageApi';

type MessageState = {
  chats: ChatListItem[];
  messages: Record<string, Message[]>; // key: userId, value: messages[]
  currentChatUserId: string | null;
  unreadCount: number;
  loading: boolean;
  sending: boolean;
  error: string | null;
};

const initialState: MessageState = {
  chats: [],
  messages: {},
  currentChatUserId: null,
  unreadCount: 0,
  loading: false,
  sending: false,
  error: null,
};

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    setCurrentChat: (state, action) => {
      state.currentChatUserId = action.payload;
    },
    clearCurrentChat: (state) => {
      state.currentChatUserId = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    addMessage: (state, action) => {
      const message = action.payload as Message;
      const otherUserId = message.sender_id === state.currentChatUserId 
        ? message.receiver_id 
        : message.sender_id;
      
      if (!state.messages[otherUserId]) {
        state.messages[otherUserId] = [];
      }
      state.messages[otherUserId].push(message);
    },
  },
  extraReducers: (builder) => {
    builder
      // Create message
      .addCase(createMessageThunk.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(createMessageThunk.fulfilled, (state, action) => {
        state.sending = false;
        const message = action.payload;
        const otherUserId = message.receiver_id;
        
        // Добавляем сообщение в список сообщений
        if (!state.messages[otherUserId]) {
          state.messages[otherUserId] = [];
        }
        state.messages[otherUserId].push(message);
        
        // Обновляем последнее сообщение в списке чатов
        const chatIndex = state.chats.findIndex((chat) => chat.user.id === otherUserId);
        if (chatIndex !== -1) {
          state.chats[chatIndex].lastMessage = {
            id: message.id,
            message: message.message,
            created_at: message.created_at,
            sender_id: message.sender_id,
          };
          // Перемещаем чат в начало списка
          const chat = state.chats.splice(chatIndex, 1)[0];
          state.chats.unshift(chat);
        }
      })
      .addCase(createMessageThunk.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload?.message || 'Ошибка отправки сообщения';
      })
      // Get chats
      .addCase(getChatsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getChatsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(getChatsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки чатов';
      })
      // Get messages
      .addCase(getMessagesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMessagesThunk.fulfilled, (state, action) => {
        state.loading = false;
        const { userId } = action.meta.arg;
        state.messages[userId] = action.payload;
        
        // Обновляем unreadCount в чате
        const chatIndex = state.chats.findIndex((chat) => chat.user.id === userId);
        if (chatIndex !== -1) {
          state.chats[chatIndex].unreadCount = 0;
        }
      })
      .addCase(getMessagesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка загрузки сообщений';
      })
      // Get unread count
      .addCase(getUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      .addCase(getUnreadCountThunk.rejected, (state) => {
        state.unreadCount = 0;
      });
  },
});

export const { setCurrentChat, clearCurrentChat, clearError, addMessage } = messageSlice.actions;
export const messageReducer = messageSlice.reducer;

