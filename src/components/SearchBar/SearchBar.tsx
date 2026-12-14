import { useId, useState, type FormEvent } from 'react';
import type { Units } from '../../types/location.ts';
import type { CityQuery } from '../../types/search.ts';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSubmit: (query: CityQuery) => void;
}

export function SearchBar({ onSubmit }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const cityId = useId();
  const unitsId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = city.trim();
    if (name === '') {
      return;
    }
    setCity(name);
    onSubmit({ name, units });
  }

  return (
    <search>
      <form className={styles.bar} onSubmit={handleSubmit}>
        <div className={`${styles.field} ${styles.city}`}>
          <label className={styles.label} htmlFor={cityId}>
            City
          </label>
          <input id={cityId} value={city} onChange={(event) => setCity(event.target.value)} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={unitsId}>
            Units
          </label>
          <select
            id={unitsId}
            value={units}
            onChange={(event) => {
              const next = event.target.value;
              if (next === 'metric' || next === 'imperial') {
                setUnits(next);
              }
            }}
          >
            <option value="metric">Metric (°C)</option>
            <option value="imperial">Imperial (°F)</option>
          </select>
        </div>
        <button type="submit" className={styles.submit}>
          Search
        </button>
      </form>
    </search>
  );
}
