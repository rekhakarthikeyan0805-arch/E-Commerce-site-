import { Clock, Package, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, extractApiError } from '../api/client';
import { formatCurrency, formatDate, type Order } from '../types';

export function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<Order[]>('/orders/my-orders');
        if (active) setOrders(res.data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Unable to load your orders.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="pb-6 border-b border-border-hairline">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          My Orders
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Review your order history, delivery details, and shipment status.
        </p>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-surface border border-border-hairline animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 p-6 rounded-xl border border-red-200 bg-red-50 text-sm text-danger">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-12 text-center py-16 bg-surface border border-border-hairline rounded-2xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-surface-muted flex items-center justify-center text-ink-muted">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            No orders yet
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            When you place an order, it will appear here with its tracking ID and receipt.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-surface border border-border-hairline rounded-2xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-surface-muted/60 border-b border-border-hairline flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div>
                    <span className="text-xs text-ink-subtle block">Order ID</span>
                    <span className="font-mono font-semibold text-ink">{order.orderId}</span>
                  </div>
                  <div>
                    <span className="text-xs text-ink-subtle block">Order Date</span>
                    <span className="font-medium text-ink">{formatDate(order.orderDate)}</span>
                  </div>
                  <div>
                    <span className="text-xs text-ink-subtle block">Total Amount</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                  {order.status === 'Pending' ? (
                    <Clock className="w-4 h-4 text-ink-muted" />
                  ) : (
                    <Package className="w-4 h-4 text-success" />
                  )}
                  <span>{order.status}</span>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-ink-subtle mb-3">
                    Ordered Products
                  </h3>
                  <ul className="divide-y divide-border-hairline/70">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}`}
                        className="py-2.5 flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productId}`}
                            className="font-medium text-ink hover:text-accent transition-colors truncate block"
                          >
                            {item.name}
                          </Link>
                          <span className="text-xs text-ink-subtle tabular-nums">
                            Qty {item.quantity} × {formatCurrency(item.price)}
                          </span>
                        </div>
                        <span className="font-mono text-sm text-ink tabular-nums shrink-0">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-4 md:pl-6 md:border-l border-border-hairline text-sm">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-ink-subtle mb-3">
                    Delivery Address
                  </h3>
                  <p className="text-ink-muted leading-relaxed">
                    <span className="font-medium text-ink">
                      {order.deliveryAddress.fullName}
                    </span>
                    <br />
                    {order.deliveryAddress.phone}
                    <br />
                    {order.deliveryAddress.address}
                    <br />
                    {order.deliveryAddress.city}, {order.deliveryAddress.state}{' '}
                    {order.deliveryAddress.pincode}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
