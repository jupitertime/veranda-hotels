// PropertyList.tsx
import React, { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import {
  addFavoriteThunk,
  removeFavoriteThunk,
} from '@/entities/favorite/api/FavoriteApi';
import type { PropertyListItem } from '@/entities/property/model';

interface PropertyListProps {
  properties: PropertyListItem[];
}

const PropertyList: React.FC<PropertyListProps> = ({ properties }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((s) => s.favorites.items);

  // Фильтруем только подтвержденные объекты
  const approvedProperties = useMemo(() => {
    return properties.filter(property => {
      // Если у объекта нет поля is_approved, считаем его подтвержденным
      if (property.is_approved === undefined) return true;
      // Показываем только если is_approved === true
      return property.is_approved === true;
    });
  }, [properties]);

  const handlePropertyClick = useCallback(
    (propertyId: string) => {
      navigate(`/property/${propertyId}`);
    },
    [navigate],
  );

  const handleToggleFavorite = useCallback(
    (e: React.MouseEvent, propertyId: string) => {
      e.stopPropagation();
      const isFav = favorites.some((f) => f.property_id === propertyId);
      if (isFav) {
        dispatch(removeFavoriteThunk(propertyId));
      } else {
        dispatch(addFavoriteThunk(propertyId));
      }
    },
    [dispatch, favorites],
  );

  // Используем отфильтрованный список
  if (approvedProperties.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          Не найдено объектов, соответствующих критериям поиска.
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Попробуйте изменить фильтры.
        </p>
      </div>
    );
  }

  const getFullImageUrl = (path: string | undefined) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${import.meta.env.VITE_API || ''}${path}`;
  };

  return (
    <>
      {approvedProperties.map((property, index) => {
        const isFavorite = favorites.some((f) => f.property_id === property.id);
        const imageUrl =
          property.main_photo || property.photos?.[0] || '/placeholder.jpg';
        const location = property.location
          ? `${property.location.city}, ${property.location.country}`
          : property.address || 'Location not specified';
        
        const priceValue =
          typeof property.price_per_night === 'number'
            ? property.price_per_night
            : typeof property.price_per_night === 'string'
            ? parseFloat(property.price_per_night) || 0
            : 0;
        const price = priceValue > 0 ? priceValue.toLocaleString('ru-RU') : '0';
        
        const rating =
          typeof property.average_rating === 'number'
            ? property.average_rating
            : typeof property.average_rating === 'string'
            ? parseFloat(property.average_rating) || 0
            : 0;
        
        const reviewsCount = property.reviews_count || 0;
        const beds = property.bedrooms || 0;
        const bathrooms = property.bathrooms || 0;

        return (
          <React.Fragment key={property.id}>
            <div
              className="group cursor-pointer"
              onClick={() => handlePropertyClick(property.id)}
            >
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden mb-3">
                {/* Показываем бейдж "На модерации" если объект не подтвержден */}
                {property.is_approved === false && (
                  <div className="absolute top-3 left-3 bg-yellow-500/90 text-white px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider shadow-sm z-10">
                    На модерации
                  </div>
                )}

                <button
                  className={`absolute top-3 right-3 p-2 rounded-full z-10 transition-all ${
                    isFavorite
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-black/20 hover:bg-black/40 text-white'
                  }`}
                  onClick={(e) => handleToggleFavorite(e, property.id)}
                  aria-label={
                    isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'
                  }
                  title={isFavorite ? 'В избранном' : 'Добавить в избранное'}
                >
                  <span
                    className={`material-symbols-outlined text-xl ${
                      isFavorite ? 'filled' : ''
                    }`}
                  >
                    favorite
                  </span>
                </button>

                <div
                  className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                  style={{ backgroundImage: `url("${getFullImageUrl(imageUrl)}")` }}
                >
                  <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black/20 to-transparent opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="material-symbols-outlined text-white drop-shadow-lg">
                      chevron_left
                    </span>
                  </div>
                  <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-black/20 to-transparent opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="material-symbols-outlined text-white drop-shadow-lg">
                      chevron_right
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-1 mb-1">
                    <h3 className="font-bold text-lg leading-tight text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                      {property.title}
                    </h3>
                  </div>

                  <p className="text-gray-500 dark:text-gray-400 text-sm">{location}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
                    {beds} {beds === 1 ? 'спальня' : beds < 5 ? 'спальни' : 'спален'}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
                    {bathrooms} {bathrooms === 1 ? 'ванная' : 'ванные комнаты'}
                  </p>

                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="font-bold text-gray-900 dark:text-white text-lg">
                      {price} ₽
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                      / ночь
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-sm font-medium">
                  <span
                    className="material-symbols-outlined text-sm text-yellow-400 filled"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {!isNaN(rating) && rating > 0 ? rating.toFixed(2) : '0.00'}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    ({reviewsCount})
                  </span>
                </div>
              </div>
            </div>

            {index < approvedProperties.length - 1 && (
              <div className="h-px bg-gray-200 dark:bg-white/10 w-full"></div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

export default React.memo(PropertyList);