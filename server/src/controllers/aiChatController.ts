import { Request, Response } from 'express';
import simpleAiService from '../services/simpleAiService';
import gigachatService from '../services/gigachatService';
import propertyDataService from '../services/propertyDataService';
import dataAnalyzerService from '../services/dataAnalyzerService';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  message: string;
  history?: ChatMessage[];
  useGigaChat?: boolean; // Опциональный флаг для принудительного использования GigaChat AI
}

class AIChatController {
  chat = async (req: Request, res: Response): Promise<void> => {
    try {
      const { message, history = [], useGigaChat = false }: ChatRequest = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Сообщение обязательно' });
        return;
      }

      let response: string;

      console.log('📩 Получено сообщение:', message);
      console.log('🤖 shouldUseGigaChat:', this.shouldUseGigaChat(message));

      // Если явно запрошен GigaChat или запрос требует генерации текста
      if (useGigaChat || this.shouldUseGigaChat(message)) {
        console.log('🚀 Активация GigaChat AI...');
        try {
          // Получаем данные из PostgreSQL БД
          const properties = await propertyDataService.getAllProperties();
          const formattedData = propertyDataService.formatPropertiesForAI(properties);
          const summary = await propertyDataService.getStatsSummary();

          // Используем GigaChat для умной генерации ответов
          response = await gigachatService.generateResponse(
            message,
            {
              type: 'property_search',
              summary: summary,
              data: formattedData.slice(0, 30), // Передаем первые 30 для более полного контекста
            },
            history
          );
          console.log('✅ Ответ сгенерирован через GigaChat AI');
        } catch (gigachatError) {
          // Если GigaChat недоступен, fallback на простой сервис
          console.warn('⚠️ GigaChat недоступен, используем SimpleAiService');
          response = await simpleAiService.generateResponse(message, history);
        }
      } else {
        // Используем простой AI сервис с данными из БД для быстрых ответов
        response = await simpleAiService.generateResponse(message, history);
      }

      res.json({
        response,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('AI Chat Error:', error);
      res.status(500).json({
        error: 'Произошла ошибка при обработке запроса',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Определяет, нужно ли использовать GigaChat AI для данного запроса
   *
   * GigaChat используется только для:
   * - Сложных запросов с детальной информацией
   * - Сравнений и рекомендаций
   * - Запросов, требующих развернутого ответа
   *
   * SimpleAI используется для:
   * - Поиска по городам/странам
   * - Фильтрации по параметрам (цена, удобства)
   * - Быстрых запросов
   */
  private shouldUseGigaChat(message: string): boolean {
    const lowerMsg = message.toLowerCase().trim();

    // Простые фильтры, которые всегда обрабатывает SimpleAI
    const simpleFilters = [
      'найди', 'покажи', 'какие', 'где', 'есть ли',
      'в европе', 'в азии', 'в америке', 'в африке',
      'у моря', 'в горах', 'с бассейном',
      'недорог', 'дешев', 'дорог',
      'вилл', 'апартамент', 'дом',
      'спальн', 'гост'
    ];

    // Если запрос содержит простые фильтры - используем SimpleAI
    if (simpleFilters.some(filter => lowerMsg.includes(filter))) {
      return false;
    }

    // Если это простой запрос (1-2 слова) - используем SimpleAI для быстроты
    const wordCount = lowerMsg.split(/\s+/).length;
    if (wordCount <= 2) {
      return false; // Простые запросы типа "Алматы", "Москва" через SimpleAI
    }

    // Ключевые слова, требующие развернутый ответ через GigaChat AI
    const gigachatKeywords = [
      'опиши подробно',
      'расскажи',
      'что думаешь',
      'посоветуй',
      'посоветуешь',
      'порекомендуй',
      'рекомендуешь',
      'рекомендации',
      'лучше выбрать',
      'какой выбрать',
      'что выбрать',
      'сравни',
      'чем отличается',
      'подробнее о',
      'детально',
      'помоги выбрать',
      'объясни',
      'как выбрать',
      'что лучше',
      'какой лучше',
    ];

    return gigachatKeywords.some(keyword => lowerMsg.includes(keyword));
  }

  getStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await dataAnalyzerService.getGeneralStats();
      res.json(stats);
    } catch (error) {
      console.error('Stats Error:', error);
      res.status(500).json({
        error: 'Не удалось получить статистику',
      });
    }
  }
}

export default new AIChatController();
