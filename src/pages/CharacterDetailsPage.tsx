import { Link, useParams, useSearchParams } from 'react-router-dom';

export function CharacterDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();

  const query = searchParams.toString();
  const closeTo = query ? `/?${query}` : '/';

  return (
    <div className="character-details-card">
      <h3>Character Details #{id}</h3>
      <p>Details will be loaded here.</p>
      <Link to={closeTo}>Close</Link>
    </div>
  );
}
