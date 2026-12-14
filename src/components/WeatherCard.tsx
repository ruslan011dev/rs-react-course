import { formatTemperature, weatherLabel } from '../formatWeather.ts';
import type { Status } from '../types/location.ts';
import type { CurrentSearch } from '../types/search.ts';

interface WeatherCardProps {
  status: Status;
  error: string | null;
  current: CurrentSearch | null;
  onSave: () => void;
}

export function WeatherCard({ status, error, current, onSave }: WeatherCardProps) {
  return (
    <section className="results" aria-label="Results" aria-live="polite">
      {status === 'idle' ? <p className="message">No city submitted yet.</p> : null}
      {status === 'loading' ? <p className="message">Loading weather…</p> : null}
      {status === 'error' ? (
        <p className="message-error" role="alert">
          {error}
        </p>
      ) : null}
      {status === 'success' && current !== null ? (
        <article className="weather-card">
          <h2>{current.name}</h2>
          <p className="weather-temp">{formatTemperature(current.weather.tempC, current.units)}</p>
          <p className="weather-label">{weatherLabel(current.weather.code)}</p>
          <button type="button" className="button-primary" onClick={onSave}>
            Save
          </button>
        </article>
      ) : null}
    </section>
  );
}
