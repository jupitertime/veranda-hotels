import { Router } from 'express';
import locationController from '../controllers/location.controller';

const router = Router();

// GET /api/locations - Список городов
router.get('/', locationController.getCities);

// GET /api/locations/search?q=алмат - Поиск локаций для автодополнения
// ВАЖНО: Этот роут должен быть ДО /:id, иначе /search будет восприниматься как :id
router.get('/search', locationController.searchLocations.bind(locationController));

// GET /api/locations/property/:propertyId - Локация по property_id
// ВАЖНО: Этот роут должен быть ДО /:id
router.get('/property/:propertyId', locationController.getLocationByProperty.bind(locationController));

// GET /api/locations/:id - Детали локации
// ВАЖНО: Динамические роуты должны быть последними!
router.get('/:id', locationController.getLocation);

// GET /api/locations/property/:propertyId - Локация по property_id
router.get('/property/:propertyId', locationController.getLocationByProperty.bind(locationController));

// POST /api/locations - Создать локацию
router.post('/', locationController.createLocation);

// PUT /api/locations/:id - Обновить локацию
router.put('/:id', locationController.updateLocation);

// DELETE /api/locations/:id - Удалить локацию
router.delete('/:id', locationController.deleteLocation);

export default router;