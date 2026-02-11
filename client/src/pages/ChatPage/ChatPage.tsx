import React, { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import {
  getChatsThunk,
  getMessagesThunk,
  createMessageThunk,
  getUnreadCountThunk,
  setCurrentChat,
} from '@/entities/message';
import { toast } from 'react-toastify';

export default function ChatPage() {
  const dispatch = useAppDispatch();
  const { chats, messages, currentChatUserId, loading, sending, unreadCount } = useAppSelector(
    (state) => state.message
  );
  const { user } = useAppSelector((state) => state.user);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const serverUrl = import.meta.env.VITE_API || 'http://localhost:4000';
  

  const getAvatarUrl = (avatarPath: string | undefined) => {
  if (!avatarPath) return null;
  
  // Если аватар уже полный URL
  if (avatarPath.startsWith('http') || avatarPath.startsWith('https') || avatarPath.startsWith('//')) {
    return avatarPath;
  }
  
  // Если путь начинается с /, значит это путь от корня сервера
  if (avatarPath.startsWith('/')) {
    return `${serverUrl}${avatarPath}`;
  }
  
  // Если путь не начинается с /, добавляем /
  return `${serverUrl}/${avatarPath}`;
};
  useEffect(() => {
    if (user?.id) {
      dispatch(getChatsThunk());
      dispatch(getUnreadCountThunk());
    }
  }, [dispatch, user?.id]);

  useEffect(() => {
    if (currentChatUserId && user?.id) {
      dispatch(getMessagesThunk({ userId: currentChatUserId }));
    }
  }, [dispatch, currentChatUserId, user?.id]);

  // Обработка установки чата из URL или из другой страницы
  useEffect(() => {
    // Если чат был установлен, но сообщения еще не загружены
    if (currentChatUserId && !messages[currentChatUserId] && !loading) {
      dispatch(getMessagesThunk({ userId: currentChatUserId }));
    }
  }, [currentChatUserId, messages, loading, dispatch]);

  useEffect(() => {
    // Автопрокрутка к последнему сообщению
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentChatUserId]);

  const handleChatSelect = (userId: string) => {
    dispatch(setCurrentChat(userId));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !currentChatUserId || sending) return;

    try {
      await dispatch(
        createMessageThunk({
          receiver_id: currentChatUserId,
          message: messageText.trim(),
        })
      ).unwrap();
      setMessageText('');
      // Обновляем список чатов после отправки
      dispatch(getChatsThunk());
      dispatch(getUnreadCountThunk());
    } catch (error) {
      toast.error('Не удалось отправить сообщение');
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'только что';
    if (minutes < 60) return `${minutes} мин назад`;
    if (hours < 24) return `${hours} ч назад`;
    if (days < 7) return `${days} дн назад`;
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };
  

  const currentMessages = currentChatUserId ? messages[currentChatUserId] || [] : [];
  const currentChat = chats.find((chat) => chat.user.id === currentChatUserId);

  

  return (
    <div className="flex h-[calc(100vh-200px)] bg-white dark:bg-background-dark rounded-lg shadow-lg overflow-hidden">
      {/* Список чатов */}
      <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Чаты</h2>
          {unreadCount > 0 && (
            <span className="text-sm text-primary font-medium">
              Непрочитанных: {unreadCount}
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading && chats.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              Загрузка...
            </div>
          ) : chats.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              Нет активных чатов
            </div>
          ) : (
            chats.map((chat) => (
              <button
                key={chat.user.id}
                onClick={() => handleChatSelect(chat.user.id)}
                className={`w-full p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-surface-dark transition-colors text-left ${
                  currentChatUserId === chat.user.id
                    ? 'bg-primary/10 border-l-4 border-l-primary dark:bg-primary/20'
                    : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-semibold flex-shrink-0"
                    style={{
                      backgroundImage: chat.user.avatar
                        ? `url(${getAvatarUrl(chat.user.avatar)})`
                        : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {!chat.user.avatar && (
                      <span className="material-symbols-outlined text-white text-xl">
                        person
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`font-semibold truncate ${
                          currentChatUserId === chat.user.id
                            ? 'text-primary dark:text-white'
                            : 'text-gray-900 dark:text-black'
                        }`}
                      >
                        {chat.user.username}
                      </h3>
                      {chat.unreadCount > 0 && (
                        <span className="bg-primary text-white text-xs font-bold rounded-full px-2 py-0.5">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm truncate ${
                        currentChatUserId === chat.user.id
                          ? 'text-gray-700 dark:text-gray-300'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {chat.lastMessage.message}
                    </p>
                    <p
                      className={`text-xs mt-1 ${
                        currentChatUserId === chat.user.id
                          ? 'text-gray-600 dark:text-gray-400'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {formatTime(chat.lastMessage.created_at)}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Окно сообщений */}
      <div className="flex-1 flex flex-col">
        {currentChatUserId ? (
          <>
            {/* Заголовок чата */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-semibold flex-shrink-0"
                style={{
                  backgroundImage: currentChat?.user.avatar
                    ? `url(${getAvatarUrl(currentChat.user.avatar)})`
                    : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {!currentChat?.user.avatar && (
                  <span className="material-symbols-outlined text-white text-lg">person</span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {currentChat?.user.username}
                </h3>
                {currentChat?.property && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {currentChat.property.title}
                  </p>
                )}
              </div>
            </div>

            {/* Сообщения */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading ? (
                <div className="text-center text-gray-500">Загрузка сообщений...</div>
              ) : currentMessages.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400">
                  Нет сообщений. Начните переписку!
                </div>
              ) : (
                currentMessages.map((msg) => {
                  const isMyMessage = msg.sender_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg px-4 py-2 ${
                          isMyMessage
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 dark:bg-surface-dark text-gray-900 dark:text-white'
                        }`}
                      >
                        <p className="text-sm">{msg.message}</p>
                        <p
                          className={`text-xs mt-1 ${
                            isMyMessage ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Поле ввода */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Введите сообщение..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-surface-dark text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={!messageText.trim() || sending}
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {sending ? 'Отправка...' : 'Отправить'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            Выберите чат для начала переписки
          </div>
        )}
      </div>
    </div>
  );
}

