import { useNavigate } from 'react-router';
import { extractCityFromText } from '../../shared/utils/extractCityFromText';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const navigate = useNavigate();

  // Извлекаем город из сообщения (только для сообщений от AI)
  const city = !isUser ? extractCityFromText(message.content) : null;

  // Обработчик клика на кнопку "Показать на карте"
  const handleShowOnMap = () => {
    if (city) {
      navigate(`/search?city=${encodeURIComponent(city)}`);
    }
  };

  // Функция для парсинга контента и создания кликабельных ссылок
  const renderContent = (content: string) => {
    // Регулярное выражение для поиска markdown-ссылок [текст](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;
    let keyCounter = 0;

    while ((match = linkRegex.exec(content)) !== null) {
      // Добавляем текст до ссылки
      if (match.index > lastIndex) {
        const textPart = content.substring(lastIndex, match.index);
        parts.push(<span key={`text-${keyCounter++}`}>{textPart}</span>);
      }

      const linkText = match[1];
      const linkUrl = match[2];

      // Создаем кликабельную ссылку
      // Если ссылка внутренняя (начинается с /), открываем в том же окне
      // Если внешняя (http/https), открываем в новой вкладке
      const isExternal = linkUrl.startsWith('http://') || linkUrl.startsWith('https://');

      parts.push(
        <a
          key={`link-${keyCounter++}`}
          href={linkUrl}
          target={isExternal ? '_blank' : '_self'}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className={`underline font-semibold hover:opacity-80 ${
            isUser ? 'text-white' : 'text-primary'
          }`}
        >
          {linkText}
        </a>
      );

      lastIndex = match.index + match[0].length;
    }

    // Добавляем оставшийся текст
    if (lastIndex < content.length) {
      const textPart = content.substring(lastIndex);
      parts.push(<span key={`text-${keyCounter++}`}>{textPart}</span>);
    }

    return parts.length > 0 ? <>{parts}</> : content;
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-br from-primary to-blue-600 text-white'
            : 'bg-gray-100 dark:bg-background-dark text-gray-900 dark:text-gray-100'
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-lg text-primary">
              smart_toy
            </span>
            <span className="text-xs font-semibold text-primary">AI Assistant</span>
          </div>
        )}
        <div className="text-sm whitespace-pre-wrap break-words">
          {renderContent(message.content)}
        </div>
        
        {/* Кнопка "Показать на карте" - только для AI сообщений с упоминанием города */}
        {!isUser && city && (
          <button
            onClick={handleShowOnMap}
            className="mt-3 w-full px-4 py-2 bg-primary/10 hover:bg-primary/20 dark:bg-primary/20 dark:hover:bg-primary/30 text-primary rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 border border-primary/20"
          >
            <span className="material-symbols-outlined text-base">map</span>
            Показать на карте: {city}
          </button>
        )}
        
        <p
          className={`text-xs mt-2 ${
            isUser ? 'text-white/70' : 'text-gray-500'
          }`}
        >
          {new Date(message.timestamp).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  );
}
