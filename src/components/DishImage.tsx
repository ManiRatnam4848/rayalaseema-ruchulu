import { useState } from 'react';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  focusClass?: string;
}

export function DishImage({ src, alt, className = '', focusClass = 'object-center' }: DishImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF7F2] via-[#EFE7D8] to-[#E5D7BE] text-[#4A0E14] p-4 text-center ${className}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-80"
        >
          <path
            d="M6 28H30M9 28V16M27 28V16M18 28V16M7 16H29M11 12H25M15 8H21"
            stroke="#4A0E14"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-serif text-xs font-semibold tracking-wide text-[#4A0E14]/90 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${focusClass} ${className}`}
    />
  );
}
