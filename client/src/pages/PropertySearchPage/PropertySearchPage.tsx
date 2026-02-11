//Страница поиска объектов недвижимости с фильтрами и картой
//Использует entities/property для работы с данными через Redux Toolkit
//Оптимизация:
 //- Использует Redux для управления состоянием
 // - useMemo для преобразования фильтров
 //- useCallback для обработчиков

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { searchPropertiesThunk, setSearchFilters } from '@/entities/property';
import type { SearchFilters } from '@/entities/property/model';
import FilterSidebar from './FilterSideBar';
import PropertyList from './PropertyList';
import MapView from './MapView';


//Локальный интерфейс фильтров для UI (FilterSidebar)
 
interface LocalFilters {
  city: string;
  priceMin: number;
  priceMax: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  squareFeet: [number, number];
  propertyType: string[];
  amenities: string[];
  availableFrom: string;
  resultCount?: number;
}

//Адаптер: преобразование LocalFilters в SearchFilters для API
// Пустые строки преобразуются в undefined, чтобы не передавать их в API
 
const adaptFiltersToSearch = (localFilters: LocalFilters): SearchFilters => {
  const filters: SearchFilters = {
    sort: 'newest',
    page: 1,
    limit: 20,
  };

  // Добавляем city только если он не пустой
  // Приводим к правильному регистру (первая буква заглавная) для корректного поиска
  if (localFilters.city && localFilters.city.trim()) {
    const cityTrimmed = localFilters.city.trim();
    // Делаем первую букву заглавной: "алматы" -> "Алматы"
    filters.city = cityTrimmed.charAt(0).toUpperCase() + cityTrimmed.slice(1).toLowerCase();
  }

  // Добавляем фильтры цен
  if (localFilters.priceMin > 0) {
    filters.price_min = localFilters.priceMin;
  }
  
  // Передаем priceMax если он задан (меньше максимального значения по умолчанию)
  if (localFilters.priceMax && localFilters.priceMax < 100000) {
    filters.price_max = localFilters.priceMax;
  }
  
  // Передаем bedrooms если он >= 1 (минимум 1 спальня)
  if (localFilters.bedrooms >= 1) {
    filters.bedrooms = localFilters.bedrooms;
  }
  
  if (localFilters.bathrooms > 0) {
    filters.bathrooms = localFilters.bathrooms;
  }
  
  if (localFilters.propertyType.length > 0) {
    filters.property_type = localFilters.propertyType;
  }
  
  if (localFilters.amenities.length > 0) {
    filters.amenity_ids = localFilters.amenities;
  }
  
  if (localFilters.availableFrom) {
    filters.check_in = localFilters.availableFrom;
  }

  return filters;
};


 //Функциональность:
 //- Поиск properties с фильтрами
 //- Отображение на карте (MapView)
 //- Отображение списком (PropertyList)
 //- Фильтрация через FilterSidebar

