import multer, { FileFilterCallback, StorageEngine } from 'multer';
import path from 'path';
import { Request } from 'express';

/**
 * Разрешённые MIME-типы для загрузки изображений
 */
const ALLOWED_MIME_TYPES: string[] = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
];

/**
 * Максимальный размер файла в байтах (5 МБ для фотографий property)
 */
const MAX_FILE_SIZE: number = 5 * 1024 * 1024;

/**
 * Настройка хранилища для загружаемых файлов property
 * Файлы сохраняются в папку src/uploads с уникальным именем
 */
const storage: StorageEngine = multer.diskStorage({
  /**
   * Определяет директорию для сохранения файлов
   */
  destination: (
    _req: Request,
    _file: Express.Multer.File,
    cb: (error: Error | null, destination: string) => void
  ): void => {
    cb(null, path.join(__dirname, '../uploads'));
  },

  /**
   * Генерирует уникальное имя файла
   * Формат: property-[timestamp]-[random].[ext]
   */
  filename: (
    _req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, filename: string) => void
  ): void => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `property-${uniqueSuffix}${ext}`);
  },
});

/**
 * Фильтр для проверки типа загружаемого файла
 * Разрешает только изображения (jpeg, jpg, png, gif, webp)
 */
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

/**
 * Сконфигурированный экземпляр Multer для загрузки фотографий property
 * 
 * - storage: настройки хранилища (куда и как сохранять)
 * - limits: ограничение размера файла (5 МБ) и количества файлов (до 10)
 * - fileFilter: проверка типа файла
 */
const propertyUpload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10, // Максимум 10 фотографий
  },
  fileFilter,
});

export default propertyUpload;

