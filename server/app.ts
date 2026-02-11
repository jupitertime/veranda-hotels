import 'dotenv/config';
import express, { Express, Request, Response } from 'express';
import path from 'path';
import serverConfig from './src/config/serverConfig';
import apiRouter from './src/routes/api.router';

/**
 * Создание экземпляра Express приложения
 */
const app: Express = express();

/**
 * Определение порта сервера
 * Берётся из переменных окружения или используется 4000 по умолчанию
 */
const PORT: number = parseInt(process.env.PORT || '4000', 10);

/**
 * Применение конфигурации сервера
 * Включает CORS, парсеры, статику, логирование и т.д.
 */
serverConfig(app);

/**
 * Подключение основных маршрутов API
 */
app.use('/api', apiRouter);

/**
 * Обработка SPA маршрутов
 * Все неизвестные маршруты перенаправляются на index.html
 * для поддержки клиентского роутинга (React Router, Vue Router и т.д.)
 */
/**
 * Запуск сервера
 */
app.listen(PORT, (): void => {
  console.log(`🚀 Server started at http://localhost:${PORT}`);
});

export default app;
