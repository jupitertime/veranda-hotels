# Veranda Hotels - Платформа для аренды жилья

Современная платформа для аренды недвижимости с полным функционалом бронирования, поиска, отзывов и AI-консультантом.

## 🚀 Стек технологий

### Frontend
- **React 19.2.0** - современная библиотека для UI
- **React Router 7.11.0** - декларативная маршрутизация
- **Redux Toolkit 2.11.2** - управление состоянием приложения
- **Axios 1.13.2** - HTTP-клиент с interceptors
- **Tailwind CSS 4.1.18** - utility-first CSS framework
- **Bootstrap 5.3.8** - дополнительный UI framework
- **Mapbox GL 2.15.0** - интерактивные карты
- **React Map GL 7.1.7** - React компоненты для карт
- **React Admin 5.13.4** - административная панель
- **React Toastify 11.0.5** - уведомления
- **Lucide React 0.562.0** - иконки
- **Vite 7.2.4** - быстрый сборщик и dev-сервер
- **TypeScript 5.9.3** - типизация
- **ESLint 9** - линтинг и проверка кода

### Backend
- **Node.js + Express 5.2.1** - серверный фреймворк
- **PostgreSQL + Sequelize 6.37.7** - база данных и ORM
- **JWT (jsonwebtoken 9.0.3)** - токены для аутентификации
- **bcrypt 6.0.0** - хеширование паролей
- **Multer 2.0.2** - загрузка файлов (фото недвижимости)
- **GigaChat 0.0.18** - AI-консультант для помощи пользователям
- **Express Validator 7.3.1** - валидация данных
- **Morgan 1.10.1** - логирование HTTP запросов
- **Cookie-parser 1.4.7** - работа с cookies
- **CORS 2.8.5** - Cross-Origin Resource Sharing
- **TypeScript 5.9.3** - типизация
- **TSX 4.21.0** - запуск TypeScript файлов

## 📋 Реализованный функционал

### Аутентификация и безопасность
- ✅ Регистрация пользователей с валидацией
- ✅ Авторизация с JWT токенами (access + refresh)
- ✅ Автоматическое обновление токенов через axios interceptors
- ✅ Refresh токены в httpOnly cookies (защита от XSS)
- ✅ Выход из системы с очисткой cookies
- ✅ AuthGuard и PublicGuard для защиты роутов
- ✅ Middleware для проверки владения ресурсами
- ✅ Роли пользователей (user, admin)

### Управление недвижимостью
- ✅ Просмотр каталога недвижимости с пагинацией
- ✅ Детальная страница объекта с фото, описанием, удобствами
- ✅ Создание объявлений о недвижимости
- ✅ Редактирование своих объявлений
- ✅ Загрузка множественных фотографий
- ✅ Модерация объявлений администратором
- ✅ Статистика просмотров и бронирований
- ✅ Поиск по городам и странам
- ✅ Фильтрация по цене, количеству спален, удобствам
- ✅ Интерактивная карта с отображением объектов
- ✅ Подсветка объектов на карте при поиске

### Бронирование
- ✅ Просмотр доступных дат для бронирования
- ✅ Создание бронирования с выбором дат
- ✅ Просмотр своих бронирований
- ✅ Управление бронированиями (отмена, изменение статуса)
- ✅ История бронирований
- ✅ Уведомления о новых бронированиях

### Избранное
- ✅ Добавление объектов в избранное
- ✅ Удаление из избранного
- ✅ Просмотр списка избранных объектов

### Отзывы и рейтинги
- ✅ Просмотр отзывов о недвижимости
- ✅ Написание отзывов после бронирования
- ✅ Рейтинговая система (звезды)
- ✅ Статистика отзывов
- ✅ Просмотр своих отзывов
- ✅ Редактирование своих отзывов

### Сообщения и чат
- ✅ Система сообщений между пользователями
- ✅ Чат с владельцами недвижимости
- ✅ Уведомления о новых сообщениях
- ✅ AI-чат консультант на базе GigaChat
- ✅ Умные рекомендации от AI на основе базы данных

### Уведомления
- ✅ Система уведомлений в реальном времени
- ✅ Уведомления о бронированиях
- ✅ Уведомления о сообщениях
- ✅ Уведомления о новых отзывах

