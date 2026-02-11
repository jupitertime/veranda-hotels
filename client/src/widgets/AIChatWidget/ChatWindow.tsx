import { useState, useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import { sendChatMessage } from '../../shared/api/aiChatApi';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatWindowProps {
  onClose: () => void;
}

const SUGGESTED_QUESTIONS = [
  'Покажи недорогие варианты для семьи с детьми',
  'Какие объекты есть с бассейном в Европе?',
  'Посоветуй виллу на берегу моря до 100000 рублей',
  'Расскажи про апартаменты в Италии',
  'Найди объекты с 3 спальнями в Азии',
];

const QUICK_TAGS = [
  { emoji: '🔍', text: 'Найти', query: 'найди варианты' },
  { emoji: '💡', text: 'Посоветуй', query: 'посоветуй подходящий вариант' },
  { emoji: '💰', text: 'Недорого', query: 'покажи недорогие варианты' },
  { emoji: '🏖️', text: 'У моря', query: 'найди объекты у моря' },
  { emoji: '🏔️', text: 'В горах', query: 'покажи варианты в горах' },
  { emoji: '🇪🇺', text: 'Европа', query: 'какие объекты есть в Европе' },
  { emoji: '🏊', text: 'С бассейном', query: 'найди объекты с бассейном' },
  { emoji: '👨‍👩‍👧‍👦', text: 'Для семьи', query: 'подбери варианты для семьи с детьми' },
];

export default function ChatWindow({ onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        'Привет! 👋 Я AI-ассистент туристической платформы Veranda.\n\nПомогу вам найти идеальное жилье для отдыха! 🏖️\n\nУ нас более 50 объектов по всему миру — от уютных апартаментов до роскошных вилл.\n\nВыберите быстрый запрос ниже или задайте свой вопрос! 💬',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend || isLoading) return;

    // Скрываем подсказки после первого вопроса
    setShowSuggestions(false);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await sendChatMessage(textToSend, history);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(response.timestamp),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Извините, произошла ошибка. Попробуйте еще раз.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 w-96 h-[600px] bg-white dark:bg-surface-dark rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-blue-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">smart_toy</span>
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Ассистент</h3>
            <p className="text-xs text-white/80">Veranda Analytics</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/20 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {/* Suggested Questions */}
        {showSuggestions && messages.length === 1 && !isLoading && (
          <div className="space-y-2">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Популярные вопросы:
            </p>
            {SUGGESTED_QUESTIONS.map((question, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.preventDefault();
                  handleSend(question);
                }}
                className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-background-dark hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors text-sm"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-gray-500">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
            <span className="text-sm">AI думает...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {/* Quick Tags */}
        <div className="mb-3 flex flex-wrap gap-2">
          {QUICK_TAGS.map((tag, index) => (
            <button
              key={index}
              onClick={() => handleSend(tag.query)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 hover:from-primary/10 hover:to-blue-500/10 border border-gray-200 dark:border-gray-600 rounded-full text-xs font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <span>{tag.emoji}</span>
              <span className="text-gray-700 dark:text-gray-300">{tag.text}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Задайте вопрос..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="px-4 py-3 bg-gradient-to-br from-primary to-blue-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Нажмите Enter для отправки
        </p>
      </div>
    </div>
  );
}
