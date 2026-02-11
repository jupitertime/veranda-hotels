import { userReducer } from "@/entities/user/slice/userSlice";
import { favoritesReducer } from "@/entities/favorite/slice/favoriteSlice";
import { reviewsReducer } from "@/entities/review/slice/reviewSlice";
import { propertyReducer } from "@/entities/property/slice/propertySlice";
import { bookingReducer } from "@/entities/booking";
import { messageReducer } from "@/entities/message";
import { configureStore } from "@reduxjs/toolkit";
import { notificationsReducer } from "@/entities/notification/slice/notificationSlice";

// создаем store - глобальное хранилище информации для всего приложения
// прокидываем в него все редюсеры, которые будут использоваться
export const store = configureStore({
  reducer: {
    user: userReducer,
    favorites: favoritesReducer,
    reviews: reviewsReducer,
    property: propertyReducer, //поиск, детальная страница дома
    booking: bookingReducer, //бронирования
    notifications: notificationsReducer,
    message: messageReducer, //сообщения и чаты
  },
});


// экспортируем типы для типизации кастомных хуков useAppSelector и useAppDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;