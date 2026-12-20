import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border-hairline bg-surface mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap"
          >
            ShopEase
          </Link>
          <p className="mt-2 text-sm text-ink-muted max-w-sm">
            Curated everyday essentials for focused workspaces, modern kitchens, and calm daily travel.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ink-muted">
          <Link to="/" className="hover:text-ink transition-colors whitespace-nowrap">
            Home
          </Link>
          <Link to="/products" className="hover:text-ink transition-colors whitespace-nowrap">
            Products
          </Link>
          <Link to="/cart" className="hover:text-ink transition-colors whitespace-nowrap">
            Cart
          </Link>
          <Link to="/my-orders" className="hover:text-ink transition-colors whitespace-nowrap">
            My Orders
          </Link>
        </nav>

        <p className="text-xs text-ink-subtle whitespace-nowrap">
          © {new Date().getFullYear()} ShopEase. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
