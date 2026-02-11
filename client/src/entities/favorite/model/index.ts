export type FavoriteProperty = {
  id: string;
  title: string;
  main_photo?: string | null;
  average_rating: number;
  price_per_night: string;
  reviews_count: number;
};

export type FavoriteItem = {
  id: string;
  property_id: string;
  user_id: string;
  created_at?: string;
  property?: FavoriteProperty;
};


