import type { CachedWeather, SavedLocation, Status, Units } from '../types/location.ts';

const STATUSES: readonly Status[] = ['idle', 'loading', 'success', 'error'];

export function parseSavedLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) {
    throw new TypeError('Stored locations must be an array');
  }
  return value.flatMap((item) => {
    const location = readLocation(item);
    return location === null ? [] : [location];
  });
}

function readLocation(value: unknown): SavedLocation | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') {
    return null;
  }
  if (typeof value.latitude !== 'number' || typeof value.longitude !== 'number') {
    return null;
  }
  if (!isUnits(value.units) || !isStatus(value.status)) {
    return null;
  }
  const weather = readWeather(value.weather);
  if (value.weather !== undefined && weather === undefined) {
    return null;
  }
  const location: SavedLocation = {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    units: value.units,
    status: restoredStatus(value.status, weather !== undefined),
  };
  if (weather !== undefined) {
    location.weather = weather;
  }
  return location;
}

function restoredStatus(status: Status, hasWeather: boolean): Status {
  if ((status === 'loading' || status === 'error') && hasWeather) {
    return 'success';
  }
  if (status === 'loading' || status === 'error' || (status === 'success' && !hasWeather)) {
    return 'idle';
  }
  return status;
}

function readWeather(value: unknown): CachedWeather | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  if (
    typeof value.tempC !== 'number' ||
    typeof value.code !== 'number' ||
    typeof value.fetchedAt !== 'number'
  ) {
    return undefined;
  }
  return { tempC: value.tempC, code: value.code, fetchedAt: value.fetchedAt };
}

function isUnits(value: unknown): value is Units {
  return value === 'metric' || value === 'imperial';
}

function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && STATUSES.some((status) => status === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
