import { Link } from 'react-router-dom';
import { selectCartItems, useCartStore } from '../../store/useCartStore';
import { CartItemRow } from '../CartItemRow/CartItemRow';

interface CartFlyoutPanelProps {
  totalItems: number;
  totalPrice: number;
  onClose: () => void;
}

export function CartFlyoutPanel({ totalItems, totalPrice, onClose }: CartFlyoutPanelProps) {
  const items = useCartStore(selectCartItems);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  return (
    <aside className="cart-flyout-panel" aria-label="Cart summary">
      <div className="cart-flyout-header">
        <h2 className="cart-flyout-title">Cart ({totalItems})</h2>
        <button type="button" className="btn" aria-label="Close cart summary" onClick={onClose}>
          Close
        </button>
      </div>
      {items.length === 0 ? (
        <p className="cart-flyout-empty">Your cart is empty.</p>
      ) : (
        <>
          <div>
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>
          <div className="cart-flyout-footer">
            <div className="cart-flyout-total">
              <span>Total:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="cart-flyout-actions">
              <button type="button" className="btn btn-danger" onClick={clearCart}>
                Clear
              </button>
              <Link to="/cart" className="btn btn-primary cart-flyout-link" onClick={onClose}>
                Open cart page
              </Link>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
