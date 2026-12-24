import { selectItemQuantity, useCartStore } from '../../store/useCartStore';
import type { Product } from '../../types/shop';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useCartStore(selectItemQuantity(product.id));
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  return (
    <article className="product-card" aria-label={product.title}>
      <div className="product-image-wrap">
        <img src={product.image} alt={product.title} className="product-image" loading="lazy" />
      </div>
      <h2 className="product-title">{product.title}</h2>
      <p className="product-price">${product.price.toFixed(2)}</p>
      <div className="product-actions">
        {quantity === 0 ? (
          <button type="button" className="btn btn-primary" onClick={() => addItem(product)}>
            Add to cart
          </button>
        ) : (
          <div className="qty-controls">
            <button
              type="button"
              className="btn"
              aria-label={`Decrease ${product.title} quantity`}
              onClick={() => updateQuantity(product.id, quantity - 1)}
            >
              -
            </button>
            <span className="qty-value">{quantity} in cart</span>
            <button
              type="button"
              className="btn"
              aria-label={`Increase ${product.title} quantity`}
              onClick={() => updateQuantity(product.id, quantity + 1)}
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
