import { Link, useParams } from 'react-router-dom';

export function CharacterDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="character-details-card">
      <h3>Character Details #{id}</h3>
      <p>Details will be loaded here.</p>
      <Link to="/">Close</Link>
    </div>
  );
}
