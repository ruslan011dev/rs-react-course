import { useState } from 'react';
import { selectTotalItems, selectTotalPrice, useCartStore } from '../../store/useCartStore';
import { CartFlyoutPanel } from './CartFlyoutPanel';
import './CartFlyout.css';

export function CartFlyout() {
  const [isOpen, setIsOpen] = useState(false);
  const totalItems = useCartStore(selectTotalItems);
  const totalPrice = useCartStore(selectTotalPrice);

  return (
    <div className="cart-flyout-wrap">
      <button
        type="button"
        className="btn btn-primary"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        Cart: {totalItems} (${totalPrice.toFixed(2)})
      </button>
      {isOpen && (
        <CartFlyoutPanel
          totalItems={totalItems}
          totalPrice={totalPrice}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
