import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, extractApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, type Order } from '../types';

export function Checkout() {
  const { user } = useAuth();
  const { items, grandTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add one or more products to your cart before placing an order.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d][\d\s()-]{6,18}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (address.trim().length < 6) {
      setError('Please enter your full street delivery address.');
      return;
    }
    if (city.trim().length < 2 || state.trim().length < 2) {
      setError('Please enter both city and state.');
      return;
    }
    if (!/^[A-Za-z0-9\s-]{4,12}$/.test(pincode.trim())) {
      setError('Please enter a valid pincode or postal code.');
      return;
    }

    setSubmitting(true);
    try {
      // Only productId and quantity are sent; backend fetches authoritative prices and verifies stock.
      const payload = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        deliveryAddress: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
        },
      };

      const res = await api.post<{ order: Order; message: string }>('/orders', payload);
      clearCart();
      navigate(`/order-success/${res.data.order.orderId}`, {
        replace: true,
        state: { order: res.data.order },
      });
    } catch (err) {
      setError(extractApiError(err, 'Unable to place your order right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </Link>

      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Checkout
      </h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Enter your delivery details. Payment is handled on delivery or invoice confirmation after verification.
      </p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface border border-border-hairline rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-lg font-semibold text-ink">Delivery Information</h2>

          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-danger">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="co-name" className="block text-sm font-medium text-ink mb-1.5">
                Customer Name
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="co-email" className="block text-sm font-medium text-ink mb-1.5">
                Email Address
              </label>
              <input
                id="co-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="co-phone" className="block text-sm font-medium text-ink mb-1.5">
              Phone Number
            </label>
            <input
              id="co-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 014 8892"
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="co-address" className="block text-sm font-medium text-ink mb-1.5">
              Full Delivery Address
            </label>
            <textarea
              id="co-address"
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / apartment number, street name, landmark"
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="co-city" className="block text-sm font-medium text-ink mb-1.5">
                City
              </label>
              <input
                id="co-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="co-state" className="block text-sm font-medium text-ink mb-1.5">
                State
              </label>
              <input
                id="co-state"
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="co-pincode" className="block text-sm font-medium text-ink mb-1.5">
                Pincode
              </label>
              <input
                id="co-pincode"
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-border-hairline">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : `Place Order · ${formatCurrency(grandTotal)}`}
            </button>
          </div>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-surface border border-border-hairline rounded-2xl p-6 sm:p-8 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-semibold text-ink">Order Summary</h2>

          <ul className="mt-5 divide-y divide-border-hairline">
            {items.map((item) => (
              <li key={item.productId} className="py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                  <p className="text-xs text-ink-subtle tabular-nums mt-0.5">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-mono text-sm font-medium text-ink tabular-nums shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 pt-4 border-t border-border-hairline space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Shipping</dt>
              <dd className="text-success font-medium">Free</dd>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-border-hairline">
              <dt className="text-base font-semibold text-ink">Total Amount</dt>
              <dd className="font-mono text-xl font-semibold text-ink tabular-nums">
                {formatCurrency(grandTotal)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex items-start gap-2.5 text-xs text-ink-subtle">
            <ShieldCheck className="w-4 h-4 shrink-0 text-success mt-0.5" />
            <span>
              Stock availability and final prices are verified on the server before confirming your order. Default order status is Pending.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
