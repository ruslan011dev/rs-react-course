import type { Dispatch } from 'react';
import type { LocationAction, LocationsState } from '../types/location.ts';
import { LocationCard } from './LocationCard.tsx';

interface SavedLocationsProps {
  locations: LocationsState;
  dispatch: Dispatch<LocationAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section className="saved-locations" aria-label="Saved locations">
      <h2>Saved locations</h2>
      {locations.length === 0 ? (
        <p className="message">No saved locations yet.</p>
      ) : (
        <ul className="saved-list">
          {locations.map((location) => (
            <LocationCard key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
