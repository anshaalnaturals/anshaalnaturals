import { useState } from 'react';

export function BrandMark({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex flex-col items-center leading-none select-none ${className}`}
      >
        <span className="font-display text-[24px] font-semibold tracking-[0.06em] text-[#1F1814]">
          ANSHAAL
        </span>
        <span className="-mt-[2px] text-[10.5px] font-medium tracking-[0.28em] text-[#352A23]">
          NATURALS
        </span>
      </span>
    );
  }

  return (
    <img
      src="/images/brand_logo.png"
      alt="Anshaal Naturals"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block h-[46px] w-auto select-none object-contain sm:h-[50px] ${className}`}
    />
  );
}
