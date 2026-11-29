import { Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-red-50/40 text-slate-500 p-6 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-2 text-red-700 shadow-xs">
          <ImageIcon className="w-5 h-5" />
        </div>
        {fallbackTitle && (
          <p className="text-xs font-medium text-slate-600 line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
