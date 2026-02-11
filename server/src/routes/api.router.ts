import { Router } from 'express';
import authRouter from './auth.router';
import propertiesRouter from './properties.route';
import bookingRouter from './booking.routes';
import locationRouter from './location.routes';
// import taskRouter from './task.router'; // раскомментируйте когда будет готов
import favoriteRouter from './favorite.routes';
import reviewRouter from './review.routes';
import aiChatRouter from './aiChatRoutes';
import notificationsRouter from './notifications.routes';
import adminRouter from './admin.routes';
import amenityRouter from './amenity.routes';
import messageRouter from './message.routes';

const apiRouter = Router();

// apiRouter.use('/tasks', taskRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/properties', propertiesRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/favorites', favoriteRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.use('/locations', locationRouter);
apiRouter.use('/amenities', amenityRouter);
apiRouter.use('/ai-chat', aiChatRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/messages', messageRouter);

// apiRouter.use('/message', )

export default apiRouter;