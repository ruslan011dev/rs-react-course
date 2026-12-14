export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface CachedWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: CachedWeather;
  status: Status;
  error?: string;
}

export type LocationsState = SavedLocation[];

export type LocationAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetchStart'; id: string }
  | { type: 'refetchSuccess'; id: string; weather: CachedWeather }
  | { type: 'refetchError'; id: string; error: string };
