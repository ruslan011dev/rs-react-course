import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCurrentWeather } from './api/openMeteo.ts';
import { deferred } from './test/deferred.ts';
import type { CurrentSearch } from './types/search.ts';
import type { Units } from './types/location.ts';
import { App } from './App.tsx';

vi.mock('./api/openMeteo.ts', async () => {
  const actual = await vi.importActual<typeof import('./api/openMeteo.ts')>('./api/openMeteo.ts');
  return { ...actual, fetchCurrentWeather: vi.fn(), fetchCachedWeather: vi.fn() };
});

function current(name: string, units: Units, tempC: number): CurrentSearch {
  return {
    name,
    latitude: 48.8,
    longitude: 2.3,
    units,
    weather: { tempC, code: 2, fetchedAt: 1 },
  };
}

async function typeAndSearch(city: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: 'City' }), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
  return user;
}

describe('search weather', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
  });

  it('shows loading, then the weather for a trimmed city', async () => {
    const pending = deferred<CurrentSearch>();
    vi.mocked(fetchCurrentWeather).mockReturnValue(pending.promise);
    render(<App />);
    await typeAndSearch('  Paris  ');

    expect(screen.getByRole('textbox', { name: 'City' })).toHaveValue('Paris');
    expect(screen.getByText('Loading weather…')).toBeInTheDocument();
    expect(fetchCurrentWeather).toHaveBeenCalledWith({ name: 'Paris', units: 'metric' });

    await act(async () => {
      pending.resolve(current('Paris', 'metric', 11.6));
      await pending.promise;
    });

    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByText('11.6 °C')).toBeInTheDocument();
    expect(screen.getByText('Partly cloudy')).toBeInTheDocument();
  });
});

describe('search guards', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
  });

  it('does not search a blank city', async () => {
    render(<App />);
    await typeAndSearch('   ');

    expect(screen.getByText('No city submitted yet.')).toBeInTheDocument();
    expect(fetchCurrentWeather).not.toHaveBeenCalled();
  });

  it('shows the service message when the search fails', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValue(new TypeError('Failed to fetch'));
    render(<App />);
    await typeAndSearch('Paris');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the weather service. Check your connection and try again.',
    );
  });
});

describe('search results', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
  });

  it('shows the city-not-found message', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValue(new Error('No city found for “zzzz”.'));
    render(<App />);
    await typeAndSearch('zzzz');

    expect(await screen.findByRole('alert')).toHaveTextContent('No city found for “zzzz”.');
  });

  it('uses imperial degrees when that unit is selected', async () => {
    vi.mocked(fetchCurrentWeather).mockResolvedValue(current('Paris', 'imperial', 52.5));
    render(<App />);
    const user = userEvent.setup();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
    await user.type(screen.getByRole('textbox', { name: 'City' }), 'Paris');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('52.5 °F')).toBeInTheDocument();
    expect(fetchCurrentWeather).toHaveBeenCalledWith({ name: 'Paris', units: 'imperial' });
  });
});

describe('stale search', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchCurrentWeather).mockReset();
  });

  it('keeps the newer city when an older response arrives late', async () => {
    const paris = deferred<CurrentSearch>();
    const london = deferred<CurrentSearch>();
    vi.mocked(fetchCurrentWeather)
      .mockReturnValueOnce(paris.promise)
      .mockReturnValueOnce(london.promise);
    render(<App />);
    const user = await typeAndSearch('Paris');
    await user.clear(screen.getByRole('textbox', { name: 'City' }));
    await user.type(screen.getByRole('textbox', { name: 'City' }), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await act(async () => {
      paris.resolve(current('Paris', 'metric', 11.6));
      await paris.promise;
    });
    expect(screen.queryByRole('heading', { name: 'Paris' })).not.toBeInTheDocument();
    expect(screen.getByText('Loading weather…')).toBeInTheDocument();

    await act(async () => {
      london.resolve(current('London', 'metric', 8));
      await london.promise;
    });
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('8.0 °C')).toBeInTheDocument();
  });
});
