import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 ${
      isActive
        ? 'text-ink border-b border-ink'
        : 'text-ink-muted hover:text-ink border-b border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-border-hairline">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          ShopEase
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/my-orders" className={navLinkClass}>
            My Orders
          </NavLink>
        </nav>

        {/* Zone 3: Cart + Account actions */}
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${totalCount} items`}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
            <span className="tabular-nums text-sm font-semibold">{totalCount}</span>
          </Link>

          <div className="hidden md:flex items-center gap-4 shrink-0 pl-4 border-l border-border-hairline">
            {user ? (
              <>
                <span className="text-sm text-ink-muted truncate max-w-[140px]">
                  {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-ink hover:text-danger transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-ink hover:bg-[#272B30] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -mr-2 text-ink rounded-lg hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-hairline bg-surface px-6 py-5 space-y-4">
          <nav className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="text-base font-medium text-ink py-1"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileOpen(false)}
              className="text-base font-medium text-ink py-1"
            >
              Products
            </Link>
            <Link
              to="/my-orders"
              onClick={() => setMobileOpen(false)}
              className="text-base font-medium text-ink py-1"
            >
              My Orders
            </Link>
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="text-base font-medium text-ink py-1"
            >
              Cart ({totalCount})
            </Link>
          </nav>

          <div className="pt-4 border-t border-border-hairline flex flex-col gap-3">
            {user ? (
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-ink-muted truncate">{user.fullName}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-danger whitespace-nowrap cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center text-sm font-medium text-ink border border-border-hairline rounded-lg hover:bg-surface-muted transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center text-sm font-medium text-white bg-ink rounded-lg hover:bg-[#272B30] transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
