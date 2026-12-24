import { Link, NavLink, Outlet } from 'react-router-dom';
import { CartFlyout } from './CartFlyout/CartFlyout';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-left">
          <Link to="/" className="brand">
            Mini-shop
          </Link>
          <nav className="nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Catalog
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Cart
            </NavLink>
          </nav>
        </div>
        <div className="header-actions">
          <CartFlyout />
          <ThemeToggle />
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
