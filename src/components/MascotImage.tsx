import { useState } from 'react';
import { Star } from 'lucide-react';

interface MascotImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function MascotImage({ src, alt, className = 'w-40 h-40' }: MascotImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-3xl bg-amber-100 border-2 border-amber-300 text-amber-600 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Star className="w-16 h-16 fill-amber-400 text-amber-500" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-contain select-none ${className}`}
    />
  );
}
