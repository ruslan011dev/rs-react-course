import { formatTemperature, weatherLabel } from './formatWeather.ts';

describe('formatWeather', () => {
  it('names a known code and shows the unit', () => {
    expect(weatherLabel(0)).toBe('Clear sky');
    expect(weatherLabel(123)).toBe('Weather code 123');
    expect(formatTemperature(1, 'metric')).toBe('1.0 °C');
    expect(formatTemperature(1, 'imperial')).toBe('1.0 °F');
  });
});
