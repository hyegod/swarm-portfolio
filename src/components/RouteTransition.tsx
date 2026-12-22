import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { StarburstGlyph } from './SvgMarks';

const ROUTE_LABELS: Record<string, string> = {
  '/': '01 / HOME',
  '/about': '02 / ABOUT',
  '/works': '03 / WORKS',
  '/disciplines': '04 / DISCIPLINES',
  '/capabilities': '04 / DISCIPLINES',
  '/contact': '05 / CONTACT',
};

export function RouteTransition({ pathname }: { pathname: string }) {
  // Track actual pathname changes (StrictMode-safe: never plays on initial page load / refresh)
  const prevPathRef = useRef(pathname);
  const veilRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const veil = veilRef.current;
    const band = bandRef.current;
    const mark = markRef.current;
    if (!veil || !band || !mark) return;

    const tl = gsap.timeline();
    tl.set(veil, { display: 'flex', clipPath: 'inset(0% 0% 0% 0%)' })
      .fromTo(
        band,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.62, ease: 'power3.out' },
        0
      )
      .fromTo(
        mark,
        { opacity: 0, y: 22, scale: 0.86, rotate: -22 },
        { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.42, ease: 'power3.out' },
        0.04
      )
      .to(
        mark,
        { opacity: 0, y: -20, scale: 1.06, rotate: 28, duration: 0.32, ease: 'power2.in' },
        '+=0.34'
      )
      .to(
        veil,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.78,
          ease: 'expo.inOut',
        },
        '-=0.18'
      )
      .set(veil, { display: 'none' });

    return () => {
      tl.kill();
      gsap.set(veil, { display: 'none' });
    };
  }, [pathname]);

  const label = ROUTE_LABELS[pathname] ?? 'GODDEV';

  return (
    <div ref={veilRef} className="route-curtain" aria-hidden="true">
      <div ref={bandRef} className="route-curtain-accent" />
      <div ref={markRef} className="route-curtain-mark">
        <StarburstGlyph className="route-curtain-star" />
        <span>{label}</span>
      </div>
    </div>
  );
}
