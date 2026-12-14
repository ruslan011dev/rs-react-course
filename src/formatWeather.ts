import type { Units } from './types/location.ts';

const WEATHER_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Heavy rain showers',
  82: 'Violent rain showers',
  85: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
};

export function weatherLabel(code: number): string {
  return WEATHER_LABELS[code] ?? `Weather code ${code}`;
}

export function formatTemperature(temperature: number, units: Units): string {
  const rounded = temperature.toFixed(1);
  return units === 'metric' ? `${rounded} °C` : `${rounded} °F`;
}
