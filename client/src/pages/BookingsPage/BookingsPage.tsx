import React, { useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { getMyBookingsThunk, deleteBookingThunk, updateBookingThunk } from '@/entities/booking';
import { toast } from 'react-toastify';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';

export default function BookingsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { bookings, loading, error } = useAppSelector((state) => state.booking);
  const { isInitialized, isLogged } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (isInitialized && isLogged) {
      dispatch(getMyBookingsThunk());
    }
  }, [dispatch, isInitialized, isLogged]);

  const handleCancelBooking = useCallback(async (bookingId: string) => {
    if (!confirm('Вы уверены, что хотите отменить это бронирование?')) {
      return;
    }

    try {
      await dispatch(
        updateBookingThunk({
          id: bookingId,
          data: {
            status: 'cancelled',
            cancellation_reason: 'Отменено пользователем',
          },
        })
      ).unwrap();
      toast.success('Бронирование отменено');
      dispatch(getMyBookingsThunk());
    } catch (error: any) {
      toast.error(error?.payload?.message || 'Ошибка при отмене бронирования');
    }
  }, [dispatch]);

  const handleDeleteBooking = useCallback(async (bookingId: string) => {
    if (!confirm('Вы уверены, что хотите удалить это бронирование? Это действие нельзя отменить.')) {
      return;
    }

    try {
      await dispatch(deleteBookingThunk(bookingId)).unwrap();
      toast.success('Бронирование удалено');
      dispatch(getMyBookingsThunk());
    } catch (error: any) {
      toast.error(error?.payload?.message || 'Ошибка при удалении бронирования');
    }
  }, [dispatch]);

  const handleViewProperty = useCallback((propertyId: string) => {
    navigate(`/property/${propertyId}`);
  }, [navigate]);

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  const getStatusBadge = useCallback((status: string) => {
    const statusConfig = {
      pending: { text: 'Ожидает подтверждения', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
      confirmed: { text: 'Подтверждено', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
      cancelled: { text: 'Отменено', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
      completed: { text: 'Завершено', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.text}
      </span>
    );
  }, []);

  // Группировка бронирований по статусу
  const groupedBookings = useMemo(() => {
    const groups: { [key: string]: typeof bookings } = {
      upcoming: [],
      active: [],
      past: [],
      cancelled: [],
    };

    const now = new Date();

    bookings.forEach((booking) => {
      const checkOut = new Date(booking.check_out);
      const checkIn = new Date(booking.check_in);

      if (booking.status === 'cancelled') {
        groups.cancelled.push(booking);
      } else if (checkOut < now) {
        groups.past.push(booking);
      } else if (checkIn <= now && checkOut >= now) {
        groups.active.push(booking);
      } else {
        groups.upcoming.push(booking);
      }
    });

    return groups;
  }, [bookings]);

   const handleFindAccommodation = useCallback(() => {
    navigate(`${CLIENT_ROUTES.SEARCH}?city=${encodeURIComponent('Алматы')}`);
  }, [navigate]);

  if (!isLogged) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Необходима авторизация</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Войдите в систему, чтобы просмотреть свои бронирования
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Войти
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <h3 className="text-red-800 dark:text-red-300 font-bold mb-2">Ошибка загрузки</h3>
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  const totalBookings = bookings.length;
  const hasBookings = totalBookings > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Мои бронирования
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          {hasBookings
            ? `Всего бронирований: ${totalBookings}`
            : 'У вас пока нет бронирований'}
        </p>
      </div>

      {!hasBookings ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          <span className="material-symbols-outlined text-6xl text-slate-400 mb-4">
            calendar_month
          </span>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Нет бронирований
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Начните планировать свое путешествие!
          </p>
          <button
            onClick={handleFindAccommodation}
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            Найти жилье
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Предстоящие бронирования */}
          {groupedBookings.upcoming.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Предстоящие поездки ({groupedBookings.upcoming.length})
              </h2>
              <div className="grid gap-4">
                {groupedBookings.upcoming.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    onDelete={handleDeleteBooking}
                    onViewProperty={handleViewProperty}
                    formatDate={formatDate}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Текущие бронирования */}
          {groupedBookings.active.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Текущие поездки ({groupedBookings.active.length})
              </h2>
              <div className="grid gap-4">
                {groupedBookings.active.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    onDelete={handleDeleteBooking}
                    onViewProperty={handleViewProperty}
                    formatDate={formatDate}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Прошлые бронирования */}
          {groupedBookings.past.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Прошлые поездки ({groupedBookings.past.length})
              </h2>
              <div className="grid gap-4">
                {groupedBookings.past.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    onDelete={handleDeleteBooking}
                    onViewProperty={handleViewProperty}
                    formatDate={formatDate}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Отмененные бронирования */}
          {groupedBookings.cancelled.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Отмененные ({groupedBookings.cancelled.length})
              </h2>
              <div className="grid gap-4">
                {groupedBookings.cancelled.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={handleCancelBooking}
                    onDelete={handleDeleteBooking}
                    onViewProperty={handleViewProperty}
                    formatDate={formatDate}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

interface BookingCardProps {
  booking: {
    id: string;
    check_in: string;
    check_out: string;
    guests_count: number;
    nights_count: number;
    total_price: number;
    status: string;
    property?: {
      id: string;
      title: string;
      main_photo?: string | null;
      price_per_night: number;
    } | null;
  };
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
  onViewProperty: (id: string) => void;
  formatDate: (date: string) => string;
  getStatusBadge: (status: string) => React.ReactNode;
}

const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onCancel,
  onDelete,
  onViewProperty,
  formatDate,
  getStatusBadge,
}) => {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  const checkOutDate = new Date(booking.check_out);
  const now = new Date();
  const isPast = checkOutDate < now;

  const serverUrl = import.meta.env.VITE_API || 'http://localhost:3000';
  const getAvatarUrl = (avatarPath: string | undefined) => {
  if (!avatarPath) return null;
  
  // Если аватар уже полный URL
  if (avatarPath.startsWith('http') || avatarPath.startsWith('https') || avatarPath.startsWith('//')) {
    return avatarPath;
  }
  
  // Если путь начинается с /, значит это путь от корня сервера
  if (avatarPath.startsWith('/')) {
    return `${serverUrl}${avatarPath}`;
  }
  
  // Если путь не начинается с /, добавляем /
  return `${serverUrl}/${avatarPath}`;
};

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="flex flex-col lg:flex-row">
        {/* Фото недвижимости */}
        {booking.property?.main_photo && (
          <div className="lg:w-64 h-48 lg:h-auto">
            <img
              src={getAvatarUrl(booking.property.main_photo)}
              alt={booking.property.title}
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => onViewProperty(booking.property!.id)}
            />
          </div>
        )}

        {/* Основная информация */}
        <div className="flex-1 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3
                className="text-xl font-bold text-slate-900 dark:text-white mb-2 cursor-pointer hover:text-primary transition-colors"
                onClick={() => onViewProperty(booking.property!.id)}
              >
                {booking.property?.title || 'Объект не найден'}
              </h3>
              <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-3">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-lg">calendar_today</span>
                  <span>{formatDate(booking.check_in)}</span>
                </div>
                <span className="material-symbols-outlined">arrow_forward</span>
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-lg">event</span>
                  <span>{formatDate(booking.check_out)}</span>
                </div>
              </div>
            </div>
            {getStatusBadge(booking.status)}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-1">Гости</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {booking.guests_count} {booking.guests_count === 1 ? 'гость' : booking.guests_count < 5 ? 'гостя' : 'гостей'}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-1">Ночей</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {booking.nights_count} {booking.nights_count === 1 ? 'ночь' : booking.nights_count < 5 ? 'ночи' : 'ночей'}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-1">Цена за ночь</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {Number(booking.property?.price_per_night || 0).toLocaleString('ru-RU')} ₽
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400 mb-1">Всего</p>
              <p className="font-semibold text-slate-900 dark:text-white text-lg">
                {Number(booking.total_price).toLocaleString('ru-RU')} ₽
              </p>
            </div>
          </div>

          {/* Действия */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={() => onViewProperty(booking.property!.id)}
              style={{
                padding: '6px 10px',
                border: '1px solid #0ea5e9',
                color: '#ffffffff',
                background: '#0ea5e9',
                borderRadius: 6,
                cursor: 'pointer',
              }}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Посмотреть объект
            </button>
            {canCancel && !isPast && (
              <button
                onClick={() => onCancel(booking.id)}
                className="px-4 py-2 border border-red-300 dark:border-red-700 rounded-lg text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Отменить бронирование
              </button>
            )}
            {(booking.status === 'cancelled' || isPast) && (
              <button
                onClick={() => onDelete(booking.id)}
                className="px-4 py-2 border border-red-300 dark:border-red-700 rounded-lg text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Удалить
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

