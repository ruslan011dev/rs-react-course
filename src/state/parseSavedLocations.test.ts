import { parseSavedLocations } from './parseSavedLocations.ts';

const weather = { tempC: 11, code: 2, fetchedAt: 1 };

function stored(status: string, withWeather: boolean) {
  return {
    id: '1',
    name: 'Paris',
    latitude: 48.8,
    longitude: 2.3,
    units: 'metric',
    status,
    weather: withWeather ? weather : undefined,
    error: 'network',
  };
}

describe('parseSavedLocations', () => {
  it('restores the last weather and drops a dead loading or error state', () => {
    const saved = {
      id: '1',
      name: 'Paris',
      latitude: 48.8,
      longitude: 2.3,
      units: 'metric',
      status: 'success',
      weather,
    };

    expect(parseSavedLocations([stored('loading', true)])).toEqual([saved]);
    expect(parseSavedLocations([stored('error', true)])).toEqual([saved]);
    expect(parseSavedLocations([stored('loading', false)])[0]?.status).toBe('idle');
    expect(parseSavedLocations([stored('success', false)])[0]?.status).toBe('idle');
  });

  it('drops a broken item and rejects a non-array', () => {
    expect(parseSavedLocations([stored('success', true), { id: 1 }, null])).toHaveLength(1);
    expect(() => parseSavedLocations({ id: '1' })).toThrow(TypeError);
  });
});

describe('parseSavedLocations invalid items', () => {
  it('drops a bad coordinate, unit, or weather object', () => {
    const valid = stored('idle', false);
    expect(
      parseSavedLocations([
        { ...stored('success', true), latitude: 'north' },
        { ...stored('success', true), units: 'kelvin' },
        { ...stored('success', true), weather: { tempC: 'hot', code: 1, fetchedAt: 1 } },
        valid,
      ]),
    ).toEqual([
      {
        id: '1',
        name: 'Paris',
        latitude: 48.8,
        longitude: 2.3,
        units: 'metric',
        status: 'idle',
      },
    ]);
  });
});
