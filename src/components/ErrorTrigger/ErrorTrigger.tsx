import { useState } from 'react';
import styles from './ErrorTrigger.module.css';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) {
    throw new Error('Test error from the dashboard');
  }
  return (
    <button
      type="button"
      className={styles.trigger}
      onClick={() => {
        setShouldThrow(true);
      }}
    >
      Trigger test error
    </button>
  );
}
