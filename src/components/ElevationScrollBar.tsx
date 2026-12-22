import { useEffect, useRef, type RefObject } from 'react';
import type { ScrollTelemetry } from '../hooks/useSmoothScroll';

export function ElevationScrollBar({
  scrollRef,
}: {
  scrollRef: RefObject<ScrollTelemetry>;
  pathname?: string;
}) {
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let alive = true;

    const update = () => {
      if (!alive) return;
      const p = scrollRef.current.progress;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      raf = requestAnimationFrame(update);
    };

    raf = requestAnimationFrame(update);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [scrollRef]);

  return (
    <div className="elev-mobile-bar" aria-hidden="true">
      <span className="elev-mobile-fill" ref={fillRef} />
    </div>
  );
}
