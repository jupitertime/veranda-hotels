/**
 *
 * Поисковая строка с автодополнением городов/стран
 * 
 * Функциональность:
 * - Автодополнение при вводе (минимум 2 символа)
 * - Поддержка клавиатурной навигации (стрелки, Enter, Escape)
 * - Debounce для оптимизации запросов
 * - Выделение совпадающего текста
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { MapPin } from 'lucide-react';
import { searchLocations, type LocationSuggestion } from '@/shared/api/locationApi';

const SearchBar: React.FC = () => {
  const [city, setCity] = useState<string>('');
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<number | null>(null);

  //Debounce функция для задержки запросов автодополнения
  // Предотвращает спам запросами при быстром вводе
   
  const debounceSearch = useCallback((query: string) => {
    // Очищаем предыдущий таймер
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    // Если запрос меньше 2 символов - не ищем
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Устанавливаем новый таймер
    debounceTimerRef.current = window.setTimeout(async () => {
      try {
        const results = await searchLocations(query, 5);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsLoading(false);
      }
    }, 300); // Задержка 300ms
  }, []);

  //Обработчик изменения input
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCity(value);
    debounceSearch(value);
  };

  // Обработчик выбора подсказки
   
  const handleSelectSuggestion = useCallback((suggestion: LocationSuggestion) => {
    setCity(suggestion.value);
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    
    // Фокус на input для удобства
    inputRef.current?.focus();
    
    // Переход на страницу поиска
    navigate(`/search?city=${encodeURIComponent(suggestion.value)}`);
  }, [navigate]);

  //Обработчик submit формы
   
  const handleSearch = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    
    // Если выбрана подсказка - используем её
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      handleSelectSuggestion(suggestions[selectedIndex]);
      return;
    }

    // Иначе используем введенный текст
    if (city.trim()) {
      navigate(`/search?city=${encodeURIComponent(city.trim())}`);
    }
    
    setShowSuggestions(false);
  };

  //Обработчик клавиатуры для навигации по подсказкам
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === 'Enter') {
        handleSearch(e as any);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
        
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSelectSuggestion(suggestions[selectedIndex]);
        } else if (city.trim()) {
          navigate(`/search?city=${encodeURIComponent(city.trim())}`);
          setShowSuggestions(false);
        }
        break;
        
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // Подсветка совпадающего текста в подсказке
   
  const highlightMatch = (text: string, query: string): React.ReactElement => {
    if (!query) return <>{text}</>;
    
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerText.indexOf(lowerQuery);
    
    if (index === -1) return <>{text}</>;
    
    const before = text.substring(0, index);
    const match = text.substring(index, index + query.length);
    const after = text.substring(index + query.length);
    
    return (
      <>
        {before}
        <span className="font-semibold bg-primary/20 text-primary">{match}</span>
        {after}
      </>
    );
  };

  //Закрытие dropdown при клике вне компонента
   
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  //Cleanup debounce timer при размонтировании
   
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex-1 hidden md:flex justify-center items-center mx-auto my-auto w-full">
      <div className="relative w-full max-w-5xl group">
        <form onSubmit={handleSearch} className="relative w-full">
          {/* Иконка поиска */}
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400 text-lg">
              search
            </span>
          </div>

          {/* Input поле */}
          <input
            ref={inputRef}
            className="block w-full pl-12 pr-16 py-3.5 border border-gray-200 dark:border-gray-700 rounded-full leading-6 bg-white dark:bg-surface-dark text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-lg transition-all shadow-sm group-hover:shadow-md"
            placeholder="Укажите город. Например: питер"
            type="text"
            value={city}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) {
                setShowSuggestions(true);
              }
            }}
            autoComplete="off"
            aria-label="Поиск города или страны"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
          />

          {/* Кнопка поиска */}
          <button
            type="submit"
            className="absolute inset-y-2 right-2 bg-primary text-white rounded-full p-2.5 hover:bg-primary/90 transition-colors flex items-center justify-center aspect-square h-[calc(100%-16px)]"
            aria-label="Начать поиск"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_forward</span>
          </button>
        </form>

        {/* Dropdown с подсказками */}
        {showSuggestions && (suggestions.length > 0 || isLoading) && (
          <div
            ref={suggestionsRef}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto"
            role="listbox"
          >
            {isLoading ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                Поиск...
              </div>
            ) : (
              suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.locationId}-${index}`}
                  type="button"
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                    index === selectedIndex ? 'bg-gray-100 dark:bg-gray-800' : ''
                  } ${index === 0 ? 'rounded-t-xl' : ''} ${
                    index === suggestions.length - 1 ? 'rounded-b-xl' : ''
                  }`}
                  onClick={() => handleSelectSuggestion(suggestion)}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  {/* Иконка локации */}
                  <MapPin size={18} className="text-gray-400 flex-shrink-0" />
                  
                  {/* Текст подсказки */}
                  <div className="flex-1 min-w-0">
                    <div className="text-base font-medium text-gray-900 dark:text-white">
                      {highlightMatch(suggestion.display, city)}
                    </div>
                    {suggestion.city !== suggestion.display && (
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {suggestion.country}
                      </div>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
