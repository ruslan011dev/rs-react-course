import { Link } from 'react-router-dom';
import type { Character } from '../types/character.ts';

interface CharacterListProps {
  characters: Character[];
  searchParamsString: string;
}

export function CharacterList({ characters, searchParamsString }: CharacterListProps) {
  return (
    <ul className="character-grid">
      {characters.map((char) => (
        <li key={char.id}>
          <Link to={`/character/${char.id}?${searchParamsString}`}>
            <img src={char.image} alt={char.name} width={60} height={60} />
            <span>{char.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
