import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import RatingStars from '@/shared/ui/RatingStars/RatingStars';
import { deleteReviewThunk, fetchMyReviews, updateReviewThunk } from '@/entities/review/api/ReviewApi';
import ReviewForm from '@/features/ReviewForm/ReviewForm';
import { toast } from 'react-toastify';

export default function MyReviewsPage() {
  const dispatch = useAppDispatch();
  const { mine, loading, error } = useAppSelector((s) => s.reviews);
  const user = useAppSelector((s) => s.user.user);
  const [editId, setEditId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const editing = mine.find((r) => r.id === editId) || null;

  const handleDelete = async (reviewId: string) => {
    if (deletingIds.has(reviewId)) return; // Уже удаляется
    setDeletingIds((prev) => new Set(prev).add(reviewId));
    try {
      await dispatch(deleteReviewThunk(reviewId)).unwrap();
    } catch (err) {
      console.error('Failed to delete review:', err);
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(reviewId);
        return next;
      });
    }
  };

  useEffect(() => {
    if (user) dispatch(fetchMyReviews());
  }, [dispatch, user]);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ fontSize: 18, fontWeight: 600 }}>Мои отзывы</div>
      {!user ? (
        <div>Войдите, чтобы увидеть свои отзывы</div>
      ) : (
        <>
          {loading && <div>Загрузка...</div>}
          {error && <div>Ошибка: {error}</div>}
          {!loading && !error && !mine.length && <div>У вас пока нет отзывов</div>}
          <div style={{ display: 'grid', gap: 12 }}>
            {mine.map((r) => (
              <div key={r.id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RatingStars value={r.rating} readOnly />
                  <span>{r.rating}</span>
                </div>
                <div style={{ marginTop: 8 }}>{r.comment}</div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setEditId(r.id)}
                    style={{ padding: '6px 10px', border: '1px solid #0ea5e9', color: '#0ea5e9', background: 'transparent', borderRadius: 6, cursor: 'pointer' }}
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    disabled={deletingIds.has(r.id)}
                    style={{ 
                      padding: '6px 10px', 
                      border: '1px solid #ef4444', 
                      color: deletingIds.has(r.id) ? '#9ca3af' : '#ef4444', 
                      background: 'transparent', 
                      borderRadius: 6, 
                      cursor: deletingIds.has(r.id) ? 'not-allowed' : 'pointer',
                      opacity: deletingIds.has(r.id) ? 0.6 : 1
                    }}
                  >
                    {deletingIds.has(r.id) ? 'Удаление...' : 'Удалить'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          {editing && (
            <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>Редактировать отзыв</div>
              <ReviewForm
                initialRating={editing.rating}
                initialComment={editing.comment}
                submitText="Сохранить"
                onSubmit={async ({ rating, comment }) => {
                  await dispatch(updateReviewThunk({ id: editing.id, rating, comment }));
                  setEditId(null);
                  toast.success('Отзыв успешно обновлен');
                }}
              />
              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setEditId(null)}
                  style={{ padding: '6px 10px', border: '1px solid #64748b', color: '#64748b', background: 'transparent', borderRadius: 6, cursor: 'pointer' }}
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>Пример звёзд:</span>
        <RatingStars value={4.7} readOnly />
        <span>4.7</span>
      </div>
    </div>
  );
}


