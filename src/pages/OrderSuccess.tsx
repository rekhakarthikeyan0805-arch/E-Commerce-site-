import { CheckCircle2, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, extractApiError } from '../api/client';
import { formatCurrency, formatDate, type Order } from '../types';

export function OrderSuccess() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialOrder = (location.state as { order?: Order } | null)?.order || null;

  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialOrder || !id) return;
    let active = true;
    const loadOrder = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<Order>(`/orders/${encodeURIComponent(id)}`);
        if (active) setOrder(res.data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Unable to load order confirmation.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadOrder();
    return () => {
      active = false;
    };
  }, [id, initialOrder]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="text-sm text-ink-muted">Loading your receipt...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Order confirmation unavailable
        </h1>
        <p className="mt-2 text-sm text-ink-muted">{error || 'Order could not be found.'}</p>
        <Link
          to="/my-orders"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
        >
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <div className="bg-surface border border-border-hairline rounded-2xl p-8 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-emerald-50 flex items-center justify-center text-success shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-success">
              Order Confirmed
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
              Thank you for your order
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Your order is recorded and preparing for dispatch.
            </p>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-border-hairline text-sm">
          <div>
            <dt className="text-ink-subtle">Order ID</dt>
            <dd className="mt-1 font-mono font-semibold text-ink">{order.orderId}</dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Order Date</dt>
            <dd className="mt-1 font-medium text-ink">{formatDate(order.orderDate)}</dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Status</dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 font-medium text-ink">
              <Package className="w-4 h-4 text-ink-muted" />
              {order.status}
            </dd>
          </div>
        </dl>

        <div className="mt-7">
          <h2 className="font-display text-base font-semibold text-ink">Ordered Items</h2>
          <ul className="mt-4 divide-y divide-border-hairline">
            {order.items.map((item) => (
              <li
                key={`${order.id}-${item.productId}`}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">{item.name}</p>
                  <p className="text-xs text-ink-subtle tabular-nums">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-mono font-medium text-ink tabular-nums shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-border-hairline flex justify-between items-baseline">
            <span className="text-base font-semibold text-ink">Total Paid / Due</span>
            <span className="font-mono text-xl font-semibold text-ink tabular-nums">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border-hairline text-sm">
          <h2 className="font-display text-base font-semibold text-ink">Delivery Address</h2>
          <p className="mt-2 text-ink-muted leading-relaxed">
            {order.deliveryAddress.fullName} · {order.deliveryAddress.phone}
            <br />
            {order.deliveryAddress.address}
            <br />
            {order.deliveryAddress.city}, {order.deliveryAddress.state}{' '}
            {order.deliveryAddress.pincode}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/my-orders"
            className="px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
          >
            View My Orders
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 text-sm font-medium text-ink border border-border-hairline hover:bg-surface-muted rounded-lg transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
