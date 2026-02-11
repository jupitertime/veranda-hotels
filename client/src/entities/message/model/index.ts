export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  property_id: string | null;
  message: string;
  read_at: string | null;
  created_at: string;
  updated_at: string;
  sender?: {
    id: string;
    username: string;
    avatar: string | null;
  };
  receiver?: {
    id: string;
    username: string;
    avatar: string | null;
  };
  property?: {
    id: string;
    title: string;
    main_photo: string | null;
  };
}

export interface ChatListItem {
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
  property?: {
    id: string;
    title: string;
    main_photo: string | null;
  };
  lastMessage: {
    id: string;
    message: string;
    created_at: string;
    sender_id: string;
  };
  unreadCount: number;
}

export interface CreateMessageData {
  receiver_id: string;
  property_id?: string | null;
  message: string;
}

export interface MessageResponse {
  message: Message;
}

export interface ChatsResponse {
  chats: ChatListItem[];
}

export interface MessagesResponse {
  messages: Message[];
}

export interface UnreadCountResponse {
  count: number;
}

