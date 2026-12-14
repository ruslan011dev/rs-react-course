import { fetchCachedWeather, fetchCurrentWeather, searchErrorMessage } from './openMeteo.ts';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function installFetch() {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('searchErrorMessage', () => {
  it('turns a failure into a sentence a person can read', () => {
    expect(searchErrorMessage(new TypeError('fail'))).toBe(
      'Could not reach the weather service. Check your connection and try again.',
    );
    expect(searchErrorMessage(new Error('offline'))).toBe('offline');
    expect(searchErrorMessage(new Error(''))).toBe('Could not load the weather. Try again.');
    expect(searchErrorMessage(null)).toBe('Could not load the weather. Try again.');
  });
});

describe('fetchCurrentWeather', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the first match and requests celsius for metric', async () => {
    const fetchMock = installFetch();
    fetchMock
      .mockResolvedValueOnce(json({ results: [{ name: 'Paris', latitude: 48.8, longitude: 2.3 }] }))
      .mockResolvedValueOnce(json({ current: { temperature_2m: 11.6, weather_code: 2 } }));

    const result = await fetchCurrentWeather({ name: 'Paris', units: 'metric' });

    expect(result).toMatchObject({
      name: 'Paris',
      units: 'metric',
      weather: { tempC: 11.6, code: 2 },
    });
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('temperature_unit=celsius');
  });

  it('rejects a missing city, a down service, and a broken payload', async () => {
    const fetchMock = installFetch();
    fetchMock.mockResolvedValueOnce(json({}));
    await expect(fetchCurrentWeather({ name: 'zzzz', units: 'metric' })).rejects.toThrow(
      'No city found for “zzzz”.',
    );

    fetchMock.mockResolvedValueOnce(json({}, 503));
    await expect(fetchCurrentWeather({ name: 'Paris', units: 'metric' })).rejects.toThrow(
      'The weather service is unavailable. Try again in a moment.',
    );

    fetchMock.mockResolvedValueOnce(new Response('nope', { status: 200 }));
    await expect(fetchCurrentWeather({ name: 'Paris', units: 'metric' })).rejects.toThrow(
      'The weather service returned an unexpected response.',
    );

    fetchMock.mockResolvedValueOnce(json({ results: [{ name: 'Paris' }] }));
    await expect(fetchCurrentWeather({ name: 'Paris', units: 'metric' })).rejects.toThrow(
      'The weather service returned an unexpected response.',
    );
  });
});

describe('fetchCachedWeather', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests fahrenheit and rejects a forecast that is not numbers', async () => {
    const fetchMock = installFetch();
    fetchMock.mockResolvedValueOnce(json({ current: { temperature_2m: 52.5, weather_code: 1 } }));

    await expect(fetchCachedWeather(1, 2, 'imperial')).resolves.toMatchObject({
      tempC: 52.5,
      code: 1,
    });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('temperature_unit=fahrenheit');

    fetchMock.mockResolvedValueOnce(json({ current: { temperature_2m: 'hot', weather_code: 1 } }));
    await expect(fetchCachedWeather(1, 2, 'metric')).rejects.toThrow(
      'The weather service returned an unexpected response.',
    );
  });
});
