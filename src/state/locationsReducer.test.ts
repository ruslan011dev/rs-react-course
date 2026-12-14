import type { SavedLocation } from '../types/location.ts';
import { locationsReducer } from './locationsReducer.ts';

function location(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '1',
    name: 'Paris',
    latitude: 48.8,
    longitude: 2.3,
    units: 'metric',
    status: 'success',
    weather: { tempC: 5, code: 2, fetchedAt: 1 },
    ...overrides,
  };
}

describe('locationsReducer add and remove', () => {
  it('appends a location and ignores a duplicate id', () => {
    const paris = location();
    const added = locationsReducer([], { type: 'add', location: paris });

    expect(added).toEqual([paris]);
    expect(locationsReducer(added, { type: 'add', location: paris })).toBe(added);
  });

  it('removes a location by id and keeps the list when the id is missing', () => {
    const paris = location();
    const london = location({ id: '2', name: 'London' });
    const state = [paris, london];

    expect(locationsReducer(state, { type: 'remove', id: '1' })).toEqual([london]);
    expect(locationsReducer(state, { type: 'remove', id: 'missing' })).toBe(state);
  });
});

describe('locationsReducer refetch', () => {
  it('marks a refetch as loading and keeps the cached weather', () => {
    const paris = location({ error: 'network' });
    const london = location({ id: '2', name: 'London' });
    const state = [paris, london];
    const next = locationsReducer(state, { type: 'refetchStart', id: '1' });

    expect(next[0]).toEqual({ ...paris, status: 'loading', error: undefined });
    expect(next[1]).toBe(london);
    expect(locationsReducer(state, { type: 'refetchStart', id: 'missing' })).toBe(state);
  });

  it('stores a successful refetch and clears the error', () => {
    const paris = location({ status: 'loading', error: 'network' });
    const weather = { tempC: 11, code: 3, fetchedAt: 2 };

    expect(locationsReducer([paris], { type: 'refetchSuccess', id: '1', weather })[0]).toEqual({
      ...paris,
      status: 'success',
      weather,
      error: undefined,
    });
  });

  it('stores a refetch error and keeps the previous weather', () => {
    const paris = location({ status: 'loading' });

    expect(
      locationsReducer([paris], { type: 'refetchError', id: '1', error: 'offline' })[0],
    ).toEqual({
      ...paris,
      status: 'error',
      error: 'offline',
    });
  });
});