### Административная панель
- ✅ React Admin для управления контентом
- ✅ Управление пользователями
- ✅ Модерация недвижимости
- ✅ Управление бронированиями
- ✅ Статистика платформы

### UI/UX
- ✅ Современный, красивый UI с Tailwind CSS v4
- ✅ Полностью адаптивный дизайн (mobile-first)
- ✅ Интерактивные карты Mapbox
- ✅ Интерактивные формы с валидацией в реальном времени
- ✅ Loading состояния для всех асинхронных операций
- ✅ Уведомления об ошибках и успешных операциях (Toastify)
- ✅ Плавные анимации и переходы
- ✅ Поиск с фильтрами и картой
- ✅ Красивая галерея фотографий

### Архитектура
- ✅ Feature-Sliced Design на фронтенде
- ✅ MVC паттерн на бэкенде
- ✅ Разделение на слои (entities, features, pages, widgets, shared)
- ✅ API классы для инкапсуляции запросов
- ✅ Централизованная обработка ошибок
- ✅ Унифицированный формат ответов API
- ✅ Redux Toolkit для управления состоянием

## 🛠️ Установка и запуск

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd Final-project-airbnb
```

### 2. Настройка переменных окружения

#### Сервер (server/.env)
Создайте файл `.env` в папке `server` на основе `env.example`:

```env
# Сервер
PORT=4000
NODE_ENV=development

# URL клиента (для CORS)
CLIENT_URL=http://localhost:5173

# База данных PostgreSQL
DB=postgresql://username:password@localhost:5432/airbnb

# JWT секретные ключи (измените в production!)
ACCESS_TOKEN_SECRET=your_secret_access_token_key_change_in_production
REFRESH_TOKEN_SECRET=your_secret_refresh_token_key_change_in_production

# GigaChat AI (опционально)
# Получите credentials на https://developers.sber.ru/ru/products/gigachat
GIGACHAT_CREDENTIALS=your_gigachat_credentials_here
```

> **⚠️ Важно:** 
> - В production обязательно смените секретные ключи на длинные случайные строки!
> - GIGACHAT_CREDENTIALS опционален - без него AI-чат будет использовать простой сервис

#### Клиент (client/.env)
Создайте файл `.env` в папке `client`:

```env
# API сервера
VITE_API=http://localhost:4000/api

# Mapbox токен для карт (получите на https://www.mapbox.com/)
VITE_MAPBOX_TOKEN=your_mapbox_token_here
```

### 3. Установка зависимостей

#### Сервер
```bash
cd server
npm install
```

#### Клиент
```bash
cd client
npm install
```

### 4. Настройка базы данных

```bash
cd server

# Полностью пересоздать базу данных (удалить, создать, мигрировать, заполнить данными)
npm run reset

# Или пошагово:
# Создать базу данных
npx sequelize-cli db:create

# Запустить миграции
npx sequelize-cli db:migrate

# Загрузить тестовые данные (опционально)
npx sequelize-cli db:seed:all
```

### 5. Запуск приложения

#### Запуск сервера (в одном терминале)
```bash
cd server
npm run dev
# Сервер запустится на http://localhost:4000
```

#### Запуск клиента (в другом терминале)
```bash
cd client
npm run dev
# Клиент запустится на http://localhost:5173
```

## 📁 Структура проекта

### Client (Frontend) - Feature-Sliced Design
```
client/src/
├── admin/              # Административная панель
│   ├── AdminApp.tsx
│   └── dataProvider.ts
├── app/                # Инициализация приложения
│   ├── App.tsx
│   ├── Layout/         # Общий layout
│   ├── routing/        # Роутинг и guards
│   └── store/          # Redux store
├── components/         # Переиспользуемые компоненты
│   └── searchBar.tsx
├── entities/           # Бизнес-сущности
│   ├── amenity/       # Удобства
│   ├── booking/       # Бронирования
│   ├── favorite/      # Избранное
│   ├── message/       # Сообщения
│   ├── notification/  # Уведомления
│   ├── property/      # Недвижимость
│   ├── review/        # Отзывы
│   └── user/          # Пользователи
├── features/          # Функциональные возможности
│   ├── ReviewForm/
│   ├── SignInForm/
│   └── SignUpForm/
├── pages/             # Страницы приложения
│   ├── AuthPage/
│   ├── BookingsPage/
│   ├── ChatPage/
│   ├── CreateProperty/
│   ├── FavoritesPage/
│   ├── MainPage/
│   ├── MyReviewsPage/
│   ├── NotificationsPage/
│   ├── ProfilePage/
│   ├── PropertyDetailPage/
│   ├── PropertySearchPage/
│   └── WriteReviewPage/
├── shared/            # Общие ресурсы
│   ├── api/          # API клиенты
│   ├── consts/       # Константы
│   ├── enums/        # Перечисления
│   ├── hooks/        # Хуки
│   ├── lib/          # Библиотеки
│   ├── types/        # Типы
│   ├── ui/           # UI компоненты
│   └── utils/        # Утилиты
└── widgets/          # Виджеты
    ├── AIChatWidget/
    ├── Header/
    └── PropertyReviews/
