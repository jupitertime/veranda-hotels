import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import ReviewForm from '@/features/ReviewForm/ReviewForm';
import { useAppDispatch } from '@/shared/hooks/hooksRedux';
import { createReviewThunk } from '@/entities/review/api/ReviewApi';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import type { ServerResponseType } from '@/shared/types';

export default function WriteReviewPage() {
  const { bookingId = '' } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allowed, setAllowed] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get<ServerResponseType<{ id: string; status: string }>>(`/bookings/${bookingId}`);
        const status = res.data.data?.status;
        if (mounted) setAllowed(status === 'completed');
      } catch (e: any) {
        if (mounted) {
          setAllowed(false);
          setError(e?.response?.data?.message || 'Не удалось проверить бронирование');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [bookingId]);

  return (
    <div style={{ display: 'grid', gap: 16, padding: 16 }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>Написать отзыв</div>
      {loading && <div>Проверка бронирования...</div>}
      {!loading && !allowed && (
        <div style={{ color: '#ef4444' }}>
          {error || 'Оставлять отзыв можно только по завершённым бронированиям'}
        </div>
      )}
      <ReviewForm
        submitText="Отправить отзыв"
        disabled={submitting || !allowed}
        onSubmit={async ({ rating, comment }) => {
          try {
            setSubmitting(true);
            setError(null);
            const res = await dispatch(createReviewThunk({ bookingId, rating, comment }));
            if ((res as any).error) {
              setError((res as any).payload?.message || 'Не удалось отправить отзыв');
            } else {
              navigate(-1);
            }
          } finally {
            setSubmitting(false);
          }
        }}
      />
      {error && <div style={{ color: '#ef4444' }}>{error}</div>}
    </div>
  );
}


