//Property - Public API
//Экспорт всех публичных частей entity для использования в других слоях
// Публичный API для работы с properties из других слоев (pages, features, widgets)
 

// Экспорт типов
export type {
  PropertyListItem,
  PropertyDetail,
  PropertyLocation,
  PropertyOwner,
  PropertyAmenity,
  SearchFilters,
  PropertyPagination,
  SearchPropertiesResponse,
  GetPropertyByIdResponse,
} from './model';

// Экспорт actions
export {
  setSearchFilters,
  clearSearchResults,
  clearCurrentProperty,
  resetPropertyState,
} from './slice/propertySlice';

// Экспорт thunks
export {
  searchPropertiesThunk,
  fetchPropertyByIdThunk,
  fetchMyPropertiesThunk,
} from './api/PropertyApi';

// Экспорт reducer (для store)
export { propertyReducer } from './slice/propertySlice';

