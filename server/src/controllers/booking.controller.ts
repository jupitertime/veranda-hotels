import { Request, Response, NextFunction } from 'express';
import { TypedResponse, CreateBookingData, UpdateBookingData } from '../types';
import bookingService from '../services/booking.service';
import formatResponse from '../utils/formatResponse';


export async function createBooking(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { property_id, check_in, check_out, guests_count, special_requests } = req.body;

    if (!property_id || !check_in || !check_out || !guests_count) {
      res.status(400).json(
        formatResponse(400, 'Missing required fields: property_id, check_in, check_out, guests_count', null, null)
      );
      return;
    }

    if (typeof guests_count !== 'number' || guests_count < 1) {
      res.status(400).json(
        formatResponse(400, 'guests_count must be a positive number', null, null)
      );
      return;
    }

    const bookingData: CreateBookingData = {
      property_id,
      check_in,
      check_out,
      guests_count,
      special_requests: special_requests || null
    };

    const booking = await bookingService.createBooking(userId, bookingData);
    res.status(201).json(formatResponse(201, 'Booking created successfully', booking, null));
  } catch (error: any) {
    const message = error.message || 'Failed to create booking';
    const statusCode = error.message?.includes('not found') ? 404 : 
                      error.message?.includes('available') ? 409 : 
                      error.message?.includes('Maximum') ? 400 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}

export async function getBookingById(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    const { id } = req.params;

    if (!id) {
      res.status(400).json(formatResponse(400, 'Booking id is required', null, null));
      return;
    }

    const booking = await bookingService.getBookingById(id, userId || undefined);
    if (!booking) {
      res.status(404).json(formatResponse(404, 'Booking not found', null, null));
      return;
    }

    res.status(200).json(formatResponse(200, 'OK', booking, null));
  } catch (error: any) {
    res.status(500).json(formatResponse(500, 'Failed to get booking', null, error));
  }
}


export async function getUserBookings(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { status } = req.query;
    const bookings = await bookingService.getUserBookings(
      userId,
      status as any
    );

    res.status(200).json(formatResponse(200, 'OK', bookings, null));
  } catch (error: any) {
    console.error('Error in getUserBookings controller:', error);
    const message = error.message || 'Failed to get user bookings';
    res.status(500).json(formatResponse(500, message, null, error));
  }
}


export async function getPropertyBookings(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { propertyId } = req.params;
    if (!propertyId) {
      res.status(400).json(formatResponse(400, 'Property id is required', null, null));
      return;
    }

    const bookings = await bookingService.getPropertyBookings(propertyId, userId);
    res.status(200).json(formatResponse(200, 'OK', bookings, null));
  } catch (error: any) {
    const message = error.message || 'Failed to get property bookings';
    const statusCode = error.message?.includes('not found') || error.message?.includes('denied') ? 404 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}


export async function updateBooking(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    const userRole = res.locals?.user?.role || 'client';
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { id } = req.params;
    if (!id) {
      res.status(400).json(formatResponse(400, 'Booking id is required', null, null));
      return;
    }

    const { status, cancellation_reason, special_requests } = req.body;
    const updateData: UpdateBookingData = {};

    if (status !== undefined) {
      const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
      if (!validStatuses.includes(status)) {
        res.status(400).json(
          formatResponse(400, `Invalid status. Must be one of: ${validStatuses.join(', ')}`, null, null)
        );
        return;
      }
      updateData.status = status;
    }

    if (cancellation_reason !== undefined) {
      updateData.cancellation_reason = cancellation_reason;
    }

    if (special_requests !== undefined) {
      updateData.special_requests = special_requests;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json(formatResponse(400, 'Nothing to update', null, null));
      return;
    }

    const booking = await bookingService.updateBooking(id, userId, userRole, updateData);
    res.status(200).json(formatResponse(200, 'Booking updated successfully', booking, null));
  } catch (error: any) {
    const message = error.message || 'Failed to update booking';
    const statusCode = error.message?.includes('not found') ? 404 :
                      error.message?.includes('denied') ? 403 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}


export async function deleteBooking(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    const userRole = res.locals?.user?.role || 'client';
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { id } = req.params;
    if (!id) {
      res.status(400).json(formatResponse(400, 'Booking id is required', null, null));
      return;
    }

    await bookingService.deleteBooking(id, userId, userRole);
    res.status(200).json(formatResponse(200, 'Booking deleted successfully', null, null));
  } catch (error: any) {
    const message = error.message || 'Failed to delete booking';
    const statusCode = error.message?.includes('not found') ? 404 :
                      error.message?.includes('denied') ? 403 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}


export async function confirmBooking(
  req: Request,
  res: TypedResponse,
  next: NextFunction
): Promise<void> {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) {
      res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
      return;
    }

    const { id } = req.params;
    if (!id) {
      res.status(400).json(formatResponse(400, 'Booking id is required', null, null));
      return;
    }

    const booking = await bookingService.confirmBooking(id, userId);
    res.status(200).json(formatResponse(200, 'Booking confirmed successfully', booking, null));
  } catch (error: any) {
    const message = error.message || 'Failed to confirm booking';
    const statusCode = error.message?.includes('not found') ? 404 :
                      error.message?.includes('denied') ? 403 :
                      error.message?.includes('Only pending') ? 400 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}

