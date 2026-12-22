import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from './reactbits/Magnet';
import { StarburstGlyph } from './SvgMarks';

gsap.registerPlugin(ScrollTrigger);

const PILL_WORD = 'EXTRAORDINARY.';
const PILL_CHARS = PILL_WORD.split('');

const TRACKS = [
  { id: 'civil', label: 'CIVIL × SEISMIC', freq: 2.1, to: '/disciplines' },
  { id: 'code', label: 'FULL-STACK CODE', freq: 3.4, to: '/works' },
  { id: 'motion', label: '3D × MOTION', freq: 4.8, to: '/contact' },
] as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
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
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export function KineticClosingStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<SVGSVGElement>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLAnchorElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const shock1Ref = useRef<HTMLSpanElement>(null);
  const shock2Ref = useRef<HTMLSpanElement>(null);
  const wave1Ref = useRef<SVGPathElement>(null);
  const wave2Ref = useRef<SVGPathElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);

  // Object-morph portal expanding directly from the lit EXTRAORDINARY. pill into #192521 Flame Footer
  const pillPortalRef = useRef<HTMLDivElement>(null);
  const portalMarkRef = useRef<HTMLDivElement>(null);
  const portalStarRef = useRef<SVGSVGElement>(null);

  const [lit, setLit] = useState(false);
  const [activeTrack, setActiveTrack] = useState<string>('code');
  const freqRef = useRef(3.4);
  const spikeRef = useRef(0);
  const litRef = useRef(false);

  const triggerTrack = (id: string, freq: number) => {
    setActiveTrack(id);
    freqRef.current = freq;
    spikeRef.current = 1.25;
  };

  // On-demand 60 FPS dual-harmonic SVG oscilloscope (0% CPU when off-screen)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let visible = false;
    let phase = 0;

    const tick = () => {
      if (!visible) {
        raf = 0;
        return;
      }
      phase += 0.055;
      spikeRef.current *= 0.93;
      const amp = 14 + spikeRef.current * 24;
      const f = freqRef.current;

      if (wave1Ref.current && wave2Ref.current) {
        let d1 = 'M 0 40';
        let d2 = 'M 0 40';
        for (let x = 0; x <= 960; x += 24) {
          const u = x / 960;
          const env = Math.sin(u * Math.PI);
          const y1 =
            40 +
            Math.sin(u * Math.PI * 2 * f - phase) * amp * env +
            Math.cos(u * Math.PI * 5 + phase * 0.7) * 4 * env;
          const y2 =
            40 +
            Math.cos(u * Math.PI * 2 * (f * 0.72) + phase * 1.1) * (amp * 0.65) * env;
          d1 += ` L ${x} ${y1.toFixed(1)}`;
          d2 += ` L ${x} ${y2.toFixed(1)}`;
        }
        wave1Ref.current.setAttribute('d', d1);
        wave2Ref.current.setAttribute('d', d2);
      }

      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(tick);
        if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: '260px 0px' }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Bidirectional GSAP scroll-scrubbed PMV choreography + Lit-Pill Object-Morph into Flame Footer
  useEffect(() => {
    const el = sectionRef.current;
    const sticky = stickyRef.current;
    if (!el || !sticky) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLit(true);
      return;
    }

    const fireShockwave = () => {
      spikeRef.current = 1.35;
      if (shock1Ref.current && shock2Ref.current) {
        gsap.fromTo(
          shock1Ref.current,
          { scale: 0.7, opacity: 0.85 },
          { scale: 2.3, opacity: 0, duration: 0.75, ease: 'power3.out', overwrite: 'auto' }
        );
        gsap.fromTo(
          shock2Ref.current,
          { scale: 0.55, opacity: 0.65 },
          { scale: 2.9, opacity: 0, duration: 0.9, delay: 0.08, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    };

    const ctx = gsap.context(() => {
      const apply = (rawP: number) => {
        // All viewports: phase 1 (0..0.44) is PMV reveal + click; phase 2 (0.48..1.00) morphs pill & holds LET'S CONNECT generously
        const p = clamp01(rawP / 0.44);

        // Expanding concentric portal rings
        if (ringsRef.current) {
          const sc = 0.62 + clamp01(p / 0.72) * 0.48;
          ringsRef.current.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)}) rotate(${(p * 95).toFixed(1)}deg)`;
          ringsRef.current.style.opacity = (0.16 + clamp01(p / 0.45) * 0.42).toFixed(3);
        }

        // Line 1 & Line 2 counter-sliding kinetic skew snap
        const t1 = easeOutBack(clamp01((p - 0.04) / 0.34));
        const t2 = easeOutBack(clamp01((p - 0.1) / 0.34));
        if (line1Ref.current) {
          line1Ref.current.style.transform = `translate3d(${((1 - t1) * -110).toFixed(1)}px, 0, 0) skewX(${((1 - t1) * -14).toFixed(1)}deg)`;
          line1Ref.current.style.opacity = clamp01((p - 0.02) / 0.2).toFixed(3);
        }
        if (line2Ref.current) {
          line2Ref.current.style.transform = `translate3d(${((1 - t2) * 110).toFixed(1)}px, 0, 0) skewX(${((1 - t2) * 14).toFixed(1)}deg)`;
          line2Ref.current.style.opacity = clamp01((p - 0.08) / 0.2).toFixed(3);
        }

        // Per-letter elastic flip-slam on EXTRAORDINARY.
        for (let i = 0; i < PILL_CHARS.length; i++) {
          const span = charRefs.current[i];
          if (!span) continue;
          const cT = clamp01((p - (0.16 + i * 0.015)) / 0.26);
          const sp = easeOutBack(cT);
          const y = (1 - sp) * 44;
          const rot = (1 - sp) * (i % 2 === 0 ? -20 : 20);
          span.style.opacity = clamp01(cT * 2.8).toFixed(3);
          span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${(0.6 + sp * 0.4).toFixed(3)})`;
        }

        // Studio vector cursor swoops in and clicks the pill right around p = 0.56
        if (cursorRef.current) {
          const curT = clamp01((p - 0.34) / 0.22);
          const cx = (1 - curT) * 110;
          const cy = (1 - curT) * 76;
          const press = p > 0.55 && p < 0.65 ? 0.8 : 1;
          cursorRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${press})`;
          cursorRef.current.style.opacity =
            p > 0.32 && rawP < 0.49
              ? clamp01((p - 0.32) / 0.1).toFixed(3)
              : '0';
        }

        const nextLit = p >= 0.56;
        if (nextLit !== litRef.current) {
          litRef.current = nextLit;
          setLit(nextLit);
          if (nextLit) fireShockwave();
        }

        // Interactive track pills rise gently below
        if (tracksRef.current) {
          const trT = easeOutBack(clamp01((p - 0.36) / 0.3));
          tracksRef.current.style.opacity = clamp01((p - 0.34) / 0.18).toFixed(3);
          tracksRef.current.style.transform = `translate3d(0, ${((1 - trT) * 34).toFixed(1)}px, 0)`;
        }

        // Phase 2 (All viewports, rawP 0.48 -> 1.00): Lit EXTRAORDINARY pill expands seamlessly & holds LET'S CONNECT with unhurried dwell
        if (pillPortalRef.current && pillRef.current) {
          const morphT = easeInOutCubic(clamp01((rawP - 0.48) / 0.18));
          if (morphT <= 0.002) {
            pillPortalRef.current.style.opacity = '0';
            pillPortalRef.current.style.clipPath = 'inset(50% 50% 50% 50% round 999px)';
          } else {
            const sRect = sticky.getBoundingClientRect();
            const pRect = pillRef.current.getBoundingClientRect();
            const top0 = Math.max(0, pRect.top - sRect.top);
            const left0 = Math.max(0, pRect.left - sRect.left);
            const right0 = Math.max(0, sRect.right - pRect.right);
            const bottom0 = Math.max(0, sRect.bottom - pRect.bottom);
            const rad0 = Math.min(pRect.height / 2, 80);

            const t = top0 * (1 - morphT);
            const r = right0 * (1 - morphT);
            const b = bottom0 * (1 - morphT);
            const l = left0 * (1 - morphT);
            const rad = rad0 * (1 - morphT);

            pillPortalRef.current.style.opacity = clamp01(morphT * 5).toFixed(3);
            pillPortalRef.current.style.clipPath = `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${rad.toFixed(1)}px)`;
          }

          if (portalMarkRef.current) {
            // Enters smoothly (0.58 -> 0.70), holds full opacity across 0.70 -> 0.90, exits cleanly (0.90 -> 0.98)
            const enterOp = easeOutCubic(clamp01((rawP - 0.58) / 0.12));
            const exitOp = 1 - easeOutCubic(clamp01((rawP - 0.9) / 0.08));
            const liftY = (1 - enterOp) * 26 - easeOutCubic(clamp01((rawP - 0.9) / 0.08)) * 18;
            portalMarkRef.current.style.opacity = Math.min(enterOp, exitOp).toFixed(3);
            portalMarkRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${(0.9 + enterOp * 0.1).toFixed(3)})`;
          }
          if (portalStarRef.current) {
            portalStarRef.current.style.transform = `rotate(${((rawP - 0.48) * 340).toFixed(1)}deg)`;
          }
        }
      };

      apply(0);

      ScrollTrigger.create({
        trigger: el,
        start: 'top 35%',
        end: 'bottom bottom',
        scrub: 0.85,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="closing-track"
      data-section="closing-bridge"
      aria-label="Closing statement"
    >
      <div ref={stickyRef} className="closing-stage">
        {/* Expanding geometric SVG portal rings */}
        <svg
          ref={ringsRef}
          className="closing-portal-svg"
          viewBox="0 0 800 800"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="400" cy="400" r="360" stroke="currentColor" strokeWidth="1" strokeDasharray="6 10" />
          <circle cx="400" cy="400" r="270" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
          <circle cx="400" cy="400" r="185" stroke="#FF6BB5" strokeWidth="1.4" strokeDasharray="18 14" opacity="0.7" />
          <path d="M400 20V80M400 720V780M20 400H80M720 400H780" stroke="#B8216C" strokeWidth="1.6" />
        </svg>

        {/* Live 60 FPS SVG dual-harmonic waveform */}
        <svg
          className="closing-wave-svg"
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path ref={wave2Ref} d="M 0 40 L 960 40" stroke="rgba(90, 88, 71, 0.28)" strokeWidth="1.5" />
          <path ref={wave1Ref} d="M 0 40 L 960 40" stroke="rgba(184, 33, 108, 0.42)" strokeWidth="2" />
        </svg>

        <div className="container closing-inner">
          <div ref={line1Ref} className="closing-line">
            <span>READY TO</span>
            <StarburstGlyph className="closing-inline-star" />
          </div>

          <div ref={line2Ref} className="closing-line closing-line--olive">
            <span>BUILD SOMETHING</span>
          </div>

          <div className="closing-pill-wrap">
            <span ref={shock1Ref} className="closing-shock closing-shock--1" aria-hidden="true" />
            <span ref={shock2Ref} className="closing-shock closing-shock--2" aria-hidden="true" />

            <Magnet padding={52} magnetStrength={4} maxOffset={10}>
              <Link
                ref={pillRef}
                to="/contact"
                className={`closing-kinetic-pill ${lit ? 'is-lit' : ''}`}
                onMouseEnter={() => { spikeRef.current = 1.4; }}
              >
                <span className="closing-pill-chars" aria-label={PILL_WORD}>
                  {PILL_CHARS.map((ch, i) => (
                    <span
                      key={`${ch}-${i}`}
                      ref={(el) => { charRefs.current[i] = el; }}
                      className="closing-pill-char"
                      aria-hidden="true"
                    >
                      {ch}
                    </span>
                  ))}
                </span>
                <span className="closing-pill-arrow" aria-hidden="true">↗</span>
              </Link>
            </Magnet>

            {/* Animated SVG vector pointer cursor that clicks the pill on scroll */}
            <div ref={cursorRef} className="closing-cursor" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" width="30" height="30">
                <path
                  d="M5 3L26 15L16.5 17.5L13 27L5 3Z"
                  fill="#23332E"
                  stroke="#EBE9E3"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Interactive discipline resonance pills — hover shifts live SVG wave frequency */}
          <div ref={tracksRef} className="closing-tracks">
            {TRACKS.map((t) => (
              <Magnet key={t.id} padding={32} magnetStrength={4} maxOffset={6}>
                <Link
                  to={t.to}
                  className={`closing-track-chip ${activeTrack === t.id ? 'is-active' : ''}`}
                  onMouseEnter={() => triggerTrack(t.id, t.freq)}
                  onFocus={() => triggerTrack(t.id, t.freq)}
                >
                  <span className="closing-track-dot" aria-hidden="true" />
                  <span>{t.label}</span>
                </Link>
              </Magnet>
            ))}
          </div>
        </div>

        {/* Real Object-Morph Portal expanding directly from the lit EXTRAORDINARY. pill into #192521 Flame Footer */}
        <div ref={pillPortalRef} className="closing-pill-portal" aria-hidden="true">
          <div ref={portalMarkRef} className="closing-portal-mark">
            <StarburstGlyph ref={portalStarRef} className="closing-portal-star" />
            <span className="closing-portal-word">LET&apos;S</span>
            <span className="closing-portal-word closing-portal-word--pink">CONNECT</span>
          </div>
        </div>
      </div>
    </section>
  );
}
