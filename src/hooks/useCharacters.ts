import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/rickAndMorty.ts';
import type { Character } from '../types/character.ts';

interface CharactersState {
  characters: Character[];
  totalPages: number;
  error: string | null;
  queryKey: string;
}

export function useCharacters(page: number, search: string) {
  const queryKey = `${page}_${search}`;
  const [state, setState] = useState<CharactersState>({
    characters: [],
    totalPages: 1,
    error: null,
    queryKey: '',
  });

  useEffect(() => {
    let active = true;

    fetchCharacters(page, search)
      .then((data) => {
        if (!active) return;
        setState({
          characters: data.results,
          totalPages: data.info.pages,
          error: null,
          queryKey,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          characters: [],
          totalPages: 1,
          error: err instanceof Error ? err.message : 'Unknown error',
          queryKey,
        });
      });

    return () => {
      active = false;
    };
  }, [page, search, queryKey]);

  return {
    characters: state.characters,
    totalPages: state.totalPages,
    loading: state.queryKey !== queryKey,
    error: state.error,
  };
}
