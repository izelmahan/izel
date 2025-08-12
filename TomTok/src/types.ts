export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type PlaceCategory = 'cafe' | 'restoran' | 'tatlıcı' | 'yemek';

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  priceLevel?: 1 | 2 | 3 | 4;
  rating?: number;
  distanceMeters?: number;
  location: Coordinates;
  address?: string;
  url?: string;
};