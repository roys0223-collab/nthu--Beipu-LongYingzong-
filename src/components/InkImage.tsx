import React, { useState } from 'react';

interface InkImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

/**
 * Resilient image container following Zero-Broken-Image policy.
 * Always sets referrerPolicy="no-referrer" and provides an ink-wash fallback if loading fails.
 */
export const InkImage: React.FC<InkImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDE2CE] via-[#E5D6BC] to-[#D9C7A7] text-[#593E2B] p-6 text-center ${className}`}
      >
        <svg
          className="w-10 h-10 mb-2 opacity-60"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M6 36L16 22L24 30L33 18L42 36H6Z" />
          <circle cx="15" cy="14" r="3" />
        </svg>
        <span className="font-serif-tc text-sm tracking-widest">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
