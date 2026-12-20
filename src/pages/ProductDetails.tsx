import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, extractApiError } from '../api/client';
import { ProductMedia } from '../components/ProductMedia';
import { useCart } from '../context/CartContext';
import { formatCurrency, type Product } from '../types';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, getItemQuantity } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      if (!id) {
        setError('No product ID specified.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await api.get<Product>(`/products/${encodeURIComponent(id)}`);
        if (!active) return;
        setProduct(res.data);
        setQuantity(1);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err, 'Product not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="h-4 w-32 bg-surface-muted rounded mb-8 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/3] bg-surface-muted rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-24 bg-surface-muted rounded animate-pulse" />
            <div className="h-10 w-3/4 bg-surface-muted rounded animate-pulse" />
            <div className="h-8 w-32 bg-surface-muted rounded animate-pulse" />
            <div className="h-24 w-full bg-surface-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">Product Not Found</h1>
        <p className="mt-3 text-sm text-ink-muted">
          {error || 'We could not find the item you requested.'}
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            to="/products"
            className="px-5 py-2.5 text-sm font-medium text-ink border border-border-hairline rounded-lg hover:bg-surface-muted transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const inCartQty = getItemQuantity(product.id);
  const availableToAdd = Math.max(0, product.stock - inCartQty);
  const outOfStock = product.stock <= 0;
  const maxReached = !outOfStock && availableToAdd === 0;

  const handleAdd = () => {
    const result = addToCart(product, quantity);
    if (result.ok) {
      setAddedFeedback(true);
      setQuantity(1);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Product Image */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <ProductMedia
            src={product.image}
            alt={product.name}
            category={product.category}
            className="aspect-[4/3] w-full rounded-2xl border border-border-hairline"
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-surface border border-border-hairline rounded-2xl p-8">
          <div className="flex items-center gap-2 text-xs text-ink-subtle">
            <span className="uppercase tracking-wider">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className={outOfStock ? 'text-danger font-medium' : 'text-success font-medium tabular-nums'}>
              {outOfStock ? 'Out of stock' : `${product.stock} units available`}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink leading-tight">
            {product.name}
          </h1>

          <p className="mt-4 font-mono text-2xl font-medium text-ink tabular-nums">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-6 text-base text-ink-muted leading-relaxed">
            {product.description}
          </p>

          <div className="mt-8 pt-6 border-t border-border-hairline space-y-5">
            {!outOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Quantity</span>
                <div className="inline-flex items-center border border-border-hairline rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || maxReached}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-mono text-sm font-medium tabular-nums text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, availableToAdd), q + 1))
                    }
                    disabled={quantity >= availableToAdd || maxReached}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {inCartQty > 0 && (
              <p className="text-xs text-ink-muted tabular-nums">
                You currently have {inCartQty} unit{inCartQty === 1 ? '' : 's'} of this item in your cart.
              </p>
            )}

            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock || maxReached}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors disabled:bg-surface-muted disabled:text-ink-subtle disabled:cursor-not-allowed cursor-pointer"
            >
              {outOfStock ? (
                'Out of Stock'
              ) : maxReached ? (
                'Maximum Stock in Cart'
              ) : addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart · {formatCurrency(product.price * quantity)}
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-2 text-sm">
              <Link
                to="/"
                className="text-ink-muted hover:text-ink transition-colors underline underline-offset-4"
              >
                Back to Home
              </Link>
              <Link
                to="/cart"
                className="font-medium text-accent hover:text-accent-hover transition-colors"
              >
                View Cart
              </Link>
            </div>
          </div>

          <dl className="mt-8 pt-6 border-t border-border-hairline space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Category</dt>
              <dd className="text-ink font-medium">{product.category}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Stock</dt>
              <dd className="text-ink font-medium tabular-nums">{product.stock} units</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Shipping</dt>
              <dd className="text-ink font-medium">Free standard dispatch</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
