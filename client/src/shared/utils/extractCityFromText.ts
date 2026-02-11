// Утилита для извлечения названия города из текста
// Использует список городов из cityCoordinates для распознавания

import { cityCoordinates } from './cityCoordinates';

/**
 * Извлекает название города из текста
 * @param text - текст для поиска города
 * @returns название города с первой заглавной буквой или null
 */
export function extractCityFromText(text: string): string | null {
  if (!text || typeof text !== 'string') return null;

  const lowerText = text.toLowerCase().trim();
  
  // Список всех городов из cityCoordinates
  const cities = Object.keys(cityCoordinates);
  
  // Ищем город в тексте
  // Сначала проверяем точные совпадения, потом частичные
  for (const city of cities) {
    // Точное совпадение (город сам по себе или с пробелами)
    const exactMatch = new RegExp(`^${city}$|\\b${city}\\b`, 'i');
    if (exactMatch.test(lowerText)) {
      // Возвращаем город с первой заглавной буквой
      return capitalizeCityName(city);
    }
  }
  
  return null;
}

/**
 * Преобразует название города к формату с первой заглавной буквой
 * @param cityName - название города в нижнем регистре
 * @returns название города с первой заглавной буквой
 */
function capitalizeCityName(cityName: string): string {
  // Маппинг нормализованных названий к правильным вариантам
  const cityMapping: Record<string, string> = {
    'алмата': 'Алматы',
    'алматы': 'Алматы',
    'астана': 'Астана',
    'нур-султан': 'Астана',
    'москва': 'Москва',
    'москве': 'Москва',
    'санкт-петербург': 'Санкт-Петербург',
    'спб': 'Санкт-Петербург',
    'питер': 'Санкт-Петербург',
    'ленинград': 'Санкт-Петербург',
    // Добавим основные города
    'париж': 'Париж',
    'лондон': 'Лондон',
    'дубай': 'Дубай',
    'пхукет': 'Пхукет',
    'бали': 'Бали',
  };
  
  // Проверяем маппинг
  if (cityMapping[cityName]) {
    return cityMapping[cityName];
  }
  
  // Для названий с дефисом (нью-йорк) делаем каждое слово с заглавной
  if (cityName.includes('-')) {
    return cityName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  }
  
  // Для обычных названий просто первая буква заглавная
  return cityName.charAt(0).toUpperCase() + cityName.slice(1);
}

/**
 * Проверяет, упоминается ли город в тексте
 * @param text - текст для проверки
 * @returns true если город найден, false иначе
 */
export function hasCityInText(text: string): boolean {
  return extractCityFromText(text) !== null;
}

