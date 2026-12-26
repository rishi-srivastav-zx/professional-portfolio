import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#F3F1EC] text-[#66666E] ${wrapperClassName}`}
      >
        <div className="flex flex-col items-center gap-2 px-6 text-center">
          <Layers className="h-6 w-6 stroke-[1.5] text-[#C2410C]" aria-hidden="true" />
          <span className="max-w-xs text-[13px] leading-snug">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F3F1EC] ${wrapperClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    </div>
  );
}