const PropertySearchPage = () => {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const cityFromUrl = searchParams.get('city') || '';
  const highlightIdFromUrl = searchParams.get('highlight') || null;

  // === REDUX STATE ===
  const searchResults = useAppSelector((state) => state.property.searchResults);
  const searchLoading = useAppSelector((state) => state.property.searchLoading);
  const searchError = useAppSelector((state) => state.property.searchError);

  // === LOCAL UI STATE ===
  const [showFilters, setShowFilters] = useState(true);
  const [localFilters, setLocalFilters] = useState<LocalFilters>({
    city: cityFromUrl,
    priceMin: 0,
    priceMax: 100000,
    bedrooms: 1,
    beds: 2,
    bathrooms: 0,
    squareFeet: [0, 5000],
    propertyType: [],
    amenities: [],
    availableFrom: '',
    resultCount: 148
  });

  const [resultCount, setResultCount] = useState(148);

  // Фильтруем только подтвержденные объекты
  const filteredProperties = useMemo(() => {
    if (!searchResults || searchResults.length === 0) return [];
    
    return searchResults.filter(property => {
      if (property.is_approved === undefined) return true;
      return property.is_approved === true;
    });
  }, [searchResults]);

  const adaptedFilters = useMemo(
    () => {
      const filtersForSearch: Omit<LocalFilters, 'resultCount'> = {
        city: localFilters.city,
        priceMin: localFilters.priceMin,
        priceMax: localFilters.priceMax,
        bedrooms: localFilters.bedrooms,
        beds: localFilters.beds,
        bathrooms: localFilters.bathrooms,
        squareFeet: localFilters.squareFeet,
        propertyType: localFilters.propertyType,
        amenities: localFilters.amenities,
        availableFrom: localFilters.availableFrom
      };
      return adaptFiltersToSearch(filtersForSearch as LocalFilters);
    },
    [
      localFilters.city,
      localFilters.priceMin,
      localFilters.priceMax,
      localFilters.bedrooms,
      localFilters.beds,
      localFilters.bathrooms,
      localFilters.squareFeet,
      localFilters.propertyType,
      localFilters.amenities,
      localFilters.availableFrom
    ]
  );

  useEffect(() => {
    if (cityFromUrl && cityFromUrl !== localFilters.city) {
      setLocalFilters(prev => ({
        ...prev,
        city: cityFromUrl
      }));
    }
  }, [cityFromUrl]);

  // Обновляем счетчик на основе отфильтрованных данных
  useEffect(() => {
    if (!searchLoading && !searchError) {
      setResultCount(filteredProperties.length);
    }
  }, [filteredProperties.length, searchLoading, searchError]);

  const adaptedFiltersString = useMemo(() => JSON.stringify(adaptedFilters), [adaptedFilters]);
  const prevFiltersRef = useRef<string>('');

  useEffect(() => {
    if (prevFiltersRef.current === adaptedFiltersString) return;
    prevFiltersRef.current = adaptedFiltersString;

    if (import.meta.env.DEV) {
      console.log('🔍 PropertySearchPage: Выполняем поиск с фильтрами:', adaptedFilters);
    }

    dispatch(setSearchFilters(adaptedFilters));
    dispatch(searchPropertiesThunk(adaptedFilters));
  }, [dispatch, adaptedFilters, adaptedFiltersString]);

  const handleFilterChange = useCallback((newFilters: Partial<LocalFilters>) => {
    setLocalFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const handleResetFilters = useCallback(() => {
    const resetFilters: LocalFilters = {
      city: cityFromUrl,
      priceMin: 0,
      priceMax: 100000,
      bedrooms: 1,
      beds: 2,
      bathrooms: 0,
      squareFeet: [0, 5000],
      propertyType: [],
      amenities: [],
      availableFrom: '',
      resultCount: 148
    };
    setLocalFilters(resetFilters);
  }, [cityFromUrl]);

  return (
    <main className="fixed inset-0 top-16 flex flex-1 overflow-hidden bg-background-light dark:bg-background-dark" style={{ width: '100vw', height: 'calc(100vh - 64px)', zIndex: 1 }}>
      {/* Left Panel: Filters */}
      {showFilters && (
        <aside className="hidden lg:flex w-72 flex-col border-r border-gray-200 dark:border-white/10 bg-surface-light dark:bg-background-dark z-10 flex-shrink-0">
          <FilterSidebar
            filters={{ ...localFilters, resultCount: filteredProperties.length }} // Используем реальное количество
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            onToggle={() => setShowFilters(false)}
          />
        </aside>
      )}
      
      {/* Center Panel: Map */}
      <section className="flex-1 relative bg-[#1c2427] overflow-hidden">
        {!showFilters && (
          <button
            onClick={() => setShowFilters(true)}
            className="absolute top-4 left-4 z-30 bg-surface-light dark:bg-surface-dark text-gray-900 dark:text-white px-3 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-gray-800/50 group"
            aria-label="Показать фильтры"
          >
            <span className="material-symbols-outlined text-base group-hover:scale-110 transition-transform">tune</span>
            <span className="font-medium text-sm">Фильтры</span>
          </button>
        )}
        <MapView
          properties={filteredProperties} // На карте показываем все
          city={cityFromUrl || localFilters.city}
          highlightPropertyId={highlightIdFromUrl}
        />
      </section>

      {/* Right Panel: Results List */}
      <aside className="w-full lg:w-[420px] bg-surface-light dark:bg-background-dark border-l border-gray-200 dark:border-white/10 flex flex-col z-10 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/10 flex justify-between items-center bg-surface-light dark:bg-background-dark sticky top-0 z-20">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {searchLoading 
              ? 'Загрузка...' 
              : searchError 
                ? 'Ошибка загрузки'
                : filteredProperties.length > 0 
                  ? `Найдено ${filteredProperties.length} ${filteredProperties.length === 1 ? 'объект' : filteredProperties.length < 5 ? 'объекта' : 'объектов'}`
                  : 'Найдено 0 объектов'
            }
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowFilters(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full lg:hidden transition-colors"
              aria-label="Закрыть фильтры"
            >
              <X size={20} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {searchError && (
            <div className="m-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400">
              <strong className="block mb-1">Ошибка:</strong> {searchError}
              <br />
              <small className="text-sm opacity-75">Проверьте консоль браузера (F12) для подробностей</small>
            </div>
          )}

          {searchLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Загрузка объектов...</p>
              </div>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500 dark:text-gray-400">Не найдено объектов, соответствующих критериям поиска.</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Попробуйте изменить фильтры.</p>
            </div>
          ) : (
            <div className="p-4 space-y-6">
              <PropertyList properties={filteredProperties} />
            </div>
          )}
        </div>

        {!searchLoading && !searchError && filteredProperties.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-surface-light dark:bg-surface-dark text-center text-xs text-gray-500 dark:text-gray-400">
            Показано 1 – {Math.min(filteredProperties.length, 20)} из {filteredProperties.length} объектов
          </div>
        )}
      </aside>
    </main>
  );
};

export default PropertySearchPage;
