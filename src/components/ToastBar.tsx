import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function ToastBar() {
  const { toast, clearToast } = useCart();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 animate-rise max-w-sm"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium ${
          toast.tone === 'error'
            ? 'bg-surface border-red-200 text-danger'
            : 'bg-ink border-ink text-white'
        }`}
      >
        {toast.tone === 'error' ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span className="leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Dismiss notification"
          className="ml-1 opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
