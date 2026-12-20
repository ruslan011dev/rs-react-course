import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useCharacter } from '../hooks/useCharacter.ts';

export function CharacterDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { character, loading, error } = useCharacter(id);

  const query = searchParams.toString();
  const closeUrl = query ? `/?${query}` : '/';

  return (
    <aside className="character-details-card">
      <div className="details-header">
        <h3>Character Details</h3>
        <Link to={closeUrl} className="close-btn" aria-label="Close details">
          ✕ Close
        </Link>
      </div>

      {loading && <p>Loading details...</p>}

      {!loading && error && (
        <div className="details-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && character && (
        <div className="details-content">
          <img src={character.image} alt={character.name} />
          <h4>{character.name}</h4>
          <ul>
            <li>
              <strong>Status:</strong> {character.status}
            </li>
            <li>
              <strong>Species:</strong> {character.species}
            </li>
            <li>
              <strong>Gender:</strong> {character.gender}
            </li>
            <li>
              <strong>Origin:</strong> {character.origin.name}
            </li>
            <li>
              <strong>Location:</strong> {character.location.name}
            </li>
          </ul>
        </div>
      )}
    </aside>
  );
}