```

### Server (Backend) - MVC Pattern
```
server/src/
├── config/            # Конфигурации
│   ├── cookieConfig.ts
│   ├── jwtConfig.ts
│   ├── propertyUploadConfig.ts
│   ├── serverConfig.ts
│   └── uploadConfig.ts
├── controllers/       # Контроллеры
│   ├── AdminUser.controller.ts
│   ├── aiChatController.ts
│   ├── amenity.controller.ts
│   ├── booking.controller.ts
│   ├── favorite.controller.ts
│   ├── location.controller.ts
│   ├── message.controller.ts
│   ├── properties.controller.ts
│   ├── review.controller.ts
│   └── User.controller.ts
├── db/                # База данных
│   ├── config/        # Конфигурация Sequelize
│   ├── migrations/    # Миграции
│   ├── models/        # Модели Sequelize
│   └── seeders/       # Сидеры (тестовые данные)
├── middlewares/       # Middleware
│   ├── auth.js
│   ├── removeHeader.ts
│   ├── requireAdmin.ts
│   └── verifyTokens.ts
├── routes/            # Маршруты
│   ├── admin.routes.ts
│   ├── aiChatRoutes.ts
│   ├── amenity.routes.ts
│   ├── api.router.ts
│   ├── auth.router.ts
│   ├── booking.routes.ts
│   ├── favorite.routes.ts
│   ├── location.routes.ts
│   ├── message.routes.ts
│   ├── notifications.routes.ts
│   ├── properties.route.ts
│   └── review.routes.ts
├── services/          # Бизнес-логика
│   ├── booking.service.ts
│   ├── dataAnalyzerService.ts
│   ├── gigachatService.ts
│   ├── properties.services.ts
│   ├── propertyDataService.ts
│   ├── simpleAiService.ts
│   └── User.service.ts
├── types/             # TypeScript типы
└── utils/             # Утилиты
    ├── cityMapping.ts
    ├── formatResponse.ts
    └── generateTokens.ts
