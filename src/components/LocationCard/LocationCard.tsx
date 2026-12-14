import { useEffect, type Dispatch } from 'react';
import { fetchCachedWeather, searchErrorMessage } from '../../api/openMeteo.ts';
import { formatTemperature, weatherLabel } from '../../formatWeather.ts';
import type { LocationAction, SavedLocation } from '../../types/location.ts';
import styles from './LocationCard.module.css';

interface LocationCardProps {
  location: SavedLocation;
  dispatch: Dispatch<LocationAction>;
}

export function LocationCard({ location, dispatch }: LocationCardProps) {
  useEffect(() => {
    if (location.status !== 'loading') {
      return;
    }
    let active = true;
    void fetchCachedWeather(location.latitude, location.longitude, location.units).then(
      (weather) => {
        if (!active) {
          return;
        }
        dispatch({ type: 'refetchSuccess', id: location.id, weather });
      },
      (caught: unknown) => {
        if (!active) {
          return;
        }
        dispatch({
          type: 'refetchError',
          id: location.id,
          error: searchErrorMessage(caught),
        });
      },
    );
    return () => {
      active = false;
    };
  }, [
    dispatch,
    location.id,
    location.latitude,
    location.longitude,
    location.status,
    location.units,
  ]);

  return <LocationCardView location={location} dispatch={dispatch} />;
}

function LocationCardView({ location, dispatch }: LocationCardProps) {
  return (
    <li className={styles.card}>
      <h3 className={styles.title}>{location.name}</h3>
      {location.weather === undefined ? null : (
        <>
          <p className={styles.temp}>{formatTemperature(location.weather.tempC, location.units)}</p>
          <p className={styles.label}>{weatherLabel(location.weather.code)}</p>
        </>
      )}
      {location.status === 'loading' ? <p className={styles.message}>Updating…</p> : null}
      {location.status === 'error' ? (
        <p className={styles.error} role="alert">
          {location.error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <button
          type="button"
          disabled={location.status === 'loading'}
          onClick={() => {
            dispatch({ type: 'refetchStart', id: location.id });
          }}
        >
          Refresh {location.name}
        </button>
        <button
          type="button"
          className={styles.remove}
          onClick={() => {
            dispatch({ type: 'remove', id: location.id });
          }}
        >
          Remove {location.name}
        </button>
      </div>
    </li>
  );
}
