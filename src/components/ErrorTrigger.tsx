import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) {
    throw new Error('Test error from the dashboard');
  }
  return (
    <button
      type="button"
      className="test-trigger"
      onClick={() => {
        setShouldThrow(true);
      }}
    >
      Trigger test error
    </button>
  );
}
