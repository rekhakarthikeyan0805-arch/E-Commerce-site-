import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductList } from '../components/ProductList';

const HERO_IMAGE = '/src/assets/images/hero_modern_workspace_1797749625692.jpg';

export function Home() {
  return (
    <div>
      {/* Editorial Storefront Hero (2-column balanced split) */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-surface border border-border-hairline rounded-2xl overflow-hidden">
          <div className="lg:col-span-5 flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="text-xs font-medium tracking-wider uppercase text-ink-subtle">
              Everyday Objects
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.25rem,3.8vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-ink">
              Tools shaped for focused daily work.
            </h1>
            <p className="mt-5 text-base text-ink-muted leading-relaxed max-w-md">
              Explore audio gear, desk hardware, pour-over essentials, and commuter packs built for lasting clarity.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#products"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors whitespace-nowrap"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/products"
                className="text-sm font-medium text-ink-muted hover:text-ink underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                Browse Full Catalog
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] bg-surface-muted">
            <img
              src={HERO_IMAGE}
              alt="ShopEase curated desk essentials featuring aluminum desk lamp, wireless headphones, and leather folio on concrete table"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured Catalog + Task 1 Add New Product */}
      <ProductList
        heading="Featured Collection"
        subtitle="Real-time inventory with instant cart updates and direct product creation."
      />

      {/* Quiet 3-column storefront commitments */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-border-hairline">
          <div>
            <span className="font-mono text-xs text-ink-subtle tabular-nums">01</span>
            <h3 className="mt-2 font-display text-lg font-semibold text-ink">
              Real-Time Inventory
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Every quantity check and stock deduction is confirmed against the live catalog before your order is finalized.
            </p>
          </div>
          <div>
            <span className="font-mono text-xs text-ink-subtle tabular-nums">02</span>
            <h3 className="mt-2 font-display text-lg font-semibold text-ink">
              Server-Verified Pricing
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Checkout totals are recalculated from authoritative product records so every receipt stays accurate.
            </p>
          </div>
          <div>
            <span className="font-mono text-xs text-ink-subtle tabular-nums">03</span>
            <h3 className="mt-2 font-display text-lg font-semibold text-ink">
              Protected Order History
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Track past shipments, delivery addresses, and itemized receipts securely inside your personal account.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
