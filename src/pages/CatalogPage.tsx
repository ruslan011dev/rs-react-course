import { Link, Outlet } from 'react-router-dom';

export function CatalogPage() {
  return (
    <div className="catalog-container">
      <section className="catalog-list">
        <h2>Characters</h2>
        <ul>
          <li>
            <Link to="/character/1">Character 1 (Rick Sanchez)</Link>
          </li>
          <li>
            <Link to="/character/2">Character 2 (Morty Smith)</Link>
          </li>
        </ul>
      </section>
      <section className="catalog-details">
        <Outlet />
      </section>
    </div>
  );
}
