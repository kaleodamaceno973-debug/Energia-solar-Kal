import { useState } from 'react';
import { Sun } from 'lucide-react';
import type { WebPAsset } from '../data/solesluzData';

interface ResponsiveWebPProps {
  asset: WebPAsset;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ResponsiveWebP({
  asset,
  alt,
  className = '',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
}: ResponsiveWebPProps) {
  const [failed, setFailed] = useState(false);

  if (failed || (!asset.src640 && !asset.src1280)) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF8EC] via-[#FDE68A]/45 to-[#F9A210]/20 text-[#111111] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sun className="w-8 h-8 text-[#F9A210] mb-2" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#5C5C5C] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={asset.src1280 || asset.src640}
      srcSet={`${asset.src640} 640w, ${asset.src1280} 1280w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
