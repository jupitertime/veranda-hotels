import { axiosInstance } from '@/shared/lib/axiosInstance';

const API_ENDPOINT = '/ai-chat';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  response: string;
  timestamp: string;
}

interface StatsResponse {
  properties: {
    total: number;
    avgPrice: number;
  };
  users: {
    total: number;
  };
  bookings: {
    total: number;
    totalRevenue: number;
  };
  reviews: {
    total: number;
  };
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[] = []
): Promise<ChatResponse> {
  try {
    const response = await axiosInstance.post<ChatResponse>(API_ENDPOINT, {
      message,
      history,
    });
    return response.data;
  } catch (error) {
    console.error('Chat API Error:', error);
    throw new Error('Не удалось отправить сообщение');
  }
}

export async function getStats(): Promise<StatsResponse> {
  try {
    const response = await axiosInstance.get<StatsResponse>(`${API_ENDPOINT}/stats`);
    return response.data;
  } catch (error) {
    console.error('Stats API Error:', error);
    throw new Error('Не удалось получить статистику');
  }
}
