export type ReviewItem = {
  id: string;
  property_id: string;
  user_id: string;
  booking_id?: string | null;
  rating: number;
  comment: string;
  created_at?: string;
  user?: { id: string; name?: string; avatar?: string | null };
};

export type CreateReviewData = {
  bookingId?: string; // Опционально - можно создавать отзыв без бронирования
  propertyId?: string; // Опционально - если нет bookingId, нужен propertyId
  rating: number;
  comment: string;
};

export type UpdateReviewData = {
  id: string;
  rating?: number;
  comment?: string;
};


