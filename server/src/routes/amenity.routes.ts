import { Router } from 'express';
import AmenityController from '../controllers/amenity.controller';

const amenityRouter = Router();

// GET /api/amenities - Получить все удобства
amenityRouter.get('/', (req, res) => AmenityController.getAllAmenities(req, res));

export default amenityRouter;

