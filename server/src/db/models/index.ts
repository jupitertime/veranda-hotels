import fs from 'fs';
import path from 'path';
import { Sequelize, DataTypes, Options } from 'sequelize';
import process from 'process';
import { DatabaseConfig } from '../../types';

/**
 * Имя текущего файла (для фильтрации при загрузке моделей)
 */
const basename = path.basename(__filename);

/**
 * Текущее окружение (development, test, production)
 */
const env = process.env.NODE_ENV || 'development';

/**
 * Загрузка конфигурации БД из JSON файла
 */
const configFile = require(path.join(__dirname, '/../config/database.json'));
const config: DatabaseConfig = configFile[env];

/**
 * Интерфейс для объекта базы данных
 * Содержит все модели и экземпляр Sequelize
 */
interface DB {
  [key: string]: unknown;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
}

/**
 * Объект базы данных с моделями
 */
const db: DB = {
  sequelize: {} as Sequelize,
  Sequelize,
};

let sequelize: Sequelize;

/**
 * Инициализация подключения к БД
 * Поддерживает конфигурацию через переменную окружения или явные параметры
 */
if (config.use_env_variable) {
  const envVariable = process.env[config.use_env_variable];
  if (!envVariable) {
    throw new Error(`Environment variable ${config.use_env_variable} is not defined`);
  }
  sequelize = new Sequelize(envVariable);
} else {
  if (!config.database || !config.username || !config.password) {
    throw new Error('Database configuration is incomplete');
  }
  const options: Options = {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
  };
  sequelize = new Sequelize(config.database, config.username, config.password, options);
}

/**
 * Динамическая загрузка всех моделей из текущей директории
 * Пропускает index файл и тестовые файлы
 */
fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      (file.slice(-3) === '.ts' || file.slice(-3) === '.js') &&
      file.indexOf('.test.ts') === -1 &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach((file) => {
    const model = require(path.join(__dirname, file)).default(sequelize, DataTypes);
    db[model.name] = model;
  });

/**
 * Установка ассоциаций между моделями
 */
Object.keys(db).forEach((modelName) => {
  const model = db[modelName] as { associate?: (models: DB) => void };
  if (model.associate) {
    model.associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
