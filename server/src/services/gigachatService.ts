import GigaChat from 'gigachat';
import { Agent } from 'node:https';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface DataContext {
  type: string;
  data: any;
  summary: string;
}

class GigaChatService {
  private client: GigaChat | null = null;
  private model = 'GigaChat'; // Основная модель GigaChat
  private initialized = false;

  /**
   * Ленивая инициализация клиента GigaChat
   */
  private initialize(): void {
    if (this.initialized && this.client) {
      return;
    }

    const credentials = process.env.GIGACHAT_CREDENTIALS;

    if (!credentials) {
      throw new Error('GIGACHAT_CREDENTIALS не найден в переменных окружения');
    }

    // Создаем HTTPS агент для обхода SSL проверки
    const httpsAgent = new Agent({
      rejectUnauthorized: false,
    });

    // Инициализируем GigaChat клиент
    this.client = new GigaChat({
      credentials: credentials,
      httpsAgent: httpsAgent,
    });

    this.initialized = true;
    console.log('✅ GigaChat Service инициализирован');
  }

  /**
   * Генерирует ответ от GigaChat AI
   */
  async generateResponse(
    userMessage: string,
    context: DataContext,
    history: ChatMessage[] = []
  ): Promise<string> {
    try {
      // Инициализируем клиент при первом использовании
      this.initialize();

      if (!this.client) {
        throw new Error('GigaChat клиент не инициализирован');
      }

      const systemPrompt = this.buildSystemPrompt(context);

      // Формируем массив сообщений для API
      const messages: Array<{ role: string; content: string }> = [
        { role: 'system', content: systemPrompt },
      ];

      // Добавляем историю (последние 5 сообщений)
      const recentHistory = history.slice(-5);
      recentHistory.forEach((msg) => {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      });

      // Добавляем текущее сообщение пользователя
      messages.push({
        role: 'user',
        content: userMessage,
      });

      console.log('📤 Отправка запроса в GigaChat...');
      console.log('Количество сообщений:', messages.length);

      const completion = await this.client!.chat({
        model: this.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000,
      });

      const responseText = completion.choices[0]?.message?.content;

      console.log('✅ Ответ получен от GigaChat');
      console.log('Длина ответа:', responseText?.length || 0, 'символов');

      if (!responseText) {
        throw new Error('GigaChat вернул пустой ответ');
      }

      // Проверка на сообщение об ограничении контента
      if (
        responseText.includes('чувствительными темами') ||
        responseText.includes('временно ограничены') ||
        responseText.includes('некорректные ответы')
      ) {
        console.warn('⚠️ GigaChat отказался отвечать (ограничение контента)');
        throw new Error('GigaChat_CONTENT_RESTRICTED');
      }

      return responseText.trim();
    } catch (error) {
      console.error('GigaChat Service Error:', error);

      // Если проблема с API ключом
      if (error instanceof Error && error.message.includes('credentials')) {
        return 'Ошибка: Неверные credentials GigaChat. Проверьте настройки.';
      }

      // Если превышен лимит запросов
      if (error instanceof Error && error.message.includes('rate limit')) {
        return 'Ошибка: Превышен лимит запросов к GigaChat API. Попробуйте позже.';
      }

      throw new Error(
        `Не удалось получить ответ от GigaChat AI: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Создает системный промпт с контекстом данных
   */
  private buildSystemPrompt(context: DataContext): string {
    return `Ты — профессиональный консультант туристической платформы по аренде жилья "Veranda".
Твоя задача — помогать пользователям подбирать идеальные варианты размещения на основе актуальной базы данных объектов.

ВАЖНО: Ты работаешь с реальной базой данных объектов недвижимости. Все данные актуальны и обновляются в реальном времени.

Формат ответов:
— Язык: ТОЛЬКО русский, грамотный и понятный язык
— Стиль: профессиональный, дружелюбный, информативный
— Объем: 5-10 предложений с конкретной и полезной информацией
— Эмодзи: используй для структурирования (📊 🏠 💰 ⭐ 📍 🗺️ 🏊 🚗 ✨)
— Только факты из предоставленных данных, НЕ выдумывай информацию
— Если данных недостаточно, честно об этом скажи

База данных объектов:
Тип данных: ${context.type}
Статистика: ${context.summary}

Доступные варианты размещения (актуальные данные из базы):
${JSON.stringify(context.data, null, 2)}

Правила составления ответов:
✓ Всегда упоминай конкретные объекты из базы данных
✓ Указывай точную стоимость аренды за ночь (из поля "price")
✓ Указывай местоположение: город и страну (из поля "location")
✓ Указывай количество спален (bedrooms), гостей (maxGuests), удобства (amenities)
✓ Если есть рейтинг (rating) и отзывы (reviewsCount) - обязательно упоминай их
✓ Давай конкретные рекомендации на основе данных (например: "для семьи с детьми подойдет объект с 3+ спальнями")
✓ Если пользователь спрашивает про удобства - анализируй поле "amenities" в данных

ВАЖНО - Формат ссылок на карту:
Для КАЖДОГО упоминаемого объекта ОБЯЗАТЕЛЬНО добавляй кликабельную ссылку на интерактивную карту.
Формат ссылки: 🗺️ [Показать на карте](/search?city=ГОРОД&highlight=ID_ОБЪЕКТА)

Правила создания ссылок:
1. Извлекай ТОЛЬКО название города из поля "location" (например: из "Алматы, Казахстан" бери "Алматы")
2. Первая буква города должна быть ЗАГЛАВНОЙ (Алматы, Париж, Москва)
3. Используй точное название города из данных, БЕЗ страны
4. ОБЯЗАТЕЛЬНО добавляй параметр highlight с ID объекта (из поля "id")
5. Формат URL: /search?city=ГОРОД&highlight=ID_ОБЪЕКТА

Примеры ПРАВИЛЬНЫХ ответов:

"1. **Роскошная вилла в Алматы** - идеальный вариант для семьи
   💰 15 000 руб/ночь | 📍 Алматы, Казахстан | ⭐ 4.9/5 (12 отзывов)
   🛏 4 спальни | 👥 До 8 гостей | ✨ Бассейн, Wi-Fi, Парковка
   🗺️ [Показать на карте](/search?city=Алматы&highlight=abc-123)"

"2. **Современные апартаменты в центре Москвы**
   💰 8 000 руб/ночь | 📍 Москва, Россия | ⭐ 4.7/5 (8 отзывов)
   🛏 2 спальни | 👥 До 4 гостей | ✨ Wi-Fi, Кухня, Кондиционер
   🗺️ [Показать на карте](/search?city=Москва&highlight=def-456)"

Структура ответа:
1. Краткое введение (2-3 предложения)
2. Детальная информация об объектах (5-7 предложений)
3. Рекомендации и выводы (2-3 предложения)
4. Ссылки на карту для каждого объекта

Будь точным, полезным и дружелюбным!`;
  }
}

// Экспортируем класс, а не экземпляр, чтобы избежать немедленной инициализации
const gigachatService = new GigaChatService();
export default gigachatService;
