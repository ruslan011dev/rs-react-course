import { formatTemperature, weatherLabel } from '../../formatWeather.ts';
import type { Status } from '../../types/location.ts';
import type { CurrentSearch } from '../../types/search.ts';
import styles from './WeatherCard.module.css';

interface WeatherCardProps {
  status: Status;
  error: string | null;
  current: CurrentSearch | null;
  onSave: () => void;
}

export function WeatherCard({ status, error, current, onSave }: WeatherCardProps) {
  return (
    <section className={styles.results} aria-label="Results" aria-live="polite">
      {status === 'idle' ? <p className={styles.message}>No city submitted yet.</p> : null}
      {status === 'loading' ? <p className={styles.message}>Loading weather…</p> : null}
      {status === 'error' ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {status === 'success' && current !== null ? (
        <article className={styles.card}>
          <h2 className={styles.title}>{current.name}</h2>
          <p className={styles.temp}>{formatTemperature(current.weather.tempC, current.units)}</p>
          <p className={styles.label}>{weatherLabel(current.weather.code)}</p>
          <button type="button" className={styles.save} onClick={onSave}>
            Save
          </button>
        </article>
      ) : null}
    </section>
  );
}
