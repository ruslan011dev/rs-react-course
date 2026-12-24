import { useEffect } from 'react';
import { ProductList } from '../../components/ProductList/ProductList';
import { useProductsStore } from '../../store/useProductsStore';
import './CatalogPage.css';

export function CatalogPage() {
  const products = useProductsStore((state) => state.products);
  const isLoading = useProductsStore((state) => state.isLoading);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <section>
      <div className="catalog-header">
        <h1>Mini-shop</h1>
      </div>
      {isLoading && <output>Loading products...</output>}
      {!isLoading && error && (
        <div role="alert" className="status-box">
          <span>Failed to load products: {error}</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              void fetchProducts();
            }}
          >
            Retry
          </button>
        </div>
      )}
      {!isLoading && !error && <ProductList products={products} />}
    </section>
  );
}
