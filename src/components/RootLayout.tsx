import { NavLink, Outlet } from 'react-router-dom';

export function RootLayout() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>Character Catalog</h1>
        <nav>
          <NavLink to="/?page=1">Catalog</NavLink>
          {' | '}
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
