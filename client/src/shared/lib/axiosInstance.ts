import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_API}`,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// для формы аватара
export const axiosFormInstance: AxiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_API}`,
  withCredentials: true,
  // НИКАКИХ заголовков по умолчанию!
});

// Инициализация токена из localStorage при загрузке модуля
const TOKEN_KEY = 'accessToken';

let accessToken = (() => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
})();

interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  sent?: boolean;
}

export function setAccessToken(newAccessToken: string): void {
  accessToken = newAccessToken;
  try {
    if (newAccessToken) {
      localStorage.setItem(TOKEN_KEY, newAccessToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch (error) {
    console.error('Failed to save token to localStorage:', error);
  }
}

// Общий интерсептор запросов
const requestInterceptor = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  // Загружаем токен из localStorage если он еще не загружен в память
  if (!accessToken) {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        accessToken = storedToken;
        console.log('Token loaded from localStorage');
      }
    } catch (error) {
      console.error('Failed to load token from localStorage:', error);
    }
  }
  
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else if (!accessToken && config.url?.includes('/reviews')) {
    console.warn('=== WARNING: No access token available for review request ===', config.url);
  }
  return config;
};

// Общий интерсептор ответов
const responseErrorInterceptor = async (error: AxiosError) => {
  const previousRequest: ExtendedAxiosRequestConfig | undefined =
    error.config;

  if (
    error.response?.status === 403 &&
    previousRequest &&
    !previousRequest.sent
  ) {
    previousRequest.sent = true;
    try {
      const { data } = await axiosInstance.get('/auth/refreshTokens');
      const newToken = data.data.accessToken;
      setAccessToken(newToken);
      previousRequest.headers.Authorization = `Bearer ${accessToken}`;
      
      // Возвращаем тот же инстанс для повторного запроса
      if (previousRequest.url?.includes('/uploadAvatar') || previousRequest.url?.includes('/upload-photos')) {
        return axiosFormInstance(previousRequest);
      }
      return axiosInstance(previousRequest);
      
    } catch (error) {
      setAccessToken('');
      window.location.href = '/auth';
      return Promise.reject(error);
    }
  }
  return Promise.reject(error);
};

axiosInstance.interceptors.request.use(requestInterceptor);
axiosInstance.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  responseErrorInterceptor
);
axiosFormInstance.interceptors.request.use(requestInterceptor);
axiosFormInstance.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  responseErrorInterceptor
);