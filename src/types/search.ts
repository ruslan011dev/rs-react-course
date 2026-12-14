import type { CachedWeather, Units } from './location.ts';

export interface CityQuery {
  name: string;
  units: Units;
}

export interface CurrentSearch {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: CachedWeather;
}
