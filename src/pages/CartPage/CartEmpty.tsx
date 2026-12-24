import { Link } from 'react-router-dom';

export function CartEmpty() {
  return (
    <section className="cart-page" aria-label="Shopping cart">
      <div className="cart-page-header">
        <h1>Cart</h1>
      </div>
      <div className="cart-empty">
        <p>Your cart is empty.</p>
        <Link to="/" className="btn btn-primary cart-empty-link">
          Go to catalog
        </Link>
      </div>
    </section>
  );
}
