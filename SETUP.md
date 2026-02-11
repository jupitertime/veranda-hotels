# Инструкция по настройке проекта

## Первоначальная настройка

### 1. Установка зависимостей

```bash
# Установка зависимостей для клиента
cd client
npm install

# Установка зависимостей для сервера
cd ../server
npm install
```

### 2. Настройка переменных окружения

#### Client (.env)

Скопируйте файл-пример и настройте под себя:

```bash
cd client
cp .env.example .env
```

Откройте `client/.env` и укажите:
- **VITE_API** - URL вашего backend API (порт должен совпадать с PORT в server/.env)
  - Если сервер на порту 3001: `http://localhost:3001/api`
  - Если сервер на порту 4000: `http://localhost:4000/api`
- **VITE_MAPBOX_TOKEN** - ваш токен Mapbox (получить на https://www.mapbox.com/)

#### Server (.env)

Скопируйте файл-пример и настройте под себя:

```bash
cd server
cp .env.example .env
```

Откройте `server/.env` и укажите:
- **DB** - строка подключения к PostgreSQL
- **PORT** - свободный порт для сервера (например, 3001 или 4000)
- **ACCESS_TOKEN_SECRET** и **REFRESH_TOKEN_SECRET** - секретные ключи для JWT
- **GIGACHAT_CREDENTIALS** - креды GigaChat (опционально)

### 3. Настройка базы данных

```bash
cd server

# Создать базу данных
npx sequelize-cli db:create

# Применить миграции
npx sequelize-cli db:migrate

# Загрузить тестовые данные (опционально)
npx sequelize-cli db:seed:all
```

### 4. Запуск проекта

В двух терминалах запустите:

```bash
# Терминал 1 - Server
cd server
npm run dev

# Терминал 2 - Client
cd client
npm run dev
```

## Важно!

- **Файлы `.env` не коммитятся в git** - у каждого разработчика свои настройки
- **Порты клиента и сервера должны совпадать** - если сервер на 4000, укажите `VITE_API=http://localhost:4000/api`
- **Не забудьте создать базу данных** перед запуском миграций

## Проблемы?

### Порт уже занят

Если порт 3001 занят, измените в обоих файлах:
1. `server/.env` → `PORT=4000` (или другой свободный порт)
2. `client/.env` → `VITE_API=http://localhost:4000/api`

### Ошибка подключения к БД

Проверьте:
1. PostgreSQL запущен
2. База данных AIRBNB создана (`npx sequelize-cli db:create`)
3. Правильные креды в `server/.env`
