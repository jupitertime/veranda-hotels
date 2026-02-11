import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Map, { Marker, Popup, NavigationControl, FullscreenControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './MapView.css';
import { getCityCoordinates } from '@/shared/utils/cityCoordinates';

// MapView - компонент для отображения properties на карте Mapbox
// Он Ожидает PropertyListItem с обязательными latitude и longitude
//Если координаты в location, они должны быть извлечены заранее в PropertyApi
//Если нет properties, но указан city - центрирует карту на этот город

import type { PropertyListItem } from '@/entities/property/model';

interface MapViewProps {
  properties: PropertyListItem[];
  city?: string; // Город для центрирования карты, если нет properties
  highlightPropertyId?: string | null; // ID объекта для автоматического выделения и центрирования
}

const MapView = ({ properties, city, highlightPropertyId }: MapViewProps) => {
  const navigate = useNavigate();
  const [selectedProperty, setSelectedProperty] = useState<PropertyListItem | null>(null);
  const [viewState, setViewState] = useState({
    longitude: 76.9458, // Алматы по умолчанию
    latitude: 43.2220,
    zoom: 10
  });

  // Mapbox token из .env
  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

  // Обработчик клика по маркеру
  const handleMarkerClick = useCallback((property: PropertyListItem) => {
    // Проверяем наличие координат
    if (!property.latitude || !property.longitude) {
      console.warn('Property missing coordinates:', property.id);
      return;
    }

    setSelectedProperty(property);
    // Центрируем карту на выбранном объекте
    setViewState({
      longitude: property.longitude,
      latitude: property.latitude,
      zoom: 13
    });
  }, []);

  // Обработчик закрытия popup
  const handleClosePopup = useCallback(() => {
    setSelectedProperty(null);
  }, []);

  // Обработчик клика на "View Details"
  const handleViewDetails = useCallback((propertyId: string) => {
    navigate(`/property/${propertyId}`);
    handleClosePopup(); // Закрываем попап при переходе
  }, [navigate, handleClosePopup]);

  // Обработчик клика на "Забронировать"
  const handleBook = useCallback((propertyId: string) => {
    navigate(`/property/${propertyId}`);
  }, [navigate]);

  // Вычисляем центр карты на основе properties или city
  // useMemo кэширует результат вычисления
  const mapCenter = useMemo(() => {
    // Фильтруем properties с валидными координатами
    const validProperties = properties.filter(
      (p) => p.latitude != null && p.longitude != null && 
             !isNaN(p.latitude) && !isNaN(p.longitude)
    );

    // Если есть properties - центрируем по ним
    if (validProperties.length > 0) {
      const avgLng = validProperties.reduce((sum, p) => sum + (p.longitude || 0), 0) / validProperties.length;
      const avgLat = validProperties.reduce((sum, p) => sum + (p.latitude || 0), 0) / validProperties.length;

      return {
        longitude: avgLng,
        latitude: avgLat,
        zoom: 11
      };
    }

    // Если нет properties, но есть city - пытаемся найти координаты города
    if (city) {
      const cityCoords = getCityCoordinates(city);
      if (cityCoords) {
        return cityCoords;
      }
    }

    // Дефолтный центр (Алматы) только если нет ни properties, ни city
    return { longitude: 76.9458, latitude: 43.2220, zoom: 10 };
  }, [properties, city]);

  // Обновляем viewState при изменении properties или city (если карта еще не была перемещена пользователем)
  // ВАЖНО: Обновляем карту даже когда нет properties, если есть city
  useEffect(() => {
    // Обновляем центр карты если:
    // 1. Есть properties, или
    // 2. Нет properties но есть city (чтобы показать правильный город даже без объектов)
    if ((properties.length > 0 || city) && !selectedProperty) {
      setViewState(prev => ({
        ...mapCenter,
        zoom: prev.zoom || mapCenter.zoom
      }));
    }
  }, [properties.length, city, mapCenter, selectedProperty]);

  // Автоматически выделяем объект при наличии highlightPropertyId
  useEffect(() => {
    if (highlightPropertyId && properties.length > 0) {
      const propertyToHighlight = properties.find(p => p.id === highlightPropertyId);
      if (propertyToHighlight && propertyToHighlight.latitude && propertyToHighlight.longitude) {
        // Открываем попап для выделенного объекта
        handleMarkerClick(propertyToHighlight);
      }
    }
  }, [highlightPropertyId, properties]);

  // Если нет токена - показываем предупреждение
  if (!MAPBOX_TOKEN) {
    return (
      <div className="map-error">
        <h3>⚠️ Mapbox Token не найден</h3>
        <p>Добавь VITE_MAPBOX_TOKEN в файл .env:</p>
        <code>VITE_MAPBOX_TOKEN=pk.your_token_here</code>
      </div>
    );
  }

  return (
    <div className="map-view">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        // Альтернативные стили:
        // mapStyle="mapbox://styles/mapbox/light-v11"
        // mapStyle="mapbox://styles/mapbox/dark-v11"
        // mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
      >
        {/* Контролы навигации */}
        <NavigationControl position="top-right" />
        <FullscreenControl position="top-right" />

        {/* Маркеры для каждого property */}
        {/* Фильтруем properties с валидными координатами */}
        {properties
          .filter((p) => p.latitude != null && p.longitude != null && 
                         !isNaN(p.latitude) && !isNaN(p.longitude))
          .map((property) => (
            <Marker
              key={property.id}
              longitude={property.longitude!}
              latitude={property.latitude!}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                handleMarkerClick(property);
              }}
            >
              <div className="custom-marker">
                <div className="marker-price">
                  ₽{property.price_per_night}
                </div>
              </div>
            </Marker>
          ))}

        {/* Popup при клике на маркер */}
        {selectedProperty && selectedProperty.latitude && selectedProperty.longitude && (
          <Popup
            longitude={selectedProperty.longitude}
            latitude={selectedProperty.latitude}
            anchor="bottom"
            onClose={handleClosePopup}
            closeButton={true}
            closeOnClick={false}
            offset={25}
          >
            <div className="property-popup">
              <img
                src={selectedProperty.main_photo || '/placeholder.jpg'}
                alt={selectedProperty.title}
                className="popup-image"
              />
              <div className="popup-content">
                <h4 className="popup-title">{selectedProperty.title}</h4>
                <p className="popup-address">{selectedProperty.address}</p>
                <div className="popup-details">
                  <span>🛏️ {selectedProperty.bedrooms} beds</span>
                  <span>🚿 {selectedProperty.bathrooms} baths</span>
                </div>
                <div className="popup-footer">
                  <span className="popup-price">
                    {selectedProperty.price_per_night.toLocaleString('ru-RU')} ₽/ночь
                  </span>
                  <div className="popup-buttons">
                    <button
                      className="book-btn"
                      onClick={() => handleBook(selectedProperty.id)}
                    >
                      Забронировать
                    </button>
                    <button
                      className="view-details-btn"
                      onClick={() => handleViewDetails(selectedProperty.id)}
                    >
                      Подробнее
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Счетчик объектов */}
      <div className="map-overlay">
        <div className="property-count">
          📍 {properties.length} properties on map
        </div>
      </div>
    </div>
  );
};

export default MapView;