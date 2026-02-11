import React, { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import {
  fetchNotifications,
  markNotificationRead,
} from '@/entities/notification/api/NotificationApi';
import { useNavigate } from 'react-router';
import { confirmBookingThunk, updateBookingThunk } from '@/entities/booking';
import { toast } from 'react-toastify';
import { axiosInstance } from '@/shared/lib/axiosInstance';

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useAppSelector((s) => s.notifications);
  const userRole = useAppSelector((s) => s.user.user?.role);
  const [bookingStatuses, setBookingStatuses] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const bookingIds = useMemo(() => {
    const ids = new Set<string>();
    items.forEach((n) => {
      const p: any = n.payload || {};
      const id = p.bookingId || p.booking_id;
      if (id) ids.add(id);
    });
    return Array.from(ids);
  }, [items]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const pairs = await Promise.all(
        bookingIds.map(async (id) => {
          try {
            const res = await axiosInstance.get(`/bookings/${id}`);
            const status: string | undefined = res.data?.data?.status;
            return [id, status || ''] as const;
          } catch {
            return [id, ''] as const;
          }
        }),
      );
      if (!cancelled) {
        const next: Record<string, string> = {};
        pairs.forEach(([id, st]) => {
          if (st) next[id] = st;
        });
        setBookingStatuses(next);
      }
    }
    if (bookingIds.length) load();
    else setBookingStatuses({});
    return () => {
      cancelled = true;
    };
  }, [bookingIds]);
  const getTypeLabel = (type: string): string => {
    if (type === 'booking_request') return 'Запрос бронирования';
    if (type === 'booking_confirmed') return 'Запрос бронирования';
    if (type === 'booking_cancelled') return 'Запрос бронирования';
    if (type === 'booking_completed') return 'Запрос бронирования';
    return type;
  };

  const getStatusLabel = (status?: string): string | null => {
    if (!status) return null;
    switch (status) {
      case 'pending':
        return 'Ожидает подтверждения';
      case 'confirmed':
        return 'Подтверждено';
      case 'cancelled':
        return 'Отменено';
      case 'completed':
        return 'Завершено';
      default:
        return status;
    }
  };

  const getStatusStyles = (status?: string): React.CSSProperties => {
    switch (status) {
      case 'pending':
        return { background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' };
      case 'confirmed':
        return { background: '#d1fae5', color: '#065f46', border: '1px solid #10b981' };
      case 'cancelled':
        return { background: '#fee2e2', color: '#991b1b', border: '1px solid #ef4444' };
      case 'completed':
        return { background: '#dbeafe', color: '#1e3a8a', border: '1px solid #3b82f6' };
      default:
        return {
          background: 'transparent',
          color: '#475569',
          border: '1px solid #cbd5e1',
        };
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await dispatch(markNotificationRead(id)).unwrap();
      dispatch(fetchNotifications());
    } catch {}
  };

  const handleOpenBooking = (bookingId?: string) => {
    if (!bookingId) return;
    navigate(`/bookings`);
  };

  const handleOpenProperty = (propertyId?: string) => {
    if (!propertyId) return;
    navigate(`/property/${propertyId}`);
  };

  const handleConfirm = async (bookingId?: string, notifId?: string) => {
    if (!bookingId) return;
    try {
      await dispatch(confirmBookingThunk(bookingId)).unwrap();
      toast.success('Бронирование подтверждено');
      if (notifId) {
        await dispatch(markNotificationRead(notifId)).unwrap();
      }
      dispatch(fetchNotifications());
      setBookingStatuses((prev) =>
        bookingId ? { ...prev, [bookingId]: 'confirmed' } : prev,
      );
    } catch (e: any) {
      toast.error(e?.payload?.message || 'Не удалось подтвердить');
    }
  };

  const handleCancel = async (bookingId?: string, notifId?: string) => {
    if (!bookingId) return;
    try {
      await dispatch(
        updateBookingThunk({
          id: bookingId,
          data: { status: 'cancelled', cancellation_reason: 'Отменено владельцем' },
        }),
      ).unwrap();
      toast.success('Бронирование отменено');
      if (notifId) {
        await dispatch(markNotificationRead(notifId)).unwrap();
      }
      dispatch(fetchNotifications());
      setBookingStatuses((prev) =>
        bookingId ? { ...prev, [bookingId]: 'cancelled' } : prev,
      );
    } catch (e: any) {
      toast.error(e?.payload?.message || 'Не удалось отменить');
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  if (!items.length) return <div>Уведомлений нет</div>;

  return (
    <div style={{ display: 'grid', gap: 12, padding: 12 }}>
      {items.map((n) => (
        <div
          key={n.id}
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: 12,
            background: n.is_read ? 'transparent' : '#fff1f2',
            borderLeft: n.is_read ? '4px solid transparent' : '4px solid #ef4444',
          }}
        >
          {(() => {
            const p: any = n.payload || {};
            const bookingId = p.bookingId || p.booking_id;
            const propertyId = p.propertyId || p.property_id;
            const propertyTitle = p.propertyTitle || p.property_title;
            const checkIn = p.checkIn || p.check_in;
            const checkOut = p.checkOut || p.check_out;
            const payloadStatus = p.status || p.booking_status;
            const currentStatus = bookingId ? bookingStatuses[bookingId] : undefined;
            const status = currentStatus || payloadStatus;
            return (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 6,
                    gap: 8,
                  }}
                >
                  {!n.is_read && (
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        background: '#ef4444',
                        borderRadius: '50%',
                        display: 'inline-block',
                      }}
                    />
                  )}
                  <div style={{ fontWeight: 600, color: '#475569' }}>
                    {getTypeLabel(n.type)}
                  </div>
                </div>
                <div style={{ color: '#475569', fontSize: 14, marginBottom: 8 }}>
                  {propertyTitle ? <div>Объект: {propertyTitle}</div> : null}
                  {checkIn && checkOut ? (
                    <div>
                      Даты: {new Date(checkIn).toLocaleDateString()} —{' '}
                      {new Date(checkOut).toLocaleDateString()}
                    </div>
                  ) : null}
                  {getStatusLabel(status) && (
                    <div style={{ marginTop: 6 }}>
                      <span
                        style={{
                          ...getStatusStyles(status),
                          borderRadius: 8,
                          padding: '2px 8px',
                          fontSize: 12,
                          fontWeight: 600,
                          display: 'inline-block',
                        }}
                      >
                        {getStatusLabel(status)}
                      </span>
                    </div>
                  )}
                  {!propertyTitle && !checkIn && !checkOut ? (
                    <div>
                      {typeof n.payload === 'object'
                        ? JSON.stringify(n.payload)
                        : String(n.payload)}
                    </div>
                  ) : null}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #0ea5e9',
                        color: '#0ea5e9',
                        background: 'transparent',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Прочитано
                    </button>
                  )}
                  {bookingId && userRole !== 'owner' && (
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(bookingId)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #0ea5e9',
                        color: '#ffffffff',
                        background: '#0ea5e9',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Открыть бронирование
                    </button>
                  )}
                  {propertyId && (
                    <button
                      type="button"
                      onClick={() => handleOpenProperty(propertyId)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #0ea5e9',
                        color: '#ffffff',
                        background: '#0ea5e9',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Открыть объект
                    </button>
                  )}
                  {userRole === 'owner' && n.type === 'booking_request' && bookingId && (
                    <button
                      type="button"
                      onClick={() => handleConfirm(bookingId, n.id)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #10b981',
                        color: '#10b981',
                        background: 'transparent',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Подтвердить
                    </button>
                  )}
                  {userRole === 'owner' && n.type === 'booking_request' && bookingId && (
                    <button
                      type="button"
                      onClick={() => handleCancel(bookingId, n.id)}
                      style={{
                        padding: '6px 10px',
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        background: 'transparent',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Отменить
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      ))}
    </div>
  );
}
