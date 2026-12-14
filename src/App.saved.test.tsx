import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCachedWeather, fetchCurrentWeather } from './api/openMeteo.ts';
import { deferred } from './test/deferred.ts';
import type { CachedWeather } from './types/location.ts';
import type { CurrentSearch } from './types/search.ts';
import { App } from './App.tsx';

vi.mock('./api/openMeteo.ts', async () => {
  const actual = await vi.importActual<typeof import('./api/openMeteo.ts')>('./api/openMeteo.ts');
  return { ...actual, fetchCurrentWeather: vi.fn(), fetchCachedWeather: vi.fn() };
});

const paris: CurrentSearch = {
  name: 'Paris',
  latitude: 48.8,
  longitude: 2.3,
  units: 'metric',
  weather: { tempC: 11.6, code: 2, fetchedAt: 1 },
};

async function saveParis() {
  const pending = deferred<CurrentSearch>();
  vi.mocked(fetchCurrentWeather).mockReturnValue(pending.promise);
  const view = render(<App />);
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'City' }), 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await act(async () => {
    pending.resolve(paris);
    await pending.promise;
  });
  await user.click(screen.getByRole('button', { name: 'Save' }));
  return { user, unmount: view.unmount };
}

describe('saved locations', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
    vi.mocked(fetchCachedWeather).mockReset();
  });

  it('adds the result and restores it after remount', async () => {
    const { unmount } = await saveParis();

    expect(screen.getByRole('heading', { name: 'Paris', level: 3 })).toBeInTheDocument();
    expect(screen.getAllByText('11.6 °C')).toHaveLength(2);

    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Paris', level: 3 })).toBeInTheDocument();
  });
});

describe('refresh saved location', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
    vi.mocked(fetchCachedWeather).mockReset();
  });

  it('keeps the old temperature while a refresh is in flight', async () => {
    const { user } = await saveParis();
    const pending = deferred<CachedWeather>();
    vi.mocked(fetchCachedWeather).mockReturnValue(pending.promise);
    await user.click(screen.getByRole('button', { name: 'Refresh Paris' }));

    expect(screen.getByText('Updating…')).toBeInTheDocument();
    expect(screen.getAllByText('11.6 °C').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Refresh Paris' })).toBeDisabled();

    await act(async () => {
      pending.resolve({ tempC: 12.4, code: 3, fetchedAt: 2 });
      await pending.promise;
    });

    expect(screen.getByText('12.4 °C')).toBeInTheDocument();
    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });

  it('shows a refresh error and keeps the cached temperature', async () => {
    const { user } = await saveParis();
    vi.mocked(fetchCachedWeather).mockRejectedValue(new Error('offline'));
    await user.click(screen.getByRole('button', { name: 'Refresh Paris' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('offline');
    expect(screen.getAllByText('11.6 °C').length).toBeGreaterThan(0);
  });
});

describe('remove during refresh', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
    vi.mocked(fetchCachedWeather).mockReset();
  });

  it('does not bring back a card removed before the response', async () => {
    const { user } = await saveParis();
    const pending = deferred<CachedWeather>();
    vi.mocked(fetchCachedWeather).mockReturnValue(pending.promise);
    await user.click(screen.getByRole('button', { name: 'Refresh Paris' }));
    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));

    await act(async () => {
      pending.resolve({ tempC: 99, code: 0, fetchedAt: 3 });
      await pending.promise;
    });

    expect(screen.queryByRole('button', { name: 'Refresh Paris' })).not.toBeInTheDocument();
    expect(screen.queryByText('99.0 °C')).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});
