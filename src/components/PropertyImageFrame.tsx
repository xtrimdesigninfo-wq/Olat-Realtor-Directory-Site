import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface PropertyImageFrameProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  aspectClass?: string;
}

export function PropertyImageFrame({
  src,
  alt,
  className,
  imgClassName,
  priority = false,
  aspectClass = 'aspect-[16/10]',
}: PropertyImageFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'relative overflow-hidden bg-gradient-to-br from-[#EDE3D1] via-[#E2DACC] to-[#D6CBB8] flex flex-col items-center justify-center text-[#0F3D2E] p-4 text-center',
          aspectClass,
          className
        )}
      >
        <Building2 className="h-8 w-8 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium text-[#5E6B64] max-w-[220px] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-[#EDE3D1]', aspectClass, className)}>
      <img
        src={src}
        alt={alt}
        width={800}
        height={500}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
}
