import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';

interface PortalPhotoProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function PortalPhoto({ src, alt, className = '', fallbackTitle }: PortalPhotoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#102A43] via-[#0B3B34] to-[#006A4E] text-white flex flex-col items-center justify-center p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Camera className="w-7 h-7 text-[#F4C542] mb-2 opacity-90" />
        <span className="text-xs font-medium text-slate-100 line-clamp-2 max-w-[24ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
