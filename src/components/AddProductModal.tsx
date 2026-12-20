import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api, extractApiError } from '../api/client';
import type { Product } from '../types';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (product: Product) => void;
}

const DEFAULT_CATEGORIES = ['Audio', 'Workspace', 'Kitchen', 'Lighting', 'Carry', 'Essentials'];

export function AddProductModal({ open, onClose, onCreated }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Workspace');
  const [stock, setStock] = useState('10');
  const [image, setImage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const resetForm = () => {
    setName('');
    setPrice('');
    setDescription('');
    setCategory('Workspace');
    setStock('10');
    setImage('');
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (name.trim().length < 2) {
      setError('Product name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Enter a valid non-negative price.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError('Stock must be a non-negative whole number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<Product>('/products', {
        name: name.trim(),
        price: numericPrice,
        description: description.trim(),
        category: category.trim() || 'Essentials',
        stock: numericStock,
        image: image.trim(),
      });
      onCreated(res.data);
      resetForm();
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to add product.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-heading"
    >
      <div className="w-full max-w-lg bg-surface border border-border-hairline rounded-xl shadow-xl animate-rise max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-hairline">
          <h2 id="add-product-heading" className="font-display text-lg font-semibold text-ink">
            Add New Product
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-ink-muted hover:text-ink rounded-lg hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-danger">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="prod-name" className="block text-sm font-medium text-ink mb-1.5">
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Wireless Mechanical Numpad"
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-price" className="block text-sm font-medium text-ink mb-1.5">
                Price (USD)
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="49.99"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink tabular-nums placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-sm font-medium text-ink mb-1.5">
                Available Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                required
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-category" className="block text-sm font-medium text-ink mb-1.5">
              Category
            </label>
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prod-description" className="block text-sm font-medium text-ink mb-1.5">
              Description
            </label>
            <textarea
              id="prod-description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe materials, dimensions, and key features."
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent resize-none"
            />
          </div>

          <div>
            <label htmlFor="prod-image" className="block text-sm font-medium text-ink mb-1.5">
              Image URL <span className="text-ink-subtle font-normal">(optional)</span>
            </label>
            <input
              id="prod-image"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/product.jpg"
              className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink border border-border-hairline rounded-lg hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-medium text-white bg-ink hover:bg-accent rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
