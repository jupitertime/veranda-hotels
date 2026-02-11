import type { ServerResponseType } from "../types";


export const defaultAxiosError: ServerResponseType<null> = {
    statusCode: 500,
    message: "Неизветсная ошибка",
    data: null,
    error: "Неизветсная ошибка",
} 