import { useReducer } from 'react';
import { SavedLocations } from './components/SavedLocations.tsx';
import { SearchPanel } from './components/SearchPanel.tsx';
import { locationsReducer } from './state/locationsReducer.ts';
import type { CurrentSearch } from './types/search.ts';
import './App.css';

export function App() {
  const [locations, dispatch] = useReducer(locationsReducer, []);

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
    <main>
      <h1>Weather Dashboard</h1>
      <SearchPanel onSave={handleSave} />
      <SavedLocations locations={locations} dispatch={dispatch} />
    </main>
  );
}
