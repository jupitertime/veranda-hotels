import morgan from "morgan";
import express from "express";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import removeHttpHeader from "../middlewares/removeHeader";
import { Express } from "express";

const corsOptions = {
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176"],
  credentials: true,
};

export const serverConfig = (app: Express) => {
  app.use(morgan("dev"));
  app.use(cors(corsOptions));
  // Увеличиваем лимит размера тела запроса до 50MB для загрузки изображений в base64
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));
  app.use(express.json({ limit: '50mb' }));
  app.use(cookieParser());
  app.use(removeHttpHeader); // кастомная миддлварка, чтобы срезать заголовок X-Powered-By
  app.use('/api/uploads', express.static(path.join(__dirname, '../uploads'))); // статика - для раздачи картинок, текстов, звуков и т.д.
};

export default serverConfig;
