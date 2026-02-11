import { ApiResponse } from '../types';

/**
 * Собирает единый формат ответа от сервера.
 * Все API ответы унифицированы через эту функцию.
 * 
 * @template T - тип данных, возвращаемых сервером
 * @param statusCode - HTTP статус код ответа
 * @param message - текстовое сообщение, описывающее статус ответа
 * @param data - данные, которые сервер возвращает клиенту (по умолчанию null)
 * @param error - объект с ошибкой, если она возникла (по умолчанию null)
 * @returns Объект ответа унифицированного формата
 * 
 * @example
 * // Успешный ответ с данными
 * formatResponse(200, 'User found', { id: 1, name: 'John' })
 * 
 * @example
 * // Ответ с ошибкой
 * formatResponse(404, 'User not found', null, 'User with id 999 does not exist')
 */
function formatResponse<T = unknown>(
  statusCode: number,
  message: string,
  data: T | null = null,
  error: unknown = null
): ApiResponse<T> {
  return {
    statusCode,
    message,
    data,
    error,
  };
}

export default formatResponse;

