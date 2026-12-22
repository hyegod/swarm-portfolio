import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StarburstGlyph } from './SvgMarks';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export function WorksToDisciplinesBridge() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pinkRimRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const creamIrisRef = useRef<HTMLDivElement>(null);
  const compassRef = useRef<SVGSVGElement>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGSVGElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const guideLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const apply = (p: number) => {
        // Phase 1 (0.00 -> 0.38): PMV Diamond / Diagonal Camera Aperture slices open with electric-pink leading edge
        const rimT = easeInOutCubic(clamp01(p / 0.34));
        const stageT = easeInOutCubic(clamp01((p - 0.03) / 0.35));

        const buildDiamond = (t: number) => {
          // Expands from horizontal center seed to swallow all 4 corners cleanly (>100% reach)
          const rx = t * 112;
          const ry = t * 112;
          const top = (50 - ry).toFixed(2);
          const bot = (50 + ry).toFixed(2);
          const left = (50 - rx).toFixed(2);
          const right = (50 + rx).toFixed(2);
          return `polygon(50% ${top}%, ${right}% 50%, 50% ${bot}%, ${left}% 50%)`;
        };

        if (guideLineRef.current) {
          const lineScale = clamp01(p / 0.14);
          const lineFade = 1 - clamp01((p - 0.14) / 0.12);
          guideLineRef.current.style.opacity = (lineScale * lineFade).toFixed(3);
          guideLineRef.current.style.transform = `scaleX(${(0.08 + lineScale * 0.92).toFixed(3)})`;
        }

        if (pinkRimRef.current) {
          pinkRimRef.current.style.clipPath = buildDiamond(rimT);
        }
        if (stageRef.current) {
          stageRef.current.style.clipPath = buildDiamond(stageT);
        }

        // Phase 2 (0.28 -> 0.68): PMV Kinetic Counter-Sliding Statement + Live Drafting Arc + Spinning Compass
        if (compassRef.current) {
          const cOp = Math.sin(clamp01((p - 0.18) / 0.56) * Math.PI) * 0.35;
          compassRef.current.style.opacity = cOp.toFixed(3);
          compassRef.current.style.transform = `translate(-50%, -50%) scale(${(0.75 + p * 0.42).toFixed(3)}) rotate(${(p * 180).toFixed(1)}deg)`;
        }

        const exitOp = 1 - easeOutCubic(clamp01((p - 0.66) / 0.12));

        if (line1Ref.current) {
          const t1 = easeOutBack(clamp01((p - 0.25) / 0.18));
          const x = (1 - t1) * -120;
          const sk = (1 - t1) * -14;
          const op = Math.min(clamp01((p - 0.24) / 0.09), exitOp);
          line1Ref.current.style.opacity = op.toFixed(3);
          line1Ref.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${sk.toFixed(1)}deg)`;
        }
        if (line2Ref.current) {
          const t2 = easeOutBack(clamp01((p - 0.31) / 0.18));
          const x = (1 - t2) * 120;
          const sk = (1 - t2) * 14;
          const op = Math.min(clamp01((p - 0.3) / 0.09), exitOp);
          line2Ref.current.style.opacity = op.toFixed(3);
          line2Ref.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${sk.toFixed(1)}deg)`;
        }
        if (starRef.current) {
          starRef.current.style.transform = `rotate(${(p * 540).toFixed(1)}deg)`;
        }
        if (arcRef.current) {
          const arcT = easeOutCubic(clamp01((p - 0.34) / 0.22));
          arcRef.current.style.strokeDashoffset = (640 * (1 - arcT)).toFixed(1);
          arcRef.current.style.opacity = exitOp.toFixed(3);
        }

        // Phase 3 (0.68 -> 1.00): Analytical Cream Circular Iris blooms cleanly straight into the 3D Fanned Disciplines Deck
        const irisT = easeInOutCubic(clamp01((p - 0.68) / 0.29));
        if (creamIrisRef.current) {
          creamIrisRef.current.style.clipPath = `circle(${(irisT * 86).toFixed(2)}% at 50% 50%)`;
        }
      };

      apply(0);

      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
      });
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={trackRef} className="w2d-track" aria-hidden="true">
      <div className="w2d-sticky">
        {/* Hairline electric-pink drafting laser slicing horizontally right before diamond opens */}
        <div ref={guideLineRef} className="w2d-laser" />

        {/* Electric-pink leading diamond edge (3% ahead of deep pine stage) */}
        <div ref={pinkRimRef} className="w2d-diamond w2d-diamond--pink" />

        {/* Deep pine #1B2824 PMV Kinetic Stage */}
        <div ref={stageRef} className="w2d-diamond w2d-diamond--forest">
          <svg ref={compassRef} className="w2d-compass" viewBox="0 0 640 640" fill="none">
            <circle cx="320" cy="320" r="280" stroke="#EBE9E3" strokeWidth="1" strokeDasharray="8 12" />
            <circle cx="320" cy="320" r="195" stroke="#FF6BB5" strokeWidth="1.4" strokeDasharray="20 14" />
            <path d="M320 12V64M320 576V628M12 320H64M576 320H628" stroke="#FF6BB5" strokeWidth="1.6" />
          </svg>

          <div className="w2d-copy">
            <div ref={line1Ref} className="w2d-line">
              <span>BUILT ACROSS</span>
              <StarburstGlyph ref={starRef} className="w2d-star" />
            </div>
            <div ref={line2Ref} className="w2d-line w2d-line--pink">
              <span>FIVE DISCIPLINES.</span>
            </div>
            <svg className="w2d-arc-svg" viewBox="0 0 640 44" fill="none">
              <path
                ref={arcRef}
                d="M 16 32 Q 320 -12 624 32"
                stroke="#FF6BB5"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="640"
                strokeDashoffset="640"
              />
            </svg>
          </div>
        </div>

        {/* Analytical warm cream iris unveiling the 3D Fanned Card-Deck directly below */}
        <div ref={creamIrisRef} className="w2d-cream-iris" />
      </div>
    </div>
  );
}
