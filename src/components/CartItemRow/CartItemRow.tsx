import type { CartItem } from '../../types/shop';
import './CartItemRow.css';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  return (
    <div className="cart-item-row">
      <div className="cart-item-info">
        <img src={item.image} alt={item.title} className="cart-item-thumb" />
        <div className="cart-item-text">
          <p className="cart-item-title">{item.title}</p>
          <p className="cart-item-price">
            ${item.price.toFixed(2)} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
          </p>
        </div>
      </div>
      <div className="cart-item-controls">
        <button
          type="button"
          className="btn"
          aria-label={`Decrease ${item.title} quantity`}
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
        >
          -
        </button>
        <span className="cart-item-qty">{item.quantity}</span>
        <button
          type="button"
          className="btn"
          aria-label={`Increase ${item.title} quantity`}
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="btn btn-danger"
          aria-label={`Remove ${item.title} from cart`}
          onClick={() => onRemove(item.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}
