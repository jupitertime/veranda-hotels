//COMPONENT: FilterSidebar
// Боковая панель фильтров для PropertySearchPage

import { useState, useEffect } from 'react';
import { getAmenitiesThunk } from '@/entities/amenity/api/AmenityApi';
import type { Amenity } from '@/entities/amenity/model';

interface FilterSidebarProps {
  filters: any;
  onFilterChange: (filters: any) => void;
  onReset: () => void;
  onToggle?: () => void;
}

const FilterSidebar = ({ filters, onFilterChange, onReset, onToggle }: FilterSidebarProps) => {
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loadingAmenities, setLoadingAmenities] = useState(true);
  const [errorAmenities, setErrorAmenities] = useState<string | null>(null);


  // Загружаем удобства из базы данных при монтировании
  useEffect(() => {
    const loadAmenities = async () => {
      setLoadingAmenities(true);
      setErrorAmenities(null);
      
      try {
        const data = await getAmenitiesThunk();
        setAmenities(data);
      } catch (error) {
        console.error('Failed to load amenities:', error);
        setErrorAmenities('Не удалось загрузить список удобств');
        // Можно использовать заглушку на случай ошибки
        setAmenities([
          { id: 'fa20224a-f940-4b7f-8960-afbddd0d6cea', title: 'Wi-Fi', icon: 'wifi' },
          { id: '8a744915-f1eb-461a-9da4-44bfc07ae4af', title: 'Бассейн', icon: 'pool' },
          { id: 'be1eb7e4-1be4-45da-98d2-3637d5fd2822', title: 'Кухня', icon: 'kitchen' },
          { id: '5f33a713-8bae-43a2-a3de-df774544a3f0', title: 'Мангал', icon: 'bbq' },
          { id: 'f59fbe63-7248-4962-80a2-343d526bccc5', title: 'Парковка', icon: 'parking' }
        ]);
      } finally {
        setLoadingAmenities(false);
      }
    };
    
    loadAmenities();
  }, []);

  const togglePropertyType = (type: string) => {
    const currentTypes = filters.propertyType || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter((t: string) => t !== type)
      : [...currentTypes, type];
    onFilterChange({ propertyType: newTypes });
  };

  const toggleAmenity = (amenityId: string) => {
    const currentAmenities = filters.amenities || [];
    const newAmenities = currentAmenities.includes(amenityId)
      ? currentAmenities.filter((a: string) => a !== amenityId)
      : [...currentAmenities, amenityId];
    onFilterChange({ amenities: newAmenities });
  };

  const handleBedroomsChange = (delta: number) => {
    const current = filters.bedrooms || 1;
    const newValue = Math.max(1, current + delta);
    onFilterChange({ bedrooms: newValue });
  };

  const handleBathRoomsChange = (delta: number) => {
    const current = filters.bathrooms || 1;
    const newValue = Math.max(1, current + delta);
    onFilterChange({ bathrooms: newValue });
  };

  // Первые 4 удобства для показа по умолчанию
  const defaultAmenities = amenities.slice(0, 4);

  // Получаем иконку по названию
  const getIcon = (iconName: string) => {
    const iconMap: Record<string, string> = {
      wifi: 'wifi',
      pool: 'pool',
      kitchen: 'kitchen',
      bbq: 'outdoor_grill',
      parking: 'local_parking',
    };
    
    return iconMap[iconName] || 'check_box';
  };

  return (
    <>
      <div className="flex flex-col h-full bg-surface-light dark:bg-background-dark custom-scrollbar overflow-y-auto pb-4">
        <div className="p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            {onToggle ? (
              <button
                onClick={onToggle}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary transition-colors cursor-pointer flex items-center gap-2 group"
                aria-label="Скрыть фильтры"
              >
                <span>Фильтры</span>
                <span className="material-symbols-outlined text-sm opacity-70 group-hover:opacity-100 transition-opacity">chevron_left</span>
              </button>
            ) : (
              <h2 className="text-sm text-gray-500 dark:text-gray-400 font-medium">Фильтры</h2>
            )}
            <button 
              onClick={onReset}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
            >
              Сбросить
            </button>
          </div>

          {/* Price Range - уменьшенные отступы */}
          <div className="mb-5 border-b border-gray-200 dark:border-white/10 pb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Ценовой диапазон</h3>
            {/* Visual bar chart representation (гистограмма) */}
            <div className="h-12 flex items-end gap-1 mb-3 px-2">
              <div className="w-1/6 bg-primary/20 h-3 rounded-t-sm"></div>
              <div className="w-1/6 bg-primary/20 h-6 rounded-t-sm"></div>
              <div className="w-1/6 bg-primary/60 h-9 rounded-t-sm"></div>
              <div className="w-1/6 bg-primary h-12 rounded-t-sm"></div>
              <div className="w-1/6 bg-primary/60 h-8 rounded-t-sm"></div>
              <div className="w-1/6 bg-primary/20 h-5 rounded-t-sm"></div>
            </div>
            {/* Min/Max inputs */}
            <div className="flex items-center justify-between gap-3">
              <div className="border border-gray-300 dark:border-white/20 rounded-lg px-3 py-1.5 w-full bg-transparent focus-within:border-primary transition-colors">
                <label className="text-[10px] uppercase text-gray-500 dark:text-gray-400 block mb-0.5">Мин</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    value={filters.priceMin || 0}
                    onChange={(e) => {
                      const inputValue = e.target.value;
                      if (inputValue === '') {
                        return; // Разрешаем пустое значение во время ввода
                      }
                      const value = Math.max(0, Math.min(100000, parseInt(inputValue) || 0));
                      onFilterChange({ priceMin: value });
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '') {
                        onFilterChange({ priceMin: 0 });
                      }
                    }}
                    className="text-sm font-medium text-gray-900 dark:text-white bg-transparent border-none outline-none w-full p-0"
                    placeholder="0"
                  />
                  <span className="text-xs text-gray-500 dark:text-gray-400">₽</span>
                </div>
              </div>
              <div className="text-gray-400 text-lg">-</div>
              <div className="border border-gray-300 dark:border-white/20 rounded-lg px-3 py-1.5 w-full bg-transparent focus-within:border-primary transition-colors">
                <label className="text-[10px] uppercase text-gray-500 dark:text-gray-400 block mb-0.5">Макс</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    value={filters.priceMax || 100000}
                    onChange={(e) => {
                      const inputValue = e.target.value;
                      if (inputValue === '') {
                        return; // Разрешаем пустое значение во время ввода
                      }
                      const value = Math.max(0, Math.min(100000, parseInt(inputValue) || 100000));
                      onFilterChange({ priceMax: value });
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '') {
                        onFilterChange({ priceMax: 100000 });
                      }
                    }}
                    className="text-sm font-medium text-gray-900 dark:text-white bg-transparent border-none outline-none w-full p-0"
                    placeholder="100000"
                  />
                  <span className="text-xs text-gray-500 dark:text-gray-400">₽</span>
                </div>
              </div>
            </div>
          </div>


          {/* Amenities - Удобства из базы данных */}
          <div className="mb-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
              Удобства 
              {loadingAmenities && ' (загрузка...)'}
              {errorAmenities && ' (ошибка)'}
            </h3>
            
            {loadingAmenities ? (
              <div className="flex items-center justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">
                  Загрузка удобств...
                </span>
              </div>
            ) : errorAmenities ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-3">
                <p className="text-sm text-red-700 dark:text-red-400">{errorAmenities}</p>
              </div>
            ) : amenities.length === 0 ? (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                Нет доступных удобств
              </div>
            ) : (
              <div className="space-y-2">
                {showAllAmenities ? (
                  // Показываем все удобства из базы
                  amenities.map(amenity => (
                    <label 
                      key={amenity.id}
                      className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-white/5 rounded-lg p-2 transition-colors"
                    >
                      <input 
                        type="checkbox"
                        checked={filters.amenities?.includes(amenity.id) || false}
                        onChange={() => toggleAmenity(amenity.id)}
                        className="w-4 h-4 rounded border-gray-300 dark:border-white/20 bg-transparent text-primary focus:ring-primary/50 cursor-pointer"
                      />
                      <div className="flex items-center gap-2 flex-1">
                        <span className="material-symbols-outlined text-lg text-gray-600 dark:text-gray-400">
                          {getIcon(amenity.icon)}
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-white transition-colors">
                          {amenity.title}
                        </span>
                      </div>
                    </label>
                  ))
                ) : (
                  // Показываем первые 4 удобства
                  defaultAmenities.map(amenity => (
                    <label 
                      key={amenity.id}
                      className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-white/5 rounded-lg p-2 transition-colors"
                    >
                      <input 
                        type="checkbox"
                        checked={filters.amenities?.includes(amenity.id) || false}
                        onChange={() => toggleAmenity(amenity.id)}
                        className="w-4 h-4 rounded border-gray-300 dark:border-white/20 bg-transparent text-primary focus:ring-primary/50 cursor-pointer"
                      />
                      <div className="flex items-center gap-2 flex-1">
                        <span className="material-symbols-outlined text-lg text-gray-600 dark:text-gray-400">
                          {getIcon(amenity.icon)}
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-white transition-colors">
                          {amenity.title}
                        </span>
                      </div>
                    </label>
                  ))
                )}
              </div>
            )}
            
            {!loadingAmenities && amenities.length > 4 && (
              <>
                {!showAllAmenities ? (
                  <button 
                    onClick={() => setShowAllAmenities(true)}
                    className="mt-3 text-sm font-semibold hover:text-primary transition-colors text-gray-700 dark:text-gray-400 flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-base">expand_more</span>
                    Показать все {amenities.length} удобств
                  </button>
                ) : (
                  <button 
                    onClick={() => setShowAllAmenities(false)}
                    className="mt-3 text-sm font-semibold hover:text-primary transition-colors text-gray-700 dark:text-gray-400 flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-base">expand_less</span>
                    Скрыть
                  </button>
                )}
              </>
            )}
          </div>

          {/* Rooms and beds - уменьшенные отступы */}
          <div className="border-t border-gray-200 dark:border-white/10 pt-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Спальни и ванные комнаты</h3>
            
            {/* Bedrooms */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-700 dark:text-gray-300">Спальни</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleBedroomsChange(-1)}
                  className="w-8 h-8 rounded-full border border-gray-500 dark:border-gray-500 flex items-center justify-center hover:border-white text-gray-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-base">remove</span>
                </button>
              <span className="text-sm font-medium w-8 text-center text-gray-900 dark:text-white">
                {filters.bedrooms || 1}
              </span>
                <button 
                  onClick={() => handleBedroomsChange(1)}
                  className="w-8 h-8 rounded-full border border-gray-500 dark:border-gray-500 flex items-center justify-center hover:border-white text-gray-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                </button>
              </div>
            </div>

            {/* Beds */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">Ванная комната</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleBathRoomsChange(-1)}
                  className="w-8 h-8 rounded-full border border-gray-500 dark:border-gray-500 flex items-center justify-center hover:border-white text-gray-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-base">remove</span>
                </button>
                <span className="text-sm font-medium w-8 text-center text-gray-900 dark:text-white">
                  {filters.bathrooms || 1}
                </span>
                <button 
                  onClick={() => handleBathRoomsChange(1)}
                  className="w-8 h-8 rounded-full border border-gray-500 dark:border-gray-500 flex items-center justify-center hover:border-white text-gray-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer button */}
        <div className="mt-auto px-5 pt-0 pb-4">
          <button className="w-full bg-surface-dark dark:bg-surface-dark border border-gray-600 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-400 text-white py-3 rounded-lg font-semibold transition-colors">
            Показать {filters.resultCount || 0} объектов
          </button>
        </div>
      </div>

    </>
  );
};

export default FilterSidebar;