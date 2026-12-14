import type { LocationAction, LocationsState, SavedLocation } from '../types/location.ts';

function updateById(
  state: LocationsState,
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): LocationsState {
  const index = state.findIndex((location) => location.id === id);
  if (index === -1) {
    return state;
  }

  const next = state.slice();
  next[index] = update(state[index]);
  return next;
}

export function locationsReducer(state: LocationsState, action: LocationAction): LocationsState {
  switch (action.type) {
    case 'add': {
      const alreadySaved = state.some((location) => location.id === action.location.id);
      if (alreadySaved) {
        return state;
      }
      return [...state, action.location];
    }
    case 'remove': {
      const next = state.filter((location) => location.id !== action.id);
      return next.length === state.length ? state : next;
    }
    case 'refetchStart': {
      return updateById(state, action.id, (location) => ({
        ...location,
        status: 'loading',
        error: undefined,
      }));
    }
    case 'refetchSuccess': {
      return updateById(state, action.id, (location) => ({
        ...location,
        status: 'success',
        weather: action.weather,
        error: undefined,
      }));
    }
    case 'refetchError': {
      return updateById(state, action.id, (location) => ({
        ...location,
        status: 'error',
        error: action.error,
      }));
    }
  }
}
