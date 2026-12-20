import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { ProductMedia } from '../components/ProductMedia';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, type Product } from '../types';

export function Cart() {
  const { items, grandTotal, totalCount, updateQuantity, removeFromCart, syncStock } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Refresh latest stock & price from backend when opening the cart
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const res = await api.get<Product[]>('/products');
        if (active) syncStock(res.data);
      } catch {
        // Keep existing local cart silently if offline
      }
    };
    void refresh();
    return () => {
      active = false;
    };
  }, [syncStock]);

  const handleCheckoutClick = () => {
    if (!user) {
      navigate('/login?next=/checkout');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-surface-muted flex items-center justify-center text-ink-muted">
          <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Browse our collection to add products to your shopping bag.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
        >
          Continue Shopping
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="pb-6 border-b border-border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            Shopping Cart
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted tabular-nums">
            {totalCount} item{totalCount === 1 ? '' : 's'} saved in your bag
          </p>
        </div>
        <Link
          to="/products"
          className="text-sm font-medium text-ink-muted hover:text-ink underline underline-offset-4 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Line Items */}
        <div className="lg:col-span-8 divide-y divide-border-hairline bg-surface border border-border-hairline rounded-2xl overflow-hidden">
          {items.map((item) => {
            const atMin = item.quantity <= 1;
            const atMax = item.stock > 0 && item.quantity >= item.stock;
            const subtotal = item.price * item.quantity;

            return (
              <div
                key={item.productId}
                className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="w-28 aspect-[4/3] shrink-0 rounded-lg overflow-hidden border border-border-hairline"
                >
                  <ProductMedia
                    src={item.image}
                    alt={item.name}
                    category={item.category}
                    className="w-full h-full"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-ink-subtle">
                    <span className="uppercase tracking-wider">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.stock} in stock</span>
                  </div>
                  <Link
                    to={`/products/${item.productId}`}
                    className="mt-1 block font-display text-base font-semibold text-ink hover:text-accent transition-colors truncate"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 font-mono text-sm text-ink-muted tabular-nums">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto">
                  <div className="inline-flex items-center border border-border-hairline rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={atMin}
                      aria-label={`Decrease quantity for ${item.name}`}
                      className="w-9 h-9 flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-medium tabular-nums text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={atMax}
                      aria-label={`Increase quantity for ${item.name}`}
                      className="w-9 h-9 flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[84px]">
                    <p className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatCurrency(subtotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="p-2 text-ink-subtle hover:text-danger transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 bg-surface border border-border-hairline rounded-2xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-semibold text-ink">Order Summary</h2>

          <dl className="mt-5 space-y-3 text-sm pb-5 border-b border-border-hairline">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Items ({totalCount})</dt>
              <dd className="font-mono text-ink tabular-nums">{formatCurrency(grandTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Standard Shipping</dt>
              <dd className="text-success font-medium">Free</dd>
            </div>
          </dl>

          <div className="pt-5 flex items-baseline justify-between">
            <span className="text-base font-semibold text-ink">Grand Total</span>
            <span className="font-mono text-xl font-semibold text-ink tabular-nums">
              {formatCurrency(grandTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCheckoutClick}
            className="mt-6 w-full py-3.5 px-5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors cursor-pointer"
          >
            {user ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>

          <Link
            to="/products"
            className="mt-3 block w-full py-2.5 text-center text-sm font-medium text-ink border border-border-hairline hover:bg-surface-muted rounded-lg transition-colors"
          >
            Continue Shopping
          </Link>

          <p className="mt-4 text-xs text-ink-subtle leading-relaxed">
            Final pricing and inventory availability are verified directly on the server when you place your order.
          </p>
        </aside>
      </div>
    </div>
  );
}
