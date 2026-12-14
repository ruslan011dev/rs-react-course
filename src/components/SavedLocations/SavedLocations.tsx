import type { Dispatch } from 'react';
import type { LocationAction, LocationsState } from '../../types/location.ts';
import { LocationCard } from '../LocationCard/LocationCard.tsx';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  locations: LocationsState;
  dispatch: Dispatch<LocationAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section className={styles.section} aria-label="Saved locations">
      <h2 className={styles.heading}>Saved locations</h2>
      {locations.length === 0 ? (
        <p className={styles.message}>No saved locations yet.</p>
      ) : (
        <ul className={styles.list}>
          {locations.map((location) => (
            <LocationCard key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
