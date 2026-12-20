import type { Character, CharactersResponse } from '../types/character.ts';

export const mockCharacter1: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

export const mockCharacter2: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Earth (Replacement Dimension)' },
};

export const mockListResponse: CharactersResponse = {
  info: {
    count: 3,
    pages: 2,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [mockCharacter1, mockCharacter2],
};

export const mockPage2Response: CharactersResponse = {
  info: {
    count: 3,
    pages: 2,
    next: null,
    prev: 'https://rickandmortyapi.com/api/character?page=1',
  },
  results: [{ ...mockCharacter2, id: 3, name: 'Summer Smith' }],
};

export const mockSearchResponse: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [mockCharacter1],
};
