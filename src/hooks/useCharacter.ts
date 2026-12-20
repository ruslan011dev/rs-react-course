import { useEffect, useState } from 'react';
import { fetchCharacterById } from '../api/rickAndMorty.ts';
import type { Character } from '../types/character.ts';

interface CharacterState {
  character: Character | null;
  error: string | null;
  id: number | null;
}

export function useCharacter(idString?: string) {
  const idNum = Number(idString);
  const isValidId = Boolean(idString && Number.isInteger(idNum) && idNum >= 1);
  const targetId = isValidId ? idNum : null;

  const [state, setState] = useState<CharacterState>({
    character: null,
    error: null,
    id: null,
  });

  useEffect(() => {
    if (!targetId) {
      return;
    }

    let active = true;

    fetchCharacterById(targetId)
      .then((data) => {
        if (!active) return;
        setState({
          character: data,
          error: null,
          id: targetId,
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          character: null,
          error: err instanceof Error ? err.message : 'Unknown error',
          id: targetId,
        });
      });

    return () => {
      active = false;
    };
  }, [targetId]);

  if (!isValidId) {
    return {
      character: null,
      loading: false,
      error: 'Character not found',
    };
  }

  return {
    character: state.character,
    loading: state.id !== targetId,
    error: state.error,
  };
}
