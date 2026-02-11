# Production stage
FROM node:22.0.0-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем файлы зависимостей
COPY package*.json ./

# Устанавливаем зависимости (включая tsx для запуска TypeScript)
RUN npm ci

# Копируем исходный код
COPY . .

# Создаем папку для загрузок
RUN mkdir -p src/uploads

# Открываем порт (используется 4000 по умолчанию)
EXPOSE 4000

# Запускаем приложение через tsx (TypeScript без компиляции)
CMD ["npx", "tsx", "app.ts"]
