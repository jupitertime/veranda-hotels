import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';
import { axiosInstance, axiosFormInstance } from '@/shared/lib/axiosInstance';
import { searchLocations } from '@/shared/api/locationApi';
import type { ServerResponseType } from '@/shared/types';
import { useAppDispatch } from '@/shared/hooks/hooksRedux';
import { createPropertyThunk } from '@/entities/property/api/PropertyApi';

interface Amenity {
  id: string;
  title: string;
  icon: string;
}

interface LocationSuggestion {
  locationId: string;
  city: string;
  country: string;
  display: string;
  value: string;
  latitude?: number | null;
  longitude?: number | null;
}

const CreatePropertyPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [amenitiesLoading, setAmenitiesLoading] = useState(true);
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>(
    [],
  );
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]); // Для превью
  const [geocodeTimeout, setGeocodeTimeout] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_night: undefined as number | undefined,
    bedrooms: 1,
    bathrooms: 1,
    max_guest: 2,
    square_meters: undefined as number | undefined,
    address: '',
    city: '',
    country: 'Казахстан',
    latitude: 43.238949,
    longitude: 76.889709,
    location_id: '',
    amenity_ids: [] as string[],
  });

  // Загрузка amenities при монтировании
  useEffect(() => {
    const loadAmenities = async () => {
      try {
        const response = await axiosInstance.get<ServerResponseType<Amenity[]>>(
          '/amenities',
        );
        const amenitiesData = response.data?.data || [];
        setAmenities(amenitiesData);
      } catch (error) {
        console.error('Error loading amenities:', error);
        toast.error('Не удалось загрузить список удобств');
      } finally {
        setAmenitiesLoading(false);
      }
    };

    loadAmenities();
  }, []);

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (geocodeTimeout) {
        clearTimeout(geocodeTimeout);
      }
    };
  }, [geocodeTimeout]);

  // Геокодинг для получения координат по адресу
  const geocodeAddress = async (address: string, city: string, country: string) => {
    if (!address.trim() || !city.trim() || !country.trim()) {
      return;
    }

    try {
      // Используем Nominatim (OpenStreetMap) - бесплатный геокодинг API
      const query = `${address}, ${city}, ${country}`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query,
        )}&limit=1`,
        {
          headers: {
            'User-Agent': 'Airbnb Property App', // Требуется Nominatim
          },
        },
      );

      if (!response.ok) {
        throw new Error('Geocoding request failed');
      }

      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);

        if (!isNaN(lat) && !isNaN(lon)) {
          setFormData((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lon,
          }));
        }
      }
    } catch (error) {
      console.error('Error geocoding address:', error);
      // Не показываем ошибку пользователю, так как это не критично
    }
  };

  // Поиск локаций при вводе города
  const handleCitySearch = async (query: string) => {
    if (query.length < 2) {
      setLocationSuggestions([]);
      setShowLocationSuggestions(false);
      return;
    }

    try {
      const suggestions = await searchLocations(query, 5);
      setLocationSuggestions(suggestions);
      setShowLocationSuggestions(true);
    } catch (error) {
      console.error('Error searching locations:', error);
    }
  };

  const handleLocationSelect = (suggestion: LocationSuggestion) => {
    setFormData((prev) => ({
      ...prev,
      location_id: suggestion.locationId,
      city: suggestion.city,
      country: suggestion.country,
      // Автоматически заполняем координаты, если они есть в подсказке
      latitude: suggestion.latitude ?? prev.latitude,
      longitude: suggestion.longitude ?? prev.longitude,
    }));
    setShowLocationSuggestions(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;

    if (name === 'city') {
      handleCitySearch(value);
    }

    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: type === 'number' ? (value ? parseFloat(value) : undefined) : value,
      };

      // Если изменился адрес, город или страна, и location_id не выбран,
      // запускаем геокодинг с задержкой (debounce)
      if (
        (name === 'address' || name === 'city' || name === 'country') &&
        !prev.location_id
      ) {
        // Очищаем предыдущий таймер
        if (geocodeTimeout) {
          clearTimeout(geocodeTimeout);
        }

        // Устанавливаем новый таймер для геокодинга (через 1 секунду после последнего изменения)
        const timeout = setTimeout(() => {
          geocodeAddress(
            name === 'address' ? value : newData.address,
            name === 'city' ? value : newData.city,
            name === 'country' ? value : newData.country,
          );
        }, 1000);

        setGeocodeTimeout(timeout);
      }

      return newData;
    });
  };

  const handleAmenityToggle = (amenityId: string) => {
    setFormData((prev) => ({
      ...prev,
      amenity_ids: prev.amenity_ids.includes(amenityId)
        ? prev.amenity_ids.filter((id) => id !== amenityId)
        : [...prev.amenity_ids, amenityId],
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Ограничиваем количество фотографий до 10
    const totalFiles = photoFiles.length + files.length;
    if (totalFiles > 10) {
      toast.error('Максимум 10 фотографий');
      return;
    }

    const newFiles = [...photoFiles, ...files];
    setPhotoFiles(newFiles);

    // Создаем превью для отображения
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    const newFiles = photoFiles.filter((_, i) => i !== index);
    const newPreviews = photoPreviews.filter((_, i) => i !== index);
    setPhotoFiles(newFiles);
    setPhotoPreviews(newPreviews);
  };

  const setMainPhoto = (index: number) => {
    // Перемещаем выбранное фото в начало массива
    const newFiles = [photoFiles[index], ...photoFiles.filter((_, i) => i !== index)];
    const newPreviews = [
      photoPreviews[index],
      ...photoPreviews.filter((_, i) => i !== index),
    ];
    setPhotoFiles(newFiles);
    setPhotoPreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ВАЛИДАЦИЯ (оставить без изменений)
      if (!formData.title.trim() || formData.title.trim().length < 5) {
        toast.error('Название должно быть не менее 5 символов');
        setLoading(false);
        return;
      }

      if (!formData.description.trim() || formData.description.trim().length < 20) {
        toast.error('Описание должно быть не менее 20 символов');
        setLoading(false);
        return;
      }

      if (!formData.title.trim() || formData.title.trim().length < 5) {
        toast.error('Название должно быть не менее 5 символов');
        setLoading(false);
        return;
      }

      if (!formData.description.trim() || formData.description.trim().length < 20) {
        toast.error('Описание должно быть не менее 20 символов');
        setLoading(false);
        return;
      }

      const pricePerNight = formData.price_per_night;
      if (pricePerNight === undefined || pricePerNight === null || pricePerNight <= 0) {
        toast.error('Укажите корректную цену за ночь (больше 0)');
        setLoading(false);
        return;
      }

      if (formData.square_meters === null || formData.square_meters === undefined || formData.square_meters <= 0 ) {
        toast.error('Укажите площадь недвижимости');
        setLoading(false);
        return;
      }

      if (formData.bedrooms <= 0) {
        toast.error('Укажите количество спален');
        setLoading(false);
        return;
      }

      if (formData.bathrooms <= 0) {
        toast.error('Укажите количество ванных комнат');
        setLoading(false);
        return;
      }

      if (formData.max_guest <= 0) {
        toast.error('Укажите максимальное количество гостей');
        setLoading(false);
        return;
      }

      if (!formData.address?.trim()) {
        toast.error('Укажите адрес недвижимости');
        setLoading(false);
        return;
      }

      if (!formData.city?.trim()) {
        toast.error('Укажите город');
        setLoading(false);
        return;
      }

      if (!formData.country?.trim()) {
        toast.error('Укажите страну');
        setLoading(false);
        return;
      }

      if (!formData.latitude || !formData.longitude) {
        toast.error('Укажите координаты на карте');
        setLoading(false);
        return;
      }

      if (photoFiles.length === 0) {
        toast.error('Добавьте хотя бы одну фотографию');
        setLoading(false);
        return;
      }

      if (formData.amenity_ids.length === 0) {
        toast.error('Выберите хотя бы одно удобство');
        setLoading(false);
        return;
      }

      if (formData.square_meters <= 0) {
        toast.error('Укажите площадь недвижимости');
        setLoading(false);
        return;
      }

      // ПОЛУЧЕНИЕ LOCATION_ID (оставить без изменений)
      let finalLocationId = formData.location_id;
      if (!finalLocationId) {
        if (!formData.city.trim() || !formData.country.trim()) {
          toast.error('Укажите город и страну');
          setLoading(false);
          return;
        }

        try {
          const locationResponse = await axiosInstance.post<
            ServerResponseType<{ id: string; existingId?: string }>
          >('/locations', {
            city: formData.city,
            country: formData.country,
            address: formData.address,
            latitude: formData.latitude,
            longitude: formData.longitude,
          });

          const locationData = locationResponse.data?.data;
          if (locationData && typeof locationData === 'object') {
            finalLocationId =
              (locationData as { existingId?: string; id?: string }).existingId ||
              (locationData as { existingId?: string; id?: string }).id ||
              '';
          } else {
            finalLocationId =
              (locationResponse.data as unknown as { id?: string })?.id || '';
          }

          if (!finalLocationId) {
            throw new Error('Не удалось получить ID локации');
          }
        } catch (error: unknown) {
          toast.error(error?.message || 'Не удалось получить ID локации');
        }
      }

      // ЗАГРУЗКА ФОТО (оставить без изменений)
      let uploadedPhotos: string[] = [];
      let mainPhoto = '';

      if (photoFiles.length > 0) {
        try {
          const photoFormData = new FormData();
          photoFiles.forEach((file) => {
            photoFormData.append('photos', file);
          });

          const uploadResponse = await axiosFormInstance.post<
            ServerResponseType<{
              photos: string[];
              main_photo: string;
            }>
          >('/properties/upload-photos', photoFormData);

          if (uploadResponse.data?.data) {
            uploadedPhotos = uploadResponse.data.data.photos || [];
            mainPhoto = uploadResponse.data.data.main_photo || uploadedPhotos[0] || '';
          }
        } catch (error: unknown) {
          const err = error as {
            response?: { data?: { message?: string } };
            message?: string;
          };
          toast.error(
            err?.response?.data?.message ||
              err?.message ||
              'Ошибка при загрузке фотографий',
          );
          setLoading(false);
          return;
        }
      }

      // СОЗДАНИЕ ОБЪЕКТА ДЛЯ THUNK
      const propertyData = {
        location_id: finalLocationId,
        title: formData.title,
        description: formData.description,
        price_per_night: formData.price_per_night,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        max_guest: formData.max_guest,
        square_meters: formData.square_meters,
        photos: uploadedPhotos,
        main_photo: mainPhoto,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        latitude: formData.latitude,
        longitude: formData.longitude,
        amenity_ids: formData.amenity_ids,
      };

      const result = await dispatch(createPropertyThunk(propertyData)).unwrap();

      toast.success(
        'Недвижимость успешно создана! Она появится после проверки модератором.',
      );

      navigate(`${CLIENT_ROUTES.PROFILE}?section=myProperties`);
    } catch (error: unknown) {
      console.error('Error creating property:', error);
      const err = error as { payload?: { message?: string }; message?: string };
      toast.error(
        err?.payload?.message || err?.message || 'Ошибка при создании недвижимости',
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-surface-dark py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(CLIENT_ROUTES.PROFILE)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary mb-4 transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Назад к профилю
          </button>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Добавить новый объект недвижимости
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Заполните информацию о вашем объекте для аренды
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-surface-dark rounded-3xl border border-gray-100 dark:border-white/5 shadow-lg p-8 space-y-8"
          noValidate
        >
          {/* Основная информация */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <span className="material-symbols-outlined text-primary">info</span>
              Основная информация
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Название объекта *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                placeholder="Например: Уютная квартира в центре Алматы"
                minLength={5}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Описание *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors resize-none"
                placeholder="Опишите ваш объект: особенности, удобства, что включено..."
                minLength={20}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Цена за ночь (₽) *
                </label>
                <input
                  type="number"
                  name="price_per_night"
                  value={formData.price_per_night}
                  onChange={handleChange}
                  required
                  min="0"
                  step="100"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  placeholder="10000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Площадь (м²)
                </label>
                <input
                  type="number"
                  name="square_meters"
                  value={formData.square_meters || ''}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  placeholder="50"
                />
              </div>
            </div>
          </div>

          {/* Характеристики */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <span className="material-symbols-outlined text-primary">home</span>
              Характеристики
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Спальни *
                </label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ванные комнаты *
                </label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Макс. гостей *
                </label>
                <input
                  type="number"
                  name="max_guest"
                  value={formData.max_guest}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Площадь (м²)
                </label>
                <input
                  type="number"
                  name="square_meters"
                  value={formData.square_meters || ''}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Локация */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <span className="material-symbols-outlined text-primary">location_on</span>
              Локация
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Страна *
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  placeholder="Казахстан"
                />
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Город *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  placeholder="Алматы"
                />
                {showLocationSuggestions && locationSuggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-auto">
                    {locationSuggestions.map((suggestion) => (
                      <button
                        key={suggestion.locationId}
                        type="button"
                        onClick={() => handleLocationSelect(suggestion)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        {suggestion.display}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Полный адрес
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                placeholder="Улица, дом, квартира"
              />
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800 dark:text-blue-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">info</span>
                Координаты заполняются автоматически при выборе локации или вводе адреса
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Широта
                </label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  step="0.000001"
                  readOnly={!!formData.location_id}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="43.238949"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Долгота
                </label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  step="0.000001"
                  readOnly={!!formData.location_id}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="76.889709"
                />
              </div>
            </div>
          </div>

          {/* Фото */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <span className="material-symbols-outlined text-primary">
                photo_library
              </span>
              Фотографии
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Загрузить фото
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
              />
            </div>

            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {photoPreviews.map((photo, index) => (
                  <div key={index} className="relative group">
                    {index === 0 && (
                      <span className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-1 rounded z-10">
                        Главное
                      </span>
                    )}
                    <img
                      src={photo}
                      alt={`Фото ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity rounded-lg flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMainPhoto(index)}
                        className="opacity-0 group-hover:opacity-100 bg-white text-gray-900 px-3 py-1 rounded text-sm transition-opacity"
                      >
                        Главное
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="opacity-0 group-hover:opacity-100 bg-red-600 text-white px-3 py-1 rounded text-sm transition-opacity"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Удобства */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <span className="material-symbols-outlined text-primary">star</span>
              Удобства
            </h2>

            {amenitiesLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {amenities.map((amenity) => (
                  <label
                    key={amenity.id}
                    className="flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenity_ids.includes(amenity.id)}
                      onChange={() => handleAmenityToggle(amenity.id)}
                      className="h-5 w-5 text-primary rounded focus:ring-primary border-gray-300 dark:border-gray-600"
                    />
                    <span className="material-symbols-outlined text-gray-600 dark:text-gray-400 truncate max-w-[24px]">
                      {amenity.icon || 'star'}
                    </span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {amenity.title}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Кнопки */}
          <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Создание...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">check</span>
                  Создать объект
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate(CLIENT_ROUTES.PROFILE)}
              className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold py-3 px-6 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Отмена
            </button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">
              info
            </span>
            <div>
              <p className="font-medium text-blue-900 dark:text-blue-300">Важно!</p>
              <p className="text-blue-700 dark:text-blue-400 text-sm mt-1">
                Ваш объект появится на сайте после проверки модератором. Обычно это
                занимает до 24 часов.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePropertyPage;
