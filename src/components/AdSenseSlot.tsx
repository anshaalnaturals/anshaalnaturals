import { useEffect, useRef } from 'react';
import {
  ADSENSE_CLIENT_ID,
  SHOW_PLACEHOLDERS,
  type AdSlotConfig,
} from '../config/adsense';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSenseSlotProps {
  config: AdSlotConfig;
  surfaceClassName?: string;
}

export function AdSenseSlot({
  config,
  surfaceClassName = 'bg-[#FAF8F4]',
}: AdSenseSlotProps) {
  const pushedRef = useRef(false);
  const isLive = Boolean(ADSENSE_CLIENT_ID.trim() && config.slotId.trim());

  useEffect(() => {
    if (!isLive || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore if AdSense script has not loaded yet (e.g. ad blocker)
    }
  }, [isLive]);

  if (!isLive && !SHOW_PLACEHOLDERS) {
    return null;
  }

  return (
    <div className={`w-full ${surfaceClassName}`}>
      <div className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8">
        <div className="mx-auto max-w-[970px]">
          <p className="mb-1.5 text-center text-[11px] font-medium tracking-[0.08em] text-[#8A7F75]">
            Advertisement
          </p>

          {isLive ? (
            <div className={`overflow-hidden rounded-lg ${config.minHeightClass}`}>
              <ins
                className="adsbygoogle block w-full"
                style={{ display: 'block' }}
                data-ad-client={ADSENSE_CLIENT_ID}
                data-ad-slot={config.slotId}
                data-ad-format={config.format}
                data-full-width-responsive="true"
              />
            </div>
          ) : (
            <div
              data-ad-slot-placeholder={config.id}
              className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D3C7B7] bg-[#F5EFE6]/70 px-4 py-5 text-center ${config.minHeightClass}`}
            >
              <p className="text-[12.5px] font-semibold text-[#5E5248]">
                Google AdSense Placement — {config.label}
              </p>
              <p className="mt-1 text-[11.5px] text-[#7F7368]">{config.sizeHint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
