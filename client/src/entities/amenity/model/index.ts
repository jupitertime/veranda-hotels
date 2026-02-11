export interface Amenity {
  id: string; // UUID типа "fa20224a-f940-4b7f-8960-afbddd0d6cea"
  title: string; // "Wi-Fi", "Бассейн", и т.д.
  icon: string; // "wifi", "pool", и т.д.
}

export interface AmenityResponse {
  statusCode: number;
  message: string;
  data: Amenity[];
  error: null;
}