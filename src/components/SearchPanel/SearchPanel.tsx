import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { fetchCurrentWeather, searchErrorMessage } from '../../api/openMeteo.ts';
import type { Status } from '../../types/location.ts';
import type { CityQuery, CurrentSearch } from '../../types/search.ts';
import { SearchBar } from '../SearchBar/SearchBar.tsx';
import { WeatherCard } from '../WeatherCard/WeatherCard.tsx';

interface SearchPanelProps {
  onSave: (current: CurrentSearch) => void;
}

export function SearchPanel({ onSave }: SearchPanelProps) {
  const [cityQuery, setCityQuery] = useState<CityQuery | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [current, setCurrent] = useState<CurrentSearch | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <SearchFetch
        cityQuery={cityQuery}
        setCurrent={setCurrent}
        setStatus={setStatus}
        setError={setError}
      />
      <SearchBar
        onSubmit={(query) => {
          setCityQuery(query);
          setStatus('loading');
          setError(null);
          setCurrent(null);
        }}
      />
      <WeatherCard
        status={status}
        error={error}
        current={current}
        onSave={() => {
          if (current !== null) {
            onSave(current);
          }
        }}
      />
    </>
  );
}

function SearchFetch({
  cityQuery,
  setCurrent,
  setStatus,
  setError,
}: {
  cityQuery: CityQuery | null;
  setCurrent: Dispatch<SetStateAction<CurrentSearch | null>>;
  setStatus: Dispatch<SetStateAction<Status>>;
  setError: Dispatch<SetStateAction<string | null>>;
}) {
  useEffect(() => {
    if (cityQuery === null) {
      return;
    }
    let active = true;
    void fetchCurrentWeather(cityQuery).then(
      (result) => {
        if (!active) {
          return;
        }
        setCurrent(result);
        setStatus('success');
      },
      (caught: unknown) => {
        if (!active) {
          return;
        }
        setError(searchErrorMessage(caught));
        setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [cityQuery, setCurrent, setError, setStatus]);

  return null;
}
