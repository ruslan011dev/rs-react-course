import type { Character, CharactersResponse } from '../types/character.ts';

export async function fetchCharacters(page: number, search?: string): Promise<CharactersResponse> {
  const url = new URL('https://rickandmortyapi.com/api/character');
  url.searchParams.set('page', String(page));

  if (search && search.trim()) {
    url.searchParams.set('name', search.trim());
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Page not found');
    }
    throw new Error('Failed to load characters');
  }

  const data: unknown = await response.json();
  return data as CharactersResponse;
}

export async function fetchCharacterById(id: number): Promise<Character> {
  const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Character not found');
    }
    throw new Error('Failed to load character details');
  }

  const data: unknown = await response.json();
  return data as Character;
}
