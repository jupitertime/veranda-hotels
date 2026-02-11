import React, { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { deleteReviewThunk, fetchReviewsByProperty } from '@/entities/review/api/ReviewApi';
import RatingStars from '@/shared/ui/RatingStars/RatingStars';
import ReviewStats from '@/shared/ui/ReviewStats/ReviewStats';

type Props = {
  propertyId: string;
};

export default function PropertyReviews({ propertyId }: Props) {
  const dispatch = useAppDispatch();
  const { byProperty, loading, error } = useAppSelector((s) => s.reviews);
  const currentUser = useAppSelector((s) => s.user.user);
  const list = byProperty[propertyId] || [];

  useEffect(() => {
    dispatch(fetchReviewsByProperty(propertyId));
  }, [dispatch, propertyId]);

  const average = useMemo(() => {
    if (!list.length) return 0;
    const sum = list.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / list.length) * 10) / 10;
  }, [list]);

  if (loading && !list.length) return <div>Загрузка отзывов...</div>;
  if (error && !list.length) return <div>Ошибка: {error}</div>;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <RatingStars value={average} readOnly size={22} />
        <div style={{ fontWeight: 700 }}>{average.toFixed(1)}</div>
        <div style={{ color: '#64748b' }}>({list.length})</div>
      </div>
      <ReviewStats reviews={list} />
      <div style={{ display: 'grid', gap: 12 }}>
        {list.map((r) => (
          <div key={r.id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <RatingStars value={r.rating} readOnly />
              <span style={{ fontWeight: 600 }}>{r.rating}</span>
            </div>
            <div>{r.comment}</div>
            {(currentUser && (currentUser.role === 'admin' || currentUser.id === r.user_id)) && (
              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => dispatch(deleteReviewThunk(r.id))}
                  style={{ padding: '6px 10px', border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', borderRadius: 6, cursor: 'pointer' }}
                >
                  Удалить
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


