//Маппинг координат популярных городов
//Используется для центрирования карты, когда нет результатов поиска

 //Формат: [longitude, latitude, zoom]
 

export interface CityCoordinates {
  longitude: number;
  latitude: number;
  zoom: number;
}

//Маппинг координат городов
//Ключ - нормализованное название города (lowercase)

export const cityCoordinates: Record<string, CityCoordinates> = {
  // === КАЗАХСТАН ===
  'алматы': { longitude: 76.9458, latitude: 43.2220, zoom: 11 },
  'алмата': { longitude: 76.9458, latitude: 43.2220, zoom: 11 },
  'астана': { longitude: 71.4306, latitude: 51.1694, zoom: 11 },
  'нур-султан': { longitude: 71.4306, latitude: 51.1694, zoom: 11 },
  'шымкент': { longitude: 69.5901, latitude: 42.3416, zoom: 11 },
  'караганда': { longitude: 73.1042, latitude: 49.8014, zoom: 11 },
  
  // === РОССИЯ ===
  'москва': { longitude: 37.6173, latitude: 55.7558, zoom: 10 },
  'санкт-петербург': { longitude: 30.3159, latitude: 59.9343, zoom: 11 },
  'спб': { longitude: 30.3159, latitude: 59.9343, zoom: 11 },
  'питер': { longitude: 30.3159, latitude: 59.9343, zoom: 11 },
  'ленинград': { longitude: 30.3159, latitude: 59.9343, zoom: 11 },
  'казань': { longitude: 49.1064, latitude: 55.8304, zoom: 11 },
  'нижний новгород': { longitude: 44.0020, latitude: 56.2965, zoom: 11 },
  'нижний': { longitude: 44.0020, latitude: 56.2965, zoom: 11 },
  'челябинск': { longitude: 61.4291, latitude: 55.1644, zoom: 11 },
  'самара': { longitude: 50.1018, latitude: 53.2001, zoom: 11 },
  'омск': { longitude: 73.3686, latitude: 54.9885, zoom: 11 },
  'ростов-на-дону': { longitude: 39.7139, latitude: 47.2357, zoom: 11 },
  'ростов': { longitude: 39.7139, latitude: 47.2357, zoom: 11 },
  'уфа': { longitude: 55.9587, latitude: 54.7431, zoom: 11 },
  'красноярск': { longitude: 92.8932, latitude: 56.0184, zoom: 11 },
  'воронеж': { longitude: 39.2003, latitude: 51.6720, zoom: 11 },
  'пермь': { longitude: 56.2294, latitude: 58.0105, zoom: 11 },
  'волгоград': { longitude: 44.5018, latitude: 48.7194, zoom: 11 },
  'сталинград': { longitude: 44.5018, latitude: 48.7194, zoom: 11 },
  'сочи': { longitude: 39.7303, latitude: 43.5855, zoom: 11 },
  'крым': { longitude: 34.1027, latitude: 44.9521, zoom: 10 },
  'симферополь': { longitude: 34.1027, latitude: 44.9521, zoom: 11 },
  'севастополь': { longitude: 33.5224, latitude: 44.6166, zoom: 11 },
  'ялта': { longitude: 34.1533, latitude: 44.5025, zoom: 11 },
  'алушта': { longitude: 34.4101, latitude: 44.6764, zoom: 11 },
  'геленджик': { longitude: 38.0752, latitude: 44.5622, zoom: 11 },
  'анапа': { longitude: 37.3156, latitude: 44.8908, zoom: 11 },
  'туапсе': { longitude: 39.0722, latitude: 44.0960, zoom: 11 },
  'калининград': { longitude: 20.4545, latitude: 54.7104, zoom: 11 },
  'новосибирск': { longitude: 82.9346, latitude: 55.0084, zoom: 11 },
  'екатеринбург': { longitude: 60.6122, latitude: 56.8431, zoom: 11 },
  'свердловск': { longitude: 60.6122, latitude: 56.8431, zoom: 11 },
  'иркутск': { longitude: 104.2806, latitude: 52.2864, zoom: 11 },
  'байкал': { longitude: 107.5738, latitude: 53.2651, zoom: 9 },
  'озеро байкал': { longitude: 107.5738, latitude: 53.2651, zoom: 9 },
  'мурманск': { longitude: 33.0925, latitude: 68.9585, zoom: 11 },
  'архангельск': { longitude: 40.5413, latitude: 64.5399, zoom: 11 },
  'петрозаводск': { longitude: 34.3614, latitude: 61.7850, zoom: 11 },
  'карелия': { longitude: 33.9904, latitude: 61.7850, zoom: 9 },
  'алтай': { longitude: 85.2072, latitude: 51.9586, zoom: 9 },
  'алтайский край': { longitude: 85.2072, latitude: 51.9586, zoom: 9 },
  'ямал': { longitude: 66.5928, latitude: 66.5321, zoom: 9 },
  'yamal': { longitude: 66.5928, latitude: 66.5321, zoom: 9 },

  // === КЫРГЫЗСТАН ===
  'бишкек': { longitude: 74.5698, latitude: 42.8746, zoom: 11 },
  'фрунзе': { longitude: 74.5698, latitude: 42.8746, zoom: 11 },
  'иссык-куль': { longitude: 77.0860, latitude: 42.6242, zoom: 10 },
  'ош': { longitude: 72.8070, latitude: 40.5150, zoom: 11 },
  'боровое': { longitude: 70.2808, latitude: 53.1006, zoom: 11 },

  // === ЕВРОПА ===
  'париж': { longitude: 2.3522, latitude: 48.8566, zoom: 11 },
  'london': { longitude: -0.1276, latitude: 51.5074, zoom: 11 },
  'лондон': { longitude: -0.1276, latitude: 51.5074, zoom: 11 },
  'рим': { longitude: 12.4964, latitude: 41.9028, zoom: 11 },
  'rome': { longitude: 12.4964, latitude: 41.9028, zoom: 11 },
  'берлин': { longitude: 13.4050, latitude: 52.5200, zoom: 11 },
  'berlin': { longitude: 13.4050, latitude: 52.5200, zoom: 11 },
  'мадрид': { longitude: -3.7038, latitude: 40.4168, zoom: 11 },
  'madrid': { longitude: -3.7038, latitude: 40.4168, zoom: 11 },
  'барселона': { longitude: 2.1734, latitude: 41.3851, zoom: 11 },
  'barcelona': { longitude: 2.1734, latitude: 41.3851, zoom: 11 },
  'амстердам': { longitude: 4.9041, latitude: 52.3676, zoom: 11 },
  'amsterdam': { longitude: 4.9041, latitude: 52.3676, zoom: 11 },
  'прага': { longitude: 14.4378, latitude: 50.0755, zoom: 11 },
  'prague': { longitude: 14.4378, latitude: 50.0755, zoom: 11 },
  'вена': { longitude: 16.3738, latitude: 48.2082, zoom: 11 },
  'vienna': { longitude: 16.3738, latitude: 48.2082, zoom: 11 },
  'будапешт': { longitude: 19.0402, latitude: 47.4979, zoom: 11 },
  'budapest': { longitude: 19.0402, latitude: 47.4979, zoom: 11 },
  'стамбул': { longitude: 28.9784, latitude: 41.0082, zoom: 11 },
  'istanbul': { longitude: 28.9784, latitude: 41.0082, zoom: 11 },
  'афины': { longitude: 23.7275, latitude: 37.9838, zoom: 11 },
  'athens': { longitude: 23.7275, latitude: 37.9838, zoom: 11 },
  'милан': { longitude: 9.1900, latitude: 45.4642, zoom: 11 },
  'milan': { longitude: 9.1900, latitude: 45.4642, zoom: 11 },
  'венеция': { longitude: 12.3155, latitude: 45.4408, zoom: 11 },
  'venice': { longitude: 12.3155, latitude: 45.4408, zoom: 11 },
  'флоренция': { longitude: 11.2558, latitude: 43.7696, zoom: 11 },
  'florence': { longitude: 11.2558, latitude: 43.7696, zoom: 11 },
  'лиссабон': { longitude: -9.1393, latitude: 38.7223, zoom: 11 },
  'lisbon': { longitude: -9.1393, latitude: 38.7223, zoom: 11 },

  // === АЗИЯ ===
  'токио': { longitude: 139.6917, latitude: 35.6762, zoom: 11 },
  'tokyo': { longitude: 139.6917, latitude: 35.6762, zoom: 11 },
  'пекин': { longitude: 116.4074, latitude: 39.9042, zoom: 11 },
  'beijing': { longitude: 116.4074, latitude: 39.9042, zoom: 11 },
  'шанхай': { longitude: 121.4737, latitude: 31.2304, zoom: 11 },
  'shanghai': { longitude: 121.4737, latitude: 31.2304, zoom: 11 },
  'сингапур': { longitude: 103.8198, latitude: 1.3521, zoom: 11 },
  'singapore': { longitude: 103.8198, latitude: 1.3521, zoom: 11 },
  'бангкок': { longitude: 100.5018, latitude: 13.7563, zoom: 11 },
  'bangkok': { longitude: 100.5018, latitude: 13.7563, zoom: 11 },
  'дубай': { longitude: 55.2708, latitude: 25.2048, zoom: 11 },
  'dubai': { longitude: 55.2708, latitude: 25.2048, zoom: 11 },
  'сеул': { longitude: 126.9780, latitude: 37.5665, zoom: 11 },
  'seoul': { longitude: 126.9780, latitude: 37.5665, zoom: 11 },
  'гонконг': { longitude: 114.1694, latitude: 22.3193, zoom: 11 },
  'hong kong': { longitude: 114.1694, latitude: 22.3193, zoom: 11 },
  'куала-лумпур': { longitude: 101.6869, latitude: 3.1390, zoom: 11 },
  'kuala lumpur': { longitude: 101.6869, latitude: 3.1390, zoom: 11 },
  'пхукет': { longitude: 98.3923, latitude: 7.8804, zoom: 11 },
  'phuket': { longitude: 98.3923, latitude: 7.8804, zoom: 11 },
  'бали': { longitude: 115.1889, latitude: -8.4095, zoom: 10 },
  'bali': { longitude: 115.1889, latitude: -8.4095, zoom: 10 },

  // === США ===
  'нью-йорк': { longitude: -74.0060, latitude: 40.7128, zoom: 11 },
  'new york': { longitude: -74.0060, latitude: 40.7128, zoom: 11 },
  'лос-анджелес': { longitude: -118.2437, latitude: 34.0522, zoom: 11 },
  'los angeles': { longitude: -118.2437, latitude: 34.0522, zoom: 11 },
  'майами': { longitude: -80.1918, latitude: 25.7617, zoom: 11 },
  'miami': { longitude: -80.1918, latitude: 25.7617, zoom: 11 },
  'лас-вегас': { longitude: -115.1398, latitude: 36.1699, zoom: 11 },
  'las vegas': { longitude: -115.1398, latitude: 36.1699, zoom: 11 },
  'сан-франциско': { longitude: -122.4194, latitude: 37.7749, zoom: 11 },
  'san francisco': { longitude: -122.4194, latitude: 37.7749, zoom: 11 },
};


//Получить координаты города
//cityName - название города
//returns координаты города или null, если город не найден

export function getCityCoordinates(cityName: string): CityCoordinates | null {
  if (!cityName) return null;
  
  const normalizedCity = cityName.toLowerCase().trim();
  return cityCoordinates[normalizedCity] || null;
}

