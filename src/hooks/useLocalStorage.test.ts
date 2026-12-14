import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage.ts';

function parseString(value: unknown): string {
  if (typeof value !== 'string') {
    throw new TypeError('expected string');
  }
  return value;
}

describe('useLocalStorage read and write', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts from the initial value when the key is missing', () => {
    const { result } = renderHook(() => useLocalStorage('city', 'Paris', parseString));

    expect(result.current[0]).toBe('Paris');
    expect(localStorage.getItem('city')).toBe(JSON.stringify('Paris'));
  });

  it('reads a stored value and writes the next one', () => {
    localStorage.setItem('city', JSON.stringify('London'));
    const { result } = renderHook(() => useLocalStorage('city', 'Paris', parseString));

    expect(result.current[0]).toBe('London');

    act(() => {
      result.current[1]('Oslo');
    });

    expect(result.current[0]).toBe('Oslo');
    expect(localStorage.getItem('city')).toBe(JSON.stringify('Oslo'));
  });
});

describe('useLocalStorage failures', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back to the initial value when stored JSON is broken or rejected', () => {
    localStorage.setItem('city', '{');
    const broken = renderHook(() => useLocalStorage('city', 'Paris', parseString));
    expect(broken.result.current[0]).toBe('Paris');

    localStorage.setItem('city', JSON.stringify(1));
    const rejected = renderHook(() => useLocalStorage('city', 'Paris', parseString));
    expect(rejected.result.current[0]).toBe('Paris');
  });

  it('keeps the value in memory when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    const { result } = renderHook(() => useLocalStorage('city', 'Paris', parseString));

    act(() => {
      result.current[1]('Oslo');
    });

    expect(result.current[0]).toBe('Oslo');
  });
});
