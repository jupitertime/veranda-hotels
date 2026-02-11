import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { fetchMyFavorites, removeFavoriteThunk } from '@/entities/favorite/api/FavoriteApi';
import RatingStars from '@/shared/ui/RatingStars/RatingStars';

export default function FavoritesPage() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((s) => s.favorites);
  const { isInitialized, isLogged } = useAppSelector((s) => s.user);

  useEffect(() => {
    if (isInitialized && isLogged) {
      dispatch(fetchMyFavorites());
    }
  }, [dispatch, isInitialized, isLogged]);

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  if (!items.length) return <div>Избранных объектов нет</div>;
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
    <div style={{ display: 'grid', gap: 16 }}>
      {items.map((fav) => (
        <div key={fav.id} style={{ display: 'flex', gap: 16, alignItems: 'center', border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
          {fav.property?.main_photo ? (
            <img src={getAvatarUrl(fav.property.main_photo)} alt={fav.property.title} style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8 }} />
          ) : (
            <div style={{ width: 96, height: 96, background: '#e5e7eb', borderRadius: 8 }} />
          )}
          <div style={{ flex: 1, display: 'grid', gap: 6 }}>
            <div style={{ fontWeight: 600 }}>{fav.property?.title || 'Объект'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <RatingStars value={fav.property?.average_rating || 0} readOnly />
              <span>{fav.property?.average_rating?.toFixed ? fav.property.average_rating.toFixed(1) : fav.property?.average_rating}</span>
              <span style={{ color: '#6b7280' }}>({fav.property?.reviews_count || 0})</span>
            </div>
            <div style={{ color: '#111827' }}>{fav.property?.price_per_night} ₽/ночь</div>
          </div>
          <button
            type="button"
            onClick={() => dispatch(removeFavoriteThunk(fav.property_id))}
            style={{ padding: '8px 12px', border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', borderRadius: 6, cursor: 'pointer' }}
          >
            Удалить
          </button>
        </div>
      ))}
    </div>
  );
}


