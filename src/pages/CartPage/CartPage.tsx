import { Link } from 'react-router-dom';
import { CartItemRow } from '../../components/CartItemRow/CartItemRow';
import {
  selectCartItems,
  selectTotalItems,
  selectTotalPrice,
  useCartStore,
} from '../../store/useCartStore';
import { CartEmpty } from './CartEmpty';
import './CartPage.css';

export function CartPage() {
  const items = useCartStore(selectCartItems);
  const totalItems = useCartStore(selectTotalItems);
  const totalPrice = useCartStore(selectTotalPrice);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  if (items.length === 0) {
    return <CartEmpty />;
  }

  return (
    <section className="cart-page" aria-label="Shopping cart">
      <div className="cart-page-header">
        <h1>Cart</h1>
        <button type="button" className="btn btn-danger" onClick={clearCart}>
          Clear cart
        </button>
      </div>
      <div className="cart-page-list">
        {items.map((item) => (
          <CartItemRow
            key={item.id}
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}
          />
        ))}
      </div>
      <div className="cart-page-summary">
        <div className="cart-page-totals">
          <p>Items: {totalItems}</p>
          <p>Total: ${totalPrice.toFixed(2)}</p>
        </div>
        <Link to="/" className="btn cart-empty-link">
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
