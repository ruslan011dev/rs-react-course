import { useCallback } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary.tsx';
import { ErrorTrigger } from './components/ErrorTrigger/ErrorTrigger.tsx';
import { SavedLocations } from './components/SavedLocations/SavedLocations.tsx';
import { SearchPanel } from './components/SearchPanel/SearchPanel.tsx';
import { useLocalStorage } from './hooks/useLocalStorage.ts';
import { locationsReducer } from './state/locationsReducer.ts';
import { parseSavedLocations } from './state/parseSavedLocations.ts';
import type { LocationAction } from './types/location.ts';
import type { CurrentSearch } from './types/search.ts';
import styles from './App.module.css';

const SAVED_LOCATIONS_KEY = 'saved-locations';

export function App() {
  const [locations, setLocations] = useLocalStorage(SAVED_LOCATIONS_KEY, [], parseSavedLocations);
  const dispatch = useCallback(
    (action: LocationAction) => {
      setLocations((current) => locationsReducer(current, action));
    },
    [setLocations],
  );

  function handleSave(current: CurrentSearch) {
    dispatch({
      type: 'add',
      location: {
        id: crypto.randomUUID(),
        name: current.name,
        latitude: current.latitude,
        longitude: current.longitude,
        units: current.units,
        weather: current.weather,
        status: 'success',
      },
    });
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Weather Dashboard</h1>
      <ErrorBoundary>
        <ErrorTrigger />
        <SearchPanel onSave={handleSave} />
        <SavedLocations locations={locations} dispatch={dispatch} />
      </ErrorBoundary>
    </main>
  );
}
