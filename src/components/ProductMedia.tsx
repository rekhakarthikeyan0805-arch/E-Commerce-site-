import { useState } from 'react';
import { isSafeClientImageUrl } from '../types';

interface ProductMediaProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
  imgClassName?: string;
}

export function ProductMedia({
  src,
  alt,
  category = 'Essentials',
  className = '',
  imgClassName = '',
}: ProductMediaProps) {
  const [failed, setFailed] = useState(false);
  const canRenderImg = !failed && isSafeClientImageUrl(src);

  if (!canRenderImg) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEFF2] via-[#E5E9EE] to-[#DCE1E7] text-[#3B424A] select-none p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="72"
          height="56"
          viewBox="0 0 72 56"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-80"
        >
          <path
            d="M12 18L22 10H50L60 18L56 21L16 21L12 18Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M20 21V44H52V21"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <line x1="16" y1="44" x2="56" y2="44" stroke="currentColor" strokeWidth="1.75" />
          <line x1="27" y1="30" x2="45" y2="30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="text-[11px] font-medium tracking-wider uppercase text-[#525860]">
          {category}
        </span>
        <span className="mt-1 text-sm font-semibold text-center text-[#14171A] max-w-[200px] leading-snug line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