```

## 🔑 Основные возможности

### Поиск и фильтрация
- Поиск по городам и странам
- Фильтрация по цене, количеству спален, удобствам
- Интерактивная карта с отображением объектов
- Подсветка объектов на карте при поиске
- Сортировка результатов

### AI-консультант
- Умный чат-бот на базе GigaChat
- Рекомендации на основе базы данных недвижимости
- Анализ запросов и подбор подходящих вариантов
- Fallback на простой сервис при недоступности GigaChat

### Бронирование
- Календарь доступных дат
- Создание бронирований
- Управление бронированиями
- Уведомления о бронированиях

### Социальные функции
- Система отзывов и рейтингов
- Избранное
- Сообщения между пользователями
- Уведомления в реальном времени

## 🐛 Устранение проблем

### База данных не подключается
1. Убедитесь, что PostgreSQL установлен и запущен
   ```bash
   # Windows
   net start postgresql-x64-[version]
   
   # Linux/Mac
   sudo service postgresql start
   ```
2. Проверьте правильность данных в `server/.env` файле
3. Создайте базу данных:
   ```bash
   cd server
   npm run reset
   ```

### CORS ошибки
1. Убедитесь, что в `server/.env` правильно указан `CLIENT_URL`
2. Проверьте, что сервер и клиент запущены на правильных портах
3. Очистите кэш браузера

### Токены не обновляются
1. Проверьте, что cookies разрешены в браузере
2. Убедитесь, что `withCredentials: true` в axios
3. Проверьте, что refresh token не истек
4. Проверьте консоль браузера на наличие ошибок

### Фотографии не загружаются
1. Убедитесь, что папка `server/src/uploads/` существует
2. Проверьте права на запись в папку
3. Проверьте размер файла (ограничения в конфиге)
4. Убедитесь, что `VITE_API` правильно настроен в `client/.env`

### Карта не отображается
1. Проверьте, что `VITE_MAPBOX_TOKEN` установлен в `client/.env`
2. Убедитесь, что токен валидный и активный
3. Проверьте консоль браузера на ошибки Mapbox

### AI-чат не работает
1. **GigaChat опционален** - без него используется простой сервис
2. Если хотите использовать GigaChat:
   - Получите credentials на https://developers.sber.ru/ru/products/gigachat
   - Добавьте `GIGACHAT_CREDENTIALS` в `server/.env`
3. Проверьте логи сервера на наличие ошибок

### Ошибка "Module not found"
1. Удалите `node_modules` и `package-lock.json`
2. Выполните `npm install` заново
3. Убедитесь, что используется правильная версия Node.js (v18+)

### Сервер не запускается
1. Проверьте, что порт 4000 не занят другим процессом
2. Убедитесь, что все переменные окружения установлены
3. Проверьте логи на наличие ошибок

### Миграции не применяются
1. Убедитесь, что база данных существует
2. Проверьте подключение к БД
3. Попробуйте откатить и применить заново:
   ```bash
   npx sequelize db:migrate:undo:all
   npm run reset
   ```

## 💻 Системные требования

### Для разработки
- **Node.js:** v18.0.0 или выше
- **npm:** v9.0.0 или выше
- **PostgreSQL:** v14.0 или выше
- **Git:** для клонирования репозитория

### Рекомендуемые расширения VSCode
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- PostgreSQL (для работы с БД)
- TypeScript и JavaScript Language Features

## 🔗 Полезные ссылки

### Документация технологий
- [React 19 Documentation](https://react.dev/)
- [React Router 7](https://reactrouter.com/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [Express.js](https://expressjs.com/)
- [Sequelize ORM](https://sequelize.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/)
- [JWT.io](https://jwt.io/)
- [GigaChat API](https://developers.sber.ru/ru/products/gigachat)

### Архитектурные паттерны
- [Feature-Sliced Design](https://feature-sliced.design/)
- [MVC Pattern](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93controller)

## 📊 Статистика проекта

- **Версия:** 1.0.0
- **Язык:** TypeScript
- **Архитектура:** Feature-Sliced Design (Frontend) + MVC (Backend)
- **База данных:** PostgreSQL с Sequelize ORM
- **Аутентификация:** JWT (Access + Refresh tokens)
- **AI:** GigaChat (опционально)

## 📝 Скрипты

### Сервер
- `npm run dev` - запуск в режиме разработки с hot reload
- `npm run reset` - полный сброс БД (удалить, создать, мигрировать, заполнить)
- `npm run drop` - удалить базу данных

### Клиент
- `npm run dev` - запуск dev-сервера
- `npm run build` - сборка для production
- `npm run preview` - предпросмотр production сборки
- `npm run lint` - проверка кода линтером

## 🎯 Особенности реализации

### Ленивая инициализация GigaChat
GigaChat сервис использует ленивую инициализацию - клиент создается только при первом использовании, что позволяет серверу запускаться даже без `GIGACHAT_CREDENTIALS`.

### Централизованная обработка ошибок
Axios interceptors автоматически:
- Добавляют токены в заголовки
- Обновляют истекшие токены
- Редиректят на вход при неудаче
- Обрабатывают сетевые ошибки

### Загрузка файлов
- Multer для обработки multipart/form-data
- Проверка типов и размеров файлов
- Безопасное хранение в uploads/
- Поддержка множественных фотографий

### Интерактивные карты
- Mapbox GL для отображения карт
- Отображение объектов на карте
- Подсветка при поиске
- Интеграция с поиском и фильтрами

---

**Разработано как учебный проект** 🎓

