// Использует entities/property для работы с данными через Redux Toolkit

// Оптимизация:
// - useCallback для функций
// - useMemo для вычислений (цены, даты, количества ночей)
// - Redux для управления состоянием

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { fetchPropertyByIdThunk, clearCurrentProperty } from '@/entities/property';
import type { PropertyListItem } from '@/entities/property/model';
import { createBookingThunk } from '@/entities/booking';
import { addFavoriteThunk, removeFavoriteThunk } from '@/entities/favorite/api/FavoriteApi';
import { createReviewThunk } from '@/entities/review/api/ReviewApi';
import { setCurrentChat } from '@/entities/message';
import ReviewForm from '@/features/ReviewForm/ReviewForm';
import { toast } from 'react-toastify';
import MapView from '@/pages/PropertySearchPage/MapView';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';

const PropertyDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  // Ref для секции отзывов (для прокрутки)
  const reviewsSectionRef = useRef<HTMLDivElement>(null);

  // === REDUX STATE ===
  // Получаем данные из Redux store
  const property = useAppSelector((state) => state.property.currentProperty);
  const propertyLoading = useAppSelector((state) => state.property.propertyLoading);
  const propertyError = useAppSelector((state) => state.property.propertyError);
  const bookingCreating = useAppSelector((state) => state.booking.creating);
  const bookingError = useAppSelector((state) => state.booking.error);
  const favorites = useAppSelector((state) => state.favorites.items);
  const user = useAppSelector((state) => state.user.user);
  const isLogged = useAppSelector((state) => state.user.isLogged);

  // === LOCAL UI STATE ===
  // Локальное состояние только для формы бронирования
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  // === UI STATE для интерактивных элементов ===
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isAllReviewsShown, setIsAllReviewsShown] = useState(false);
  const [expandedReviewIds, setExpandedReviewIds] = useState<Set<string>>(new Set());

  // Состояние для отображения всех удобств (без модального окна)
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  
  // Состояние для формы отзыва
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  

  // Максимальная длина текста описания до "Читать полностью"
  const DESCRIPTION_MAX_LENGTH = 300;

  // Количество отзывов для первоначального показа
  const INITIAL_REVIEWS_COUNT = 2;

  //Эффект: Загрузка property при монтировании и изменении id
  //Логика:
  //1. Очищаем предыдущий property из Redux (если был)
  //2. Загружаем новый property через fetchPropertyByIdThunk
  //При размонтировании очищаем currentProperty

  useEffect(() => {
    if (!id) return;

    // Очищаем предыдущий property
    dispatch(clearCurrentProperty());

    // Загружаем новый property
    dispatch(fetchPropertyByIdThunk(id));

    // Cleanup: очищаем property при размонтировании
    return () => {
      dispatch(clearCurrentProperty());
    };
  }, [id, dispatch]);

  //Эффект: Прокрутка к секции отзывов, если в URL есть hash #reviews

  useEffect(() => {
    if (location.hash === '#reviews' && reviewsSectionRef.current && property) {
      // Небольшая задержка для завершения рендеринга
      setTimeout(() => {
        reviewsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 300);
    }
  }, [location.hash, property]);

  // === ПРОВЕРКА НАЛИЧИЯ ДАННЫХ ===
  const hasPropertyData = useMemo(() => {
    return property && 
           property.id && 
           property.User && 
           property.User.id && 
           property.Location;
  }, [property]);

  // === СТРОГО ТИПИЗИРОВАННЫЙ property ===
  const safeProperty = useMemo(() => {
    if (!property) return null;
    
    // Создаем безопасную копию с проверками
    return {
      ...property,
      // Основные поля с значениями по умолчанию
      price_per_night: property.price_per_night || 0,
      average_rating: property.average_rating || 0,
      reviews_count: property.reviews_count || 0,
      bedrooms: property.bedrooms || 1,
      bathrooms: property.bathrooms || 1,
      max_guest: property.max_guest || 2,
      square_meters: property.square_meters || 0,
      description: property.description || '',
      title: property.title || '',
      address: property.address || '',
      main_photo: property.main_photo || '',
      photos: property.photos || [],
      
      // User с значениями по умолчанию
      User: property.User ? {
        id: property.User.id || '',
        username: property.User.username || 'Неизвестный пользователь',
        avatar_url: property.User.avatar_url || '',
        created_at: property.User.created_at || ''
      } : {
        id: '',
        username: 'Неизвестный пользователь',
        avatar_url: '',
        created_at: ''
      },
      
      // Location с значениями по умолчанию
      Location: property.Location ? {
        city: property.Location.city || '',
        country: property.Location.country || '',
        latitude: property.Location.latitude,
        longitude: property.Location.longitude,
        address: property.Location.address || ''
      } : {
        city: '',
        country: '',
        latitude: null,
        longitude: null,
        address: ''
      },
      
      // Reviews и Amenities с пустыми массивами по умолчанию
      Reviews: property.Reviews || [],
      Amenities: property.Amenities || []
    };
  }, [property]);

  //оптимизация: useMemo для вычисления количества ночей
  //useMemo:
  // - Вычисление происходит при каждом рендере
  // - При изменении checkIn/checkOut компонент ре-рендерится
  // - Без useMemo вычисления выполняются заново даже если результат не изменился
  // - С useMemo вычисления кэшируются и пересчитываются только при изменении дат

  //Зависимости: checkIn, checkOut

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, [checkIn, checkOut]);

  //оптимизация: useMemo для вычисления цен
  //Мемоизируем вычисления цен, чтобы не пересчитывать при каждом рендере
  //Вычисления происходят только когда меняются property или nights

  const totalPrice = useMemo(() => {
    if (!safeProperty || nights === 0) return 0;
    return safeProperty.price_per_night * nights;
  }, [safeProperty?.price_per_night, nights, safeProperty]);

  const serviceFee = useMemo(() => {
    return Math.round(totalPrice * 0.13);
  }, [totalPrice]);

  const cleaningFee = useMemo(() => {
    return 2500; // Фиксированная стоимость уборки
  }, []);

  const totalWithFees = useMemo(() => {
    return totalPrice + serviceFee + cleaningFee;
  }, [totalPrice, serviceFee, cleaningFee]);

  //: Мемоизация форматированных значений
  // Вычисляем заранее, чтобы не делать это при каждом рендере в JSX

  const hostJoinYear = useMemo(() => {
    const createdAt = safeProperty?.User?.created_at;
    if (!createdAt) return '';
    return new Date(createdAt).getFullYear();
  }, [safeProperty?.User?.created_at]);
  // Форматирование дат для отображения (как в HTML образце: "15 окт", "20 окт")

  const formattedCheckIn = useMemo(() => {
    if (!checkIn) return '';
    const date = new Date(checkIn);
    const day = date.getDate();
    const month = date.toLocaleDateString('ru-RU', { month: 'short' });
    return `${day} ${month}`;
  }, [checkIn]);

  const formattedCheckOut = useMemo(() => {
    if (!checkOut) return '';
    const date = new Date(checkOut);
    const day = date.getDate();
    const month = date.toLocaleDateString('ru-RU', { month: 'short' });
    return `${day} ${month}`;
  }, [checkOut]);

  //Форматирование диапазона дат для мобильной карточки

  const formattedDateRange = useMemo(() => {
    if (!checkIn || !checkOut) return '';
    return `${formattedCheckIn} - ${formattedCheckOut}`;
  }, [formattedCheckIn, formattedCheckOut]);

  //оптимизация: useCallback для handleBooking
  //Мемоизируем функцию обработки бронирования
  //Это важно, так как функция передаётся в onClick обработчик

  const handleBooking = useCallback(async () => {
    if (!checkIn || !checkOut) {
      toast.error('Пожалуйста, выберите даты заезда и выезда');
      return;
    }

    if (!id || !safeProperty) {
      toast.error('Ошибка: объект не найден');
      return;
    }

    try {
      const result = await dispatch(
        createBookingThunk({
          property_id: id,
          check_in: checkIn,
          check_out: checkOut,
          guests_count: guests,
          special_requests: null,
        }),
      ).unwrap();

      toast.success('Бронирование успешно создано!');

      // Перенаправляем на страницу бронирований
      navigate('/bookings');
    } catch (error: any) {
      const errorMessage = error?.message || 'Ошибка при создании бронирования';
      toast.error(errorMessage);
    }
  }, [checkIn, checkOut, guests, safeProperty, id, navigate, dispatch]);

  //Обработчики для интерактивных элементов

  const handleToggleDescription = useCallback(() => {
    setIsDescriptionExpanded((prev) => !prev);
  }, []);

  // Обработчик клика на город/страну для перехода на страницу поиска
  const handleLocationClick = useCallback(() => {
    if (safeProperty?.Location?.city) {
      navigate(
        `${CLIENT_ROUTES.SEARCH}?city=${encodeURIComponent(safeProperty.Location.city)}`,
      );
    }
  }, [safeProperty?.Location?.city, navigate]);

  // Обработчик показа всех удобств (раскрытие на странице, не модальное окно)
  const handleToggleShowAllAmenities = useCallback(() => {
    setShowAllAmenities((prev) => !prev);
  }, []);

  const handleShowAllReviews = useCallback(() => {
    setIsAllReviewsShown(true);
    // Прокрутка к секции отзывов
    setTimeout(() => {
      reviewsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  }, []);

  const handleScrollToReviews = useCallback(() => {
    reviewsSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const handleToggleReview = useCallback((reviewId: string) => {
    setExpandedReviewIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
  }, []);

  // Проверка, оставил ли текущий пользователь уже отзыв
  const hasUserReviewed = useMemo(() => {
    if (!isLogged || !user || !safeProperty?.Reviews) return false;
    return safeProperty.Reviews.some((review: any) => review.user_id === user.id);
  }, [isLogged, user, safeProperty?.Reviews]);

  // Обработчик создания отзыва
  const handleCreateReview = useCallback(async ({ rating, comment }: { rating: number; comment: string }) => {
    if (!safeProperty?.id || !user) {
      toast.error('Необходимо войти в систему');
      return;
    }

    try {
      setReviewSubmitting(true);
      
      // Убеждаемся что rating - это целое число от 1 до 5
      const ratingNumber = Number.isInteger(rating) ? rating : Math.round(Number(rating));
      if (isNaN(ratingNumber) || ratingNumber < 1 || ratingNumber > 5) {
        toast.error('Оценка должна быть от 1 до 5');
        setReviewSubmitting(false);
        return;
      }
      
      const result = await dispatch(createReviewThunk({
        propertyId: safeProperty.id,
        rating: ratingNumber,
        comment: comment.trim()
      }));

      if (createReviewThunk.fulfilled.match(result)) {
        toast.success('Отзыв успешно добавлен!');
        setShowReviewForm(false);
        // Обновляем данные property чтобы увидеть новый отзыв
        dispatch(fetchPropertyByIdThunk(safeProperty.id));
      } else {
        // Получаем более детальное сообщение об ошибке
        const errorPayload = result.payload as any;
        let errorMessage = 'Не удалось создать отзыв';
        
        if (errorPayload?.message) {
          errorMessage = errorPayload.message;
        } else if (errorPayload?.response?.data?.message) {
          errorMessage = errorPayload.response.data.message;
        }
        
        console.error('Review creation error details:', errorPayload);
        toast.error(errorMessage);
      }
    } catch (error: any) {
      toast.error(error.message || 'Не удалось создать отзыв');
    } finally {
      setReviewSubmitting(false);
    }
  }, [safeProperty?.id, user, dispatch]);

  const handleShowAllPhotos = useCallback(() => {
    // TODO: Реализовать модальное окно с галереей фото
    alert('Галерея фото будет реализована позже');
  }, []);

  const handleContactHost = useCallback(() => {
    // Переход в чат с владельцем коттеджа
    if (!safeProperty?.User?.id) {
      toast.error('Не удалось найти владельца');
      return;
    }
    
    // Переходим на страницу чата и устанавливаем текущий чат
    navigate(CLIENT_ROUTES.CHAT);
    // Устанавливаем чат с владельцем после небольшой задержки (чтобы страница чата успела загрузиться)
    setTimeout(() => {
      dispatch(setCurrentChat(safeProperty.User.id));
    }, 100);
  }, [safeProperty?.User?.id, navigate, dispatch]);

  // Обработчик переключения избранного
  const handleToggleFavorite = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!id) return;
    
    const isFavorite = favorites.some((f) => f.property_id === id);
    if (isFavorite) {
      dispatch(removeFavoriteThunk(id));
      toast.success('Удалено из избранного');
    } else {
      dispatch(addFavoriteThunk(id));
      toast.success('Добавлено в избранное');
    }
  }, [id, dispatch, favorites]);

  // Проверяем, находится ли property в избранном
  const isFavorite = useMemo(() => {
    if (!id) return false;
    return favorites.some((f) => f.property_id === id);
  }, [id, favorites]);

  // TODO: Временно закомментировано - функционал жалобы на объявление
  // const handleReportListing = useCallback(() => {
  //   // TODO: Реализовать функциональность жалобы на объявление
  //   if (confirm('Вы уверены, что хотите пожаловаться на это объявление?')) {
  //     alert('Жалоба отправлена. Спасибо за обратную связь!');
  //   }
  // }, []);

  //Вычисляем, нужно ли показывать кнопку "Читать полностью" для описания

  const shouldShowReadMore = useMemo(() => {
    return safeProperty?.description && safeProperty.description.length > DESCRIPTION_MAX_LENGTH;
  }, [safeProperty?.description]);

  //Получаем текст описания (обрезанный или полный)

  const descriptionText = useMemo(() => {
    if (!safeProperty?.description) return '';
    if (isDescriptionExpanded || !shouldShowReadMore) {
      return safeProperty.description;
    }
    return safeProperty.description.substring(0, DESCRIPTION_MAX_LENGTH) + '...';
  }, [safeProperty?.description, isDescriptionExpanded, shouldShowReadMore]);

  //Получаем список отзывов для отображения

  const displayedReviews = useMemo(() => {
    if (!safeProperty?.Reviews) return [];
    if (isAllReviewsShown) {
      return safeProperty.Reviews;
    }
    return safeProperty.Reviews.slice(0, INITIAL_REVIEWS_COUNT);
  }, [safeProperty?.Reviews, isAllReviewsShown]);

  // Отфильтрованные удобства (исключаем парковку)
  const filteredAmenities = useMemo(() => {
    if (!safeProperty?.Amenities) return [];
    return safeProperty.Amenities.filter((amenity) => {
      const titleLower = amenity.title?.toLowerCase().trim() || '';
      return !titleLower.includes('парковка') && 
             titleLower !== 'ing' && 
             !titleLower.includes('parking');
    });
  }, [safeProperty?.Amenities]);

  // Преобразуем PropertyDetail в PropertyListItem для MapView
  // Используем координаты из Location, если они есть, иначе из property
  const propertyForMap = useMemo<PropertyListItem | null>(() => {
    if (!safeProperty) return null;

    const lat = safeProperty.Location?.latitude ?? safeProperty.latitude;
    const lng = safeProperty.Location?.longitude ?? safeProperty.longitude;

    // Если нет координат, возвращаем null
    if (!lat || !lng) return null;

    return {
      id: safeProperty.id,
      title: safeProperty.title,
      description: safeProperty.description,
      address: safeProperty.address,
      price_per_night: safeProperty.price_per_night,
      bedrooms: safeProperty.bedrooms,
      bathrooms: safeProperty.bathrooms,
      max_guest: safeProperty.max_guest,
      square_meters: safeProperty.square_meters,
      main_photo: safeProperty.main_photo,
      photos: safeProperty.photos,
      latitude: typeof lat === 'string' ? parseFloat(lat) : lat,
      longitude: typeof lng === 'string' ? parseFloat(lng) : lng,
      average_rating: safeProperty.average_rating,
      reviews_count: safeProperty.reviews_count,
      owner: {
        id: safeProperty.User.id,
        username: safeProperty.User.username,
        avatar: safeProperty.User.avatar_url,
      },
      location: safeProperty.Location,
      amenities: safeProperty.Amenities,
    };
  }, [safeProperty]);

  //Максимальная длина текста отзыва до "Читать полностью"

  const REVIEW_MAX_LENGTH = 200;

  // Функция для получения полного URL изображения
  const getFullImageUrl = useCallback((path: string | undefined) => {
    if (!path) return '';
    // Если путь уже полный (начинается с http), возвращаем как есть
    if (path.startsWith('http')) return path;
    // Добавляем базовый URL сервера
    return `${import.meta.env.VITE_API || ''}${path}`;
  }, []);

  // Функция для получения URL аватарки
  const getAvatarUrl = useCallback((avatarPath: string | undefined) => {
    if (!avatarPath) return '';
    
    // Если аватар уже полный URL
    if (avatarPath.startsWith('http') || avatarPath.startsWith('https') || avatarPath.startsWith('//')) {
      return avatarPath;
    }
    
    const serverUrl = import.meta.env.VITE_API || 'http://localhost:3000';
    // Если путь начинается с /, значит это путь от корня сервера
    if (avatarPath.startsWith('/')) {
      return `${serverUrl}${avatarPath}`;
    }
    
    // Если путь не начинается с /, добавляем /
    return `${serverUrl}/${avatarPath}`;
  }, []);

  // === LOADING STATE ===
  if (propertyLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 border-t-primary rounded-full animate-spin"></div>
        <p className="text-gray-500 dark:text-gray-400">Загрузка...</p>
      </div>
    );
  }

  // === ERROR STATE ===
  if (propertyError || !safeProperty) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold">Объект не найден</h2>
        {propertyError && <p className="text-red-500">{propertyError}</p>}
        <button
          onClick={() => navigate('/search')}
          className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
        >
          Вернуться к поиску
        </button>
      </div>
    );
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-0 lg:px-8 flex flex-col gap-6 lg:gap-8 -mt-10">
      {/* Desktop Title Section (скрыто на мобильных, показано на lg+) */}
      <div className="hidden lg:flex flex-col gap-2 px-5 lg:px-0 pt-4 lg:pt-0">
        <h1 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white">
          {safeProperty.title}
        </h1>
        <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1 font-medium text-slate-900 dark:text-white">
            <span
              className="material-symbols-outlined text-primary text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
            {safeProperty.average_rating}
          </span>
          <span className="size-1 rounded-full bg-slate-500"></span>
          <button
            onClick={handleScrollToReviews}
            className="underline cursor-pointer hover:text-primary transition-colors bg-transparent border-none p-0 text-sm text-slate-500 dark:text-slate-400"
          >
            {safeProperty.reviews_count} отзывов
          </button>
          <span className="size-1 rounded-full bg-slate-500"></span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-primary text-[18px]">
              verified
            </span>
            Суперхост
          </span>
          <span className="size-1 rounded-full bg-slate-500"></span>
          <button
            onClick={handleLocationClick}
            className="underline cursor-pointer hover:text-primary transition-colors bg-transparent border-none p-0 text-sm text-slate-500 dark:text-slate-400"
          >
            {safeProperty.Location.city}, {safeProperty.Location.country}
          </button>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative h-[45vh] lg:h-[500px] w-full shrink-0 lg:rounded-2xl overflow-hidden group cursor-pointer">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url("${getFullImageUrl(safeProperty.main_photo)}")` }}
        ></div>
        {/* Gradient overlay для мобильных */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background-dark to-transparent lg:hidden"></div>

        {/* Кнопка "Показать все фото" (только на desktop) */}
        <button
          onClick={handleShowAllPhotos}
          className="hidden lg:flex absolute bottom-6 right-6 items-center gap-2 bg-white/90 dark:bg-black/70 hover:bg-white hover:dark:bg-black/90 backdrop-blur px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-lg border border-white/10 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">grid_view</span>
          Показать все фото
        </button>

        {/* Точки навигации для мобильных */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 lg:hidden">
          <div className="size-2 rounded-full bg-white shadow-sm"></div>
          <div className="size-2 rounded-full bg-white/50 shadow-sm"></div>
          <div className="size-2 rounded-full bg-white/50 shadow-sm"></div>
          <div className="size-2 rounded-full bg-white/50 shadow-sm"></div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="relative -mt-6 lg:mt-0 rounded-t-3xl bg-background-light dark:bg-background-dark px-5 lg:px-0 pt-8 lg:pt-0 flex flex-col lg:grid lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px] gap-10">
        {/* Left Column - Main Content */}
        <div className="flex flex-col gap-8 lg:gap-10">
          {/* Mobile Title Section (как в HTML образце - показывается только на мобильных) */}
          <div className="flex flex-col gap-2 lg:hidden">
            <div className="flex items-start justify-between">
              <h1 className="text-2xl font-bold leading-tight md:text-3xl text-slate-900 dark:text-white">
                {safeProperty.title}
              </h1>
            </div>
            <button
              onClick={handleLocationClick}
              className="text-sm font-medium text-slate-500 dark:text-slate-400 underline cursor-pointer hover:text-primary transition-colors bg-transparent border-none p-0 text-left"
            >
              {safeProperty.Location.city}, {safeProperty.Location.country}
            </button>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-200 dark:bg-slate-800 px-2 py-1">
                <span
                  className="material-symbols-outlined text-primary text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <span className="text-sm font-bold">{safeProperty.average_rating}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  ({safeProperty.reviews_count})
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-sm text-primary font-medium">Суперхост</span>
            </div>
            <div className="h-px w-full bg-slate-200 dark:bg-slate-800 mt-4"></div>
          </div>

          {/* Host Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="h-14 w-14 rounded-full bg-cover bg-center ring-2 ring-primary/20"
                style={{ backgroundImage: `url("${getAvatarUrl(safeProperty.User.avatar_url)}")` }}
              ></div>
              <div className="flex flex-col">
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  Хозяин: {safeProperty.User.username}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  На сайте с {hostJoinYear}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              {/* Кнопка избранного */}
              <button
                onClick={handleToggleFavorite}
                aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
                title={isFavorite ? 'В избранном' : 'Добавить в избранное'}
                className="hidden lg:flex items-center justify-center rounded-full lg:rounded-lg bg-slate-200 dark:bg-slate-800 size-10 lg:w-auto lg:h-auto lg:px-4 lg:py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span 
                  className={`material-symbols-outlined text-[18px] ${isFavorite ? 'text-primary' : ''}`}
                  style={isFavorite ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  favorite
                </span>
              </button>
              <button className="hidden lg:flex items-center gap-2 rounded-lg bg-slate-200 dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                Подтвержден
              </button>
              <button
                onClick={handleContactHost}
                className="flex size-10 lg:w-auto lg:h-auto lg:px-4 lg:py-2 items-center justify-center lg:gap-2 rounded-full lg:rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">chat_bubble</span>
                <span className="hidden lg:inline text-sm font-semibold">Написать</span>
              </button>
            </div>
          </div>

          <div className="h-px w-full bg-slate-200 dark:bg-slate-800 hidden lg:block"></div>

          {/* Description */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white lg:hidden">
              О жилье
            </h2>
            <div className="flex gap-4 lg:gap-8">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 hidden lg:block">
                  О жилье
                </h2>
                <p className="text-sm lg:text-base leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {descriptionText}
                </p>
                {shouldShowReadMore && (
                  <button
                    onClick={handleToggleDescription}
                    className="flex items-center gap-1 text-sm font-bold text-primary underline underline-offset-4 mt-3 hover:text-primary/80 transition-colors cursor-pointer"
                  >
                    {isDescriptionExpanded ? 'Свернуть' : 'Читать полностью'}
                    <span
                      className={`material-symbols-outlined text-[16px] transition-transform ${
                        isDescriptionExpanded ? 'rotate-90' : ''
                      }`}
                    >
                      {isDescriptionExpanded ? 'expand_less' : 'arrow_forward'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-slate-200 dark:bg-slate-800 hidden lg:block"></div>

          {/* Amenities */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Удобства</h2>
            {/* Показываем только те удобства, которые есть у объекта (safeProperty.Amenities), исключая парковку */}
            {filteredAmenities && filteredAmenities.length > 0 ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3">
                  {(showAllAmenities
                    ? safeProperty.Amenities
                    : safeProperty.Amenities.slice(0, 6)
                  ).map((amenity) => {
                    // Исправляем текст: если title содержит только "ing", заменяем на "Парковка"
                    const displayTitle =
                      amenity.title === 'ing' || amenity.title.trim() === 'ing'
                        ? 'Парковка'
                        : amenity.title;

                    return (
                      <div
                        key={amenity.id}
                        className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 p-2 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-default"
                      >
                        <span className="material-symbols-outlined text-base text-slate-500 dark:text-slate-400">
                          {amenity.icon}
                        </span>
                        <span className="text-xs lg:text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                          {amenity.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {filteredAmenities.length > 6 && (
                  <button 
                    onClick={handleToggleShowAllAmenities}
                    className="mt-2 w-full lg:w-auto lg:self-start text-sm font-semibold text-primary hover:text-primary/80 underline cursor-pointer bg-transparent border-none p-0"
                  >
                    {showAllAmenities 
                      ? 'Скрыть удобства' 
                      : `Показать все удобства (${filteredAmenities.length})`
                    }
                  </button>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Удобства не указаны
              </p>
            )}
          </div>

          <div className="h-px w-full bg-slate-200 dark:bg-slate-800 hidden lg:block"></div>

          {/* Reviews */}
          <div
            id="reviews"
            ref={reviewsSectionRef}
            className="flex flex-col gap-6 scroll-mt-24"
          >
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Отзывы</h2>
              <span className="flex items-center gap-1 text-base font-medium text-slate-500 dark:text-slate-400">
                <span
                  className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                {safeProperty.average_rating}
              </span>
            </div>

            {/* Rating Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-2">
              {[
                { rating: 5, percentage: 90 },
                { rating: 4, percentage: 8 },
                { rating: 3, percentage: 2 },
              ].map((item) => (
                <div
                  key={item.rating}
                  className="grid grid-cols-[20px_1fr_30px] items-center gap-x-3 text-sm"
                >
                  <p className="text-slate-600 dark:text-slate-300">{item.rating}</p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full bg-slate-800 dark:bg-slate-200 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-right text-slate-500 dark:text-slate-400">
                    {item.percentage}%
                  </p>
                </div>
              ))}
            </div>

            {/* Reviews List */}
            {safeProperty.Reviews && safeProperty.Reviews.length > 0 ? (
              <>
                <div className="flex gap-4 overflow-x-auto pb-2 -mx-5 px-5 pt-2 no-scrollbar lg:grid lg:grid-cols-2 lg:gap-6 lg:mx-0 lg:px-0 lg:overflow-visible">
                  {displayedReviews.map((review) => {
                    const isExpanded = expandedReviewIds.has(review.id);
                    const shouldTruncate = review.comment.length > REVIEW_MAX_LENGTH;
                    const reviewText =
                      isExpanded || !shouldTruncate
                        ? review.comment
                        : review.comment.substring(0, REVIEW_MAX_LENGTH) + '...';

                    return (
                      <div
                        key={review.id}
                        className="min-w-[280px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark p-4 lg:p-6 shadow-sm dark:shadow-none hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className="h-10 w-10 lg:h-12 lg:w-12 rounded-full bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${
                                getAvatarUrl(review.User.avatar_url) || '/default-avatar.png'
                              }")`,
                            }}
                          ></div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {review.User.username}
                            </p>
                            <p className="text-xs lg:text-sm text-slate-500 dark:text-slate-400">
                              {new Date(review.created_at).toLocaleDateString('ru-RU', {
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="mb-2">
                          {/* Рейтинг звездами */}
                          <div className="flex gap-0.5 mb-2">
                            {Array.from({ length: 5 }, (_, i) => (
                              <span
                                key={i}
                                className={`material-symbols-outlined text-sm ${
                                  i < review.rating
                                    ? 'text-primary'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                                style={{
                                  fontVariationSettings:
                                    i < review.rating ? "'FILL' 1" : "'FILL' 0",
                                }}
                              >
                                star
                              </span>
                            ))}
                          </div>
                        </div>
                        <p 
                          className="text-sm lg:text-base text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed break-words"
                          style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                        >
                          {reviewText}
                        </p>
                        {shouldTruncate && (
                          <button
                            onClick={() => handleToggleReview(review.id)}
                            className="mt-2 flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer"
                          >
                            {isExpanded ? 'Свернуть' : 'Читать полностью'}
                            <span
                              className={`material-symbols-outlined text-[14px] transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            >
                              expand_more
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {!isAllReviewsShown &&
                  safeProperty.Reviews.length > INITIAL_REVIEWS_COUNT && (
                    <button
                      onClick={handleShowAllReviews}
                      className="w-full lg:w-auto lg:self-start lg:px-8 rounded-lg border border-slate-300 dark:border-slate-700 py-3 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Показать все {safeProperty.reviews_count} отзывов
                    </button>
                  )}
              </>
            ) : (
              <div className="py-8 text-center">
                <p className="text-base text-slate-500 dark:text-slate-400">
                  Отзывов еще нет
                </p>
              </div>
            )}

            {/* Форма создания отзыва - показывается если пользователь авторизован и еще не оставил отзыв */}
            {isLogged && !hasUserReviewed && (
              <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
                {!showReviewForm ? (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="w-full lg:w-auto px-6 py-3 bg-primary hover:bg-primary/90 text-slate-900 font-semibold rounded-lg transition-colors"
                  >
                    Написать отзыв
                  </button>
                ) : (
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                      Написать отзыв
                    </h3>
                    <ReviewForm
                      submitText="Опубликовать отзыв"
                      disabled={reviewSubmitting}
                      onSubmit={handleCreateReview}
                    />
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className="mt-4 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Отмена
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="h-px w-full bg-slate-200 dark:bg-slate-800 hidden lg:block"></div>

          {/* Map */}
          <div className="flex flex-col gap-4 pb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Где вы будете
            </h2>
            {propertyForMap ? (
              <div className="relative h-48 lg:h-80 w-full overflow-hidden rounded-xl bg-slate-800 ring-1 ring-white/10">
                <MapView properties={[propertyForMap]} city={safeProperty.Location.city} />
              </div>
            ) : (
              <div className="relative h-48 lg:h-80 w-full overflow-hidden rounded-xl bg-slate-800 ring-1 ring-white/10 flex items-center justify-center">
                <p className="text-sm text-slate-400">Координаты не указаны</p>
              </div>
            )}
            <p className="text-sm lg:text-base text-slate-500 dark:text-slate-400">
              {safeProperty.Location.city}, {safeProperty.Location.country}
              {propertyForMap
                ? ''
                : '. Точное расположение будет показано после бронирования.'}
            </p>
          </div>
        </div>

        {/* Right Column - Desktop Booking Card */}
        <div className="hidden lg:block relative">
          <div className="sticky top-32 w-full">
            <div className="rounded-2xl border border-slate-700 bg-[#152329] p-6 shadow-2xl">
              {/* Price Header */}
              <div className="flex items-baseline justify-between mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-white">
                    {safeProperty.price_per_night.toLocaleString('ru-RU')} ₽
                  </span>
                  <span className="text-sm text-slate-400">/ ночь</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    star
                  </span>
                  <span className="text-white font-medium">
                    {safeProperty.average_rating}
                  </span>
                  <button
                    onClick={handleScrollToReviews}
                    className="underline ml-1 hover:text-primary/80 transition-colors bg-transparent border-none p-0 text-xs cursor-pointer"
                  >
                    {safeProperty.reviews_count} отзывов
                  </button>
                </div>
              </div>

              {/* Date Inputs (как в HTML образце - интерактивные поля) */}
              <div className="grid grid-cols-2 rounded-xl border border-slate-600 mb-4 overflow-hidden">
                <div className="border-r border-slate-600 p-3 hover:bg-white/5 cursor-pointer transition-colors">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Прибытие
                  </div>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="text-sm font-medium text-white bg-transparent border-none outline-none w-full cursor-pointer"
                  />
                </div>
                <div className="p-3 hover:bg-white/5 cursor-pointer transition-colors">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Выезд
                  </div>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().split('T')[0]}
                    className="text-sm font-medium text-white bg-transparent border-none outline-none w-full cursor-pointer"
                  />
                </div>
                <div className="col-span-2 border-t border-slate-600 p-3 hover:bg-white/5 cursor-pointer transition-colors">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Гости
                  </div>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="text-sm font-medium text-white bg-transparent border-none outline-none w-full cursor-pointer"
                  >
                    {Array.from({ length: safeProperty.max_guest }, (_, i) => i + 1).map(
                      (num) => (
                        <option key={num} value={num} className="bg-slate-800">
                          {num} гост{num === 1 ? 'ь' : num < 5 ? 'я' : 'ей'}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={handleBooking}
                disabled={bookingCreating || !checkIn || !checkOut}
                className="w-full bg-primary hover:bg-primary/90 disabled:bg-slate-600 disabled:cursor-not-allowed text-slate-900 font-bold text-lg py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary/20 mb-4"
              >
                {bookingCreating ? 'Создание бронирования...' : 'Забронировать'}
              </button>

              <p className="text-center text-xs text-slate-400 mb-6">
                Пока вы ни за что не платите
              </p>

              {/* Price Breakdown (показывается только если выбраны даты) */}
              {nights > 0 && (
                <>
                  <div className="flex flex-col gap-3 text-sm text-slate-300">
                    <div className="flex justify-between">
                      <span className="underline decoration-slate-600">
                        {safeProperty.price_per_night.toLocaleString('ru-RU')} ₽ x {nights}{' '}
                        ноч{nights === 1 ? 'ь' : nights < 5 ? 'и' : 'ей'}
                      </span>
                      <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="underline decoration-slate-600">
                        Сбор за уборку
                      </span>
                      <span>{cleaningFee.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="underline decoration-slate-600">Сбор сервиса</span>
                      <span>{serviceFee.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  </div>

                  <div className="my-4 h-px bg-slate-700"></div>

                  <div className="flex justify-between text-base font-bold text-white">
                    <span>Всего (без налогов)</span>
                    <span>{totalWithFees.toLocaleString('ru-RU')} ₽</span>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Fixed Booking Card */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101d22]/95 backdrop-blur-md px-5 py-4 z-40 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {safeProperty.price_per_night.toLocaleString('ru-RU')} ₽
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">/ ночь</span>
            </div>
            {/* Форматированный диапазон дат */}
            {formattedDateRange && (
              <div className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 underline decoration-slate-400">
                {formattedDateRange}
              </div>
            )}
          </div>
          <button
            onClick={handleBooking}
            disabled={bookingCreating || !checkIn || !checkOut}
            className="bg-primary hover:bg-primary/90 disabled:bg-slate-600 disabled:cursor-not-allowed text-slate-900 font-bold px-8 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            {bookingCreating ? 'Создание...' : 'Забронировать'}
          </button>
        </div>
      </div>
    </main>
  );
};

export default PropertyDetailPage;