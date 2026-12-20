import { Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, extractApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { AddProductModal } from './AddProductModal';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  heading?: string;
  subtitle?: string;
  showControls?: boolean;
}

export function ProductList({
  heading = 'Featured Collection',
  subtitle = 'Thoughtfully engineered essentials ready to dispatch.',
  showControls = true,
}: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');
  const { syncStock } = useCart();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<Product[]>('/products');
      setProducts(res.data);
      syncStock(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load products right now.'));
    } finally {
      setLoading(false);
    }
  }, [syncStock]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!successNotice) return;
    const t = window.setTimeout(() => setSuccessNotice(''), 3500);
    return () => window.clearTimeout(t);
  }, [successNotice]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    products.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ['All', ...Array.from(unique).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, searchQuery, activeCategory, sortBy]);

  const handleProductCreated = (created: Product) => {
    // Immediate real-time update without page refresh (preserves Task 1 requirement)
    setProducts((prev) => [created, ...prev]);
    setSuccessNotice(`"${created.name}" has been added to the catalog.`);
    setActiveCategory('All');
    setSearchQuery('');
  };

  return (
    <section id="products" className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border-hairline">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
            {heading}
          </h2>
          <p className="mt-2 text-base text-ink-muted">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {successNotice && (
        <div className="mt-6 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-medium text-success">
          {successNotice}
        </div>
      )}

      {showControls && (
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Interactive category filter tabs */}
          <div className="flex items-center gap-1 p-1 bg-surface-muted rounded-lg overflow-x-auto max-w-full">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full sm:w-64 pl-9 pr-3.5 py-2 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price-asc' | 'price-desc')}
              aria-label="Sort products"
              className="px-3.5 py-2 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface border border-border-hairline rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-surface-muted" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-surface-muted rounded" />
                <div className="h-5 w-2/3 bg-surface-muted rounded" />
                <div className="h-3 w-full bg-surface-muted rounded" />
                <div className="pt-4 flex justify-between items-center">
                  <div className="h-5 w-16 bg-surface-muted rounded" />
                  <div className="h-8 w-24 bg-surface-muted rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 p-8 rounded-xl border border-red-200 bg-red-50 text-center">
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={() => void fetchProducts()}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-ink rounded-lg hover:bg-accent transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-8 p-12 rounded-xl border border-border-hairline bg-surface text-center">
          <p className="font-display text-lg font-semibold text-ink">No matching products</p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Adjust your filters or add a new item to the catalog.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {(searchQuery || activeCategory !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="px-4 py-2 text-sm font-medium text-ink border border-border-hairline rounded-lg hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="px-4 py-2 text-sm font-medium text-white bg-ink rounded-lg hover:bg-accent transition-colors cursor-pointer"
            >
              Add New Product
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <AddProductModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={handleProductCreated}
      />
    </section>
  );
}
