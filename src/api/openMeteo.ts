import type { CachedWeather, Units } from '../types/location.ts';
import type { CityQuery, CurrentSearch } from '../types/search.ts';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export async function fetchCurrentWeather(query: CityQuery): Promise<CurrentSearch> {
  const place = await geocode(query.name);
  const weather = await fetchCachedWeather(place.latitude, place.longitude, query.units);
  return { ...place, units: query.units, weather };
}

export async function fetchCachedWeather(
  latitude: number,
  longitude: number,
  units: Units,
): Promise<CachedWeather> {
  const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`;
  const payload = await readJson(await fetch(url));
  return readWeather(payload);
}

export function searchErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return 'Could not reach the weather service. Check your connection and try again.';
  }
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Could not load the weather. Try again.';
}

async function geocode(name: string): Promise<Place> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1`;
  const payload = await readJson(await fetch(url));
  return readPlace(payload, name);
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error('The weather service is unavailable. Try again in a moment.');
  }
  try {
    return (await response.json()) as unknown;
  } catch {
    throw new Error('The weather service returned an unexpected response.');
  }
}

function readPlace(payload: unknown, queryName: string): Place {
  if (!isRecord(payload) || !Array.isArray(payload.results) || payload.results.length === 0) {
    throw new Error(`No city found for “${queryName}”.`);
  }
  const first = payload.results[0];
  if (
    !isRecord(first) ||
    typeof first.name !== 'string' ||
    typeof first.latitude !== 'number' ||
    typeof first.longitude !== 'number'
  ) {
    unexpectedResponse();
  }
  return { name: first.name, latitude: first.latitude, longitude: first.longitude };
}

function readWeather(payload: unknown): CachedWeather {
  if (!isRecord(payload) || !isRecord(payload.current)) {
    unexpectedResponse();
  }
  const temperature = payload.current.temperature_2m;
  const code = payload.current.weather_code;
  if (typeof temperature !== 'number' || typeof code !== 'number') {
    unexpectedResponse();
  }
  return { tempC: temperature, code, fetchedAt: Date.now() };
}

function unexpectedResponse(): never {
  throw new Error('The weather service returned an unexpected response.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
