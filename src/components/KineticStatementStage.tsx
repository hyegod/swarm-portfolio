import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AxisGlyph, SplitDialGlyph, StarburstGlyph } from './SvgMarks';

const RidgeParallax = lazy(() => import('./originkit/ui/ridge-parallax'));

gsap.registerPlugin(ScrollTrigger);

const BEAT1_TOP = 'STRUCTURE'.split('');
const BEAT1_BOT = 'DECORATION.'.split('');

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.75;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export function KineticStatementStage() {
  const trackRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const slashARef = useRef<HTMLDivElement>(null);
  const slashBRef = useRef<HTMLDivElement>(null);
  const trussLineRef = useRef<SVGPathElement>(null);
  const bezierLineRef = useRef<SVGPathElement>(null);
  const tensionArcRef = useRef<SVGPathElement>(null);
  const topCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const midRowRef = useRef<HTMLDivElement>(null);
  const botCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const beat2LinesRef = useRef<(HTMLDivElement | null)[]>([]);
  const spinGlyphRef = useRef<HTMLSpanElement>(null);

  const [inView, setInView] = useState(true);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1024px)').matches : false
  );

  // Lazy-gate WebGL rendering when far off-screen to preserve 60 FPS elsewhere
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const mq = window.matchMedia('(max-width: 1024px)');
    const syncCompact = () => setIsCompact(mq.matches);
    syncCompact();
    mq.addEventListener('change', syncCompact);

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '500px 0px 500px 0px' }
    );
    io.observe(el);

    return () => {
      mq.removeEventListener('change', syncCompact);
      io.disconnect();
    };
  }, []);

  // All-viewport (Desktop, Tablet & Mobile) scroll-scrubbed PMV kinetic choreography
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (frameRef.current) frameRef.current.style.clipPath = '';
      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = '1';
        beat2Ref.current.style.visibility = 'visible';
      }
      beat2LinesRef.current.forEach((line) => {
        if (!line) return;
        line.style.opacity = '1';
        line.style.transform = '';
      });
      return;
    }

    const ctx = gsap.context(() => {
      let lastBeat = 0;
      let slashTl: gsap.core.Timeline | null = null;

      const fireSlash = (forward: boolean) => {
        const a = slashARef.current;
        const b = slashBRef.current;
        if (!a || !b) return;
        slashTl?.kill();
        const fromA = forward ? '-115vw' : '135vw';
        const toA = forward ? '135vw' : '-115vw';
        const fromB = forward ? '115vw' : '-135vw';
        const toB = forward ? '-135vw' : '115vw';

        slashTl = gsap.timeline();
        slashTl
          .set([a, b], { opacity: 1 })
          .fromTo(
            a,
            { x: fromA, skewX: -18 },
            { x: toA, skewX: -18, duration: 0.54, ease: 'expo.inOut' },
            0
          )
          .fromTo(
            b,
            { x: fromB, skewX: -18 },
            { x: toB, skewX: -18, duration: 0.54, ease: 'expo.inOut' },
            0.04
          )
          .set([a, b], { opacity: 0 });
      };

      const apply = (p: number) => {
        // Real object aperture: the live 3D RidgeParallax canvas ITSELF expands from framed cinema window
        if (frameRef.current) {
          const openT = 1 - easeInOutCubic(clamp01(p / 0.17));
          const closeT = easeInOutCubic(clamp01((p - 0.87) / 0.13));
          const edge = Math.max(openT, closeT);
          const insetY = edge * 13;
          const insetX = edge * 9.5;
          const rad = edge * 32;
          frameRef.current.style.clipPath =
            edge > 0.002
              ? `inset(${insetY.toFixed(2)}% ${insetX.toFixed(2)}% ${insetY.toFixed(2)}% ${insetX.toFixed(2)}% round ${rad.toFixed(1)}px)`
              : 'none';
        }

        // Live SVG structural elevation & Bezier spline draws
        if (trussLineRef.current) {
          trussLineRef.current.style.strokeDashoffset = (1500 * (1 - easeOutCubic(clamp01((p - 0.06) / 0.36)))).toFixed(1);
        }
        if (bezierLineRef.current) {
          bezierLineRef.current.style.strokeDashoffset = (-1500 * (1 - easeOutCubic(clamp01((p - 0.18) / 0.48)))).toFixed(1);
        }

        if (spinGlyphRef.current) {
          spinGlyphRef.current.style.transform = `rotate(${(p * 620).toFixed(1)}deg)`;
        }

        // Fire one-shot PMV diagonal whip-cut when crossing beat boundary
        const nextBeat = p >= 0.49 ? 1 : 0;
        if (nextBeat !== lastBeat) {
          const goingForward = nextBeat > lastBeat;
          lastBeat = nextBeat;
          fireSlash(goingForward);
        }

        // BEAT 01 (0.08 -> 0.50): Per-letter elastic PMV slam on STRUCTURE / BEFORE / DECORATION.
        const b1Exit = easeInOutCubic(clamp01((p - 0.44) / 0.08));
        if (beat1Ref.current) {
          const op = 1 - b1Exit;
          const sc = 1 - b1Exit * 0.14;
          const yOut = -b1Exit * 56;
          beat1Ref.current.style.opacity = op.toFixed(3);
          beat1Ref.current.style.transform = `translate3d(0, ${yOut.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
          beat1Ref.current.style.visibility = op > 0.01 ? 'visible' : 'hidden';
        }

        topCharsRef.current.forEach((span, i) => {
          if (!span) return;
          const cT = clamp01((p - (0.08 + i * 0.014)) / 0.15);
          const sp = easeOutBack(cT);
          const y = (1 - sp) * (i % 2 === 0 ? -92 : 92);
          const rot = (1 - sp) * (i % 2 === 0 ? -18 : 18);
          const sc = Math.max(0.2, 1.85 - sp * 0.85);
          span.style.opacity = clamp01(cT * 3).toFixed(3);
          span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        });

        if (midRowRef.current) {
          const mT = clamp01((p - 0.15) / 0.16);
          const sp = easeOutBack(mT);
          midRowRef.current.style.opacity = clamp01(mT * 2.8).toFixed(3);
          midRowRef.current.style.transform = `translate3d(0, ${((1 - sp) * 44).toFixed(1)}px, 0) scale(${(0.76 + sp * 0.24).toFixed(3)})`;
        }

        botCharsRef.current.forEach((span, i) => {
          if (!span) return;
          const cT = clamp01((p - (0.19 + i * 0.013)) / 0.15);
          const sp = easeOutBack(cT);
          const y = (1 - sp) * 86;
          const rot = (1 - sp) * (i % 2 === 0 ? 16 : -16);
          const sk = (1 - sp) * 18;
          span.style.opacity = clamp01(cT * 3).toFixed(3);
          span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) skewX(${sk.toFixed(1)}deg)`;
        });

        // BEAT 02 (0.49 -> 0.90): Counter-sliding skewed PMV kinetic statement
        const b2In = easeOutCubic(clamp01((p - 0.48) / 0.11));
        if (beat2Ref.current) {
          beat2Ref.current.style.opacity = b2In.toFixed(3);
          beat2Ref.current.style.visibility = b2In > 0.01 ? 'visible' : 'hidden';
        }

        beat2LinesRef.current.forEach((line, i) => {
          if (!line) return;
          const lT = clamp01((p - (0.49 + i * 0.05)) / 0.17);
          const sp = easeOutBack(lT);
          const dir = i % 2 === 0 ? -1 : 1;
          const x = (1 - sp) * 104 * dir;
          const sk = (1 - sp) * 14 * dir;
          const y = (1 - sp) * 28;
          line.style.opacity = clamp01(lT * 2.6).toFixed(3);
          line.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) skewX(${sk.toFixed(1)}deg)`;
        });

        if (tensionArcRef.current) {
          const arcT = easeOutCubic(clamp01((p - 0.58) / 0.22));
          tensionArcRef.current.style.strokeDashoffset = (900 * (1 - arcT)).toFixed(1);
        }
      };

      apply(0);

      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
      });
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      className="kinetic-stage-track"
      data-section="quote"
      aria-label="Engineering manifesto"
    >
      <div className="kinetic-stage-sticky">
        <div ref={frameRef} className="kinetic-stage-frame">
          {/* Genuine Originkit RidgeParallax WebGL Topographic Canvas */}
          <div className="kinetic-ridge-bg" aria-hidden="true">
            {inView ? (
              <Suspense fallback={null}>
                <RidgeParallax
                  background="#1B2824"
                  baseColor="#9CA28F"
                  accentColor="#FF6BB5"
                  density={isCompact ? 80 : 135}
                  dotSize={isCompact ? 260 : 320}
                  speed={42}
                  pointer={isCompact ? 0 : 85}
                  range={{
                    layers: isCompact ? 7 : 10,
                    height: 152,
                    roughness: 76,
                    fall: 235,
                    seed: 4,
                  }}
                  depth={{
                    parallax: 185,
                    haze: 90,
                    travelStart: -1100,
                    travelEnd: 1100,
                  }}
                  style={{ minWidth: 0, minHeight: 0, width: '100%', height: '100%' }}
                />
              </Suspense>
            ) : null}
            <div className="kinetic-ridge-vignette" />
          </div>

          {/* Animated SVG Structural Truss & Sweeping Bezier Spline */}
          <svg
            className="kinetic-truss-svg"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={trussLineRef}
              d="M0 220 L160 148 L310 212 L480 112 L650 208 L820 96 L990 198 L1160 124 L1310 194 L1440 140"
              stroke="rgba(255, 107, 181, 0.34)"
              strokeWidth="1.6"
              strokeDasharray="1500"
              strokeDashoffset={isCompact ? '0' : '1500'}
            />
            <path
              ref={bezierLineRef}
              d="M0 78 C 360 280, 1080 -10, 1440 210"
              stroke="rgba(235, 233, 227, 0.22)"
              strokeWidth="1.4"
              strokeDasharray="1500"
              strokeDashoffset="-1500"
            />
          </svg>

          {/* PMV Geometric Diagonal Razor Shutter Whip (All viewports) */}
          <div className="kinetic-slash-layer" aria-hidden="true">
            <div ref={slashARef} className="kinetic-slash kinetic-slash--pink" />
            <div ref={slashBRef} className="kinetic-slash kinetic-slash--cream" />
          </div>

          {/* BEAT 01: Per-Letter Elastic PMV Punchline */}
          <div ref={beat1Ref} className="kinetic-beat kinetic-beat--1">
            <div className="kinetic-beat1-grid">
              <div className="kinetic-word" aria-label="STRUCTURE">
                {BEAT1_TOP.map((ch, i) => (
                  <span
                    key={`t-${i}`}
                    ref={(el) => { topCharsRef.current[i] = el; }}
                    className="kinetic-char"
                    aria-hidden="true"
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <div ref={midRowRef} className="kinetic-word kinetic-word--glyph-row">
                <span ref={spinGlyphRef} className="kinetic-inline-glyph">
                  <StarburstGlyph className="kinetic-svg-star" />
                </span>
                <span>BEFORE</span>
                <AxisGlyph className="kinetic-svg-axis" />
              </div>
              <div className="kinetic-word kinetic-word--pink" aria-label="DECORATION.">
                {BEAT1_BOT.map((ch, i) => (
                  <span
                    key={`b-${i}`}
                    ref={(el) => { botCharsRef.current[i] = el; }}
                    className="kinetic-char"
                    aria-hidden="true"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* BEAT 02: Pure Editorial Statement — zero corner HUD noise */}
          <div ref={beat2Ref} className="kinetic-beat kinetic-beat--2">
            <div className="kinetic-quote-stack">
              <div
                ref={(el) => { beat2LinesRef.current[0] = el; }}
                className="kinetic-quote-line"
              >
                <span>IN CONCRETE</span>
                <SplitDialGlyph className="kinetic-svg-dial" />
                <span className="kinetic-txt-pink">&amp; IN CODE</span>
              </div>
              <div
                ref={(el) => { beat2LinesRef.current[1] = el; }}
                className="kinetic-quote-line"
              >
                <span>CLARITY OF LOAD PATHS</span>
              </div>
              <div
                ref={(el) => { beat2LinesRef.current[2] = el; }}
                className="kinetic-quote-line kinetic-quote-line--accent"
              >
                <span>DECIDES WHAT LASTS.</span>
              </div>

              <svg
                className="kinetic-tension-svg"
                viewBox="0 0 900 44"
                fill="none"
                aria-hidden="true"
              >
                <path
                  ref={tensionArcRef}
                  d="M8 8 Q 450 48 892 8"
                  stroke="#FF6BB5"
                  strokeWidth="2.2"
                  strokeDasharray="900"
                  strokeDashoffset="900"
                />
              </svg>

              <p className="kinetic-quote-author">
                GODLIFT FARRELIO · GODDEV
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
