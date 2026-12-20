import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency, type Product } from '../types';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getItemQuantity } = useCart();
  const inCartQty = getItemQuantity(product.id);
  const outOfStock = product.stock <= 0;
  const maxedOut = !outOfStock && inCartQty >= product.stock;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <article className="group flex flex-col bg-surface border border-border-hairline rounded-xl overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block focus:outline-none">
        <ProductMedia
          src={product.image}
          alt={product.name}
          category={product.category}
          className="aspect-[4/3] w-full"
          imgClassName="group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-ink-subtle">
          <span className="uppercase tracking-wider">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className={outOfStock ? 'text-danger font-medium' : 'tabular-nums'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 font-display text-base font-semibold text-ink hover:text-accent transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-sm text-ink-muted line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-border-hairline/70">
          <span className="font-mono text-base font-medium text-ink tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock || maxedOut}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              outOfStock || maxedOut
                ? 'bg-surface-muted text-ink-subtle cursor-not-allowed'
                : 'bg-ink text-white hover:bg-accent'
            }`}
          >
            {outOfStock ? (
              'Unavailable'
            ) : maxedOut ? (
              'Max in cart'
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
