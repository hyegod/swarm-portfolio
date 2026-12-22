import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isIntroDone, markIntroDone } from '../utils/introGate';
import '../styles/preloader.css';

const STANDING_LETTERS = ['G', 'O', 'D', 'D', 'E'] as const;
const STANDING_XS = [265, 415, 565, 715, 865] as const;
const DROP_X = 1015;
const DATUM_LEFT = 100;
const DATUM_RIGHT = 1180;
const FLOOR_Y = 396;
const JIB_Y = 68;
const CARRIED_V_Y = 210; // exact baseline inside hookBlock (Bebas 256px cap-height ~179px -> top sits at y=31 inside jaws)
const RELEASE_DROP_GAP = 64;
const TRUSS_START_X = -420;
const TRUSS_BAY_W = 60;
const TRUSS_BAYS = 36; // -420 -> +1740: guarantees 100% edge-to-edge full-width crane on every desktop & ultrawide

export function CranePreloader() {
  const [visible, setVisible] = useState(() => !isIntroDone());
  const [percent, setPercent] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const jibRef = useRef<SVGGElement>(null);
  const trolleyRef = useRef<SVGGElement>(null);
  const cableLineRef = useRef<SVGLineElement>(null);
  const cableShadowRef = useRef<SVGLineElement>(null);
  const pendulumRef = useRef<SVGGElement>(null);
  const hookBlockRef = useRef<SVGGElement>(null);
  const jawLeftRef = useRef<SVGPathElement>(null);
  const jawRightRef = useRef<SVGPathElement>(null);
  const sparkRef = useRef<SVGGElement>(null);
  const carriedVRef = useRef<SVGGElement>(null);
  const zoomGroupRef = useRef<SVGGElement>(null);
  const droppedVRef = useRef<SVGTextElement>(null);
  const dropZoneRef = useRef<SVGGElement>(null);
  const datumGroupRef = useRef<SVGGElement>(null);
  const letterRefs = useRef<(SVGTextElement | null)[]>([]);
  const shockRingRef = useRef<SVGEllipseElement>(null);
  const shockRingOuterRef = useRef<SVGEllipseElement>(null);
  const seismicWaveRef = useRef<SVGPathElement>(null);
  const laserRef = useRef<SVGGElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const ivorySealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markIntroDone();
      setVisible(false);
      return;
    }

    const preventWheelTouch = (e: Event) => {
      e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
        e.preventDefault();
      }
    };
    const forceTop = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };

    const unlockScroll = () => {
      document.documentElement.classList.remove('is-preloading');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.documentElement.style.overscrollBehavior = '';
      window.removeEventListener('wheel', preventWheelTouch);
      window.removeEventListener('touchmove', preventWheelTouch);
      window.removeEventListener('keydown', preventScrollKeys);
      window.removeEventListener('scroll', forceTop);
    };

    window.scrollTo(0, 0);
    document.documentElement.classList.add('is-preloading');
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    window.addEventListener('wheel', preventWheelTouch, { passive: false });
    window.addEventListener('touchmove', preventWheelTouch, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });
    window.addEventListener('scroll', forceTop, { passive: true });

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const start = () => {
      if (cancelled) return;
      const root = rootRef.current;
      const grid = gridRef.current;
      const stage = stageRef.current;
      const jib = jibRef.current;
      const trolley = trolleyRef.current;
      const cableLine = cableLineRef.current;
      const cableShadow = cableShadowRef.current;
      const pendulum = pendulumRef.current;
      const hookBlock = hookBlockRef.current;
      const jawLeft = jawLeftRef.current;
      const jawRight = jawRightRef.current;
      const spark = sparkRef.current;
      const carriedV = carriedVRef.current;
      const zoomGroup = zoomGroupRef.current;
      const droppedV = droppedVRef.current;
      const dropZone = dropZoneRef.current;
      const datumGroup = datumGroupRef.current;
      const shockRing = shockRingRef.current;
      const shockRingOuter = shockRingOuterRef.current;
      const seismicWave = seismicWaveRef.current;
      const laser = laserRef.current;
      const bottomBar = bottomBarRef.current;
      const progressBar = progressBarRef.current;
      const ivorySeal = ivorySealRef.current;
      const standingEls = letterRefs.current.filter((el): el is SVGTextElement => el !== null);

      if (
        !root ||
        !grid ||
        !stage ||
        !jib ||
        !trolley ||
        !cableLine ||
        !cableShadow ||
        !pendulum ||
        !hookBlock ||
        !jawLeft ||
        !jawRight ||
        !spark ||
        !carriedV ||
        !zoomGroup ||
        !droppedV ||
        !dropZone ||
        !datumGroup ||
        !shockRing ||
        !shockRingOuter ||
        !seismicWave ||
        !laser ||
        !bottomBar ||
        !ivorySeal ||
        standingEls.length !== STANDING_LETTERS.length
      ) {
        markIntroDone();
        unlockScroll();
        setVisible(false);
        return;
      }

      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

      // Exact baseline seam at releaseT: JIB_Y (68) + carryLenRelease (54) + CARRIED_V_Y (210) === FLOOR_Y (396) - RELEASE_DROP_GAP (64) = 332
      const carryLenStart = 20;
      const carryLenRelease = FLOOR_Y - RELEASE_DROP_GAP - JIB_Y - CARRIED_V_Y;
      const cableState = { len: carryLenStart };
      const syncCable = () => {
        const y2 = cableState.len;
        cableLine.setAttribute('y2', y2.toFixed(1));
        cableShadow.setAttribute('y2', y2.toFixed(1));
        gsap.set(hookBlock, { y: y2 });
      };
      syncCable();

      const counter = { val: 0 };
      const vOrigin = pinLocal(droppedV, DROP_X, FLOOR_Y);
      const standingOrigins = standingEls.map((el, i) => pinLocal(el, STANDING_XS[i], FLOOR_Y));
      const pendulumOrigin = pinLocal(pendulum, 0, 0);
      const jawLeftOrigin = pinLocal(jawLeft, -7, 14);
      const jawRightOrigin = pinLocal(jawRight, 7, 14);

      // Measure the exact dead-center of the center 'D' solid left vertical stem (33.4% wide in Bebas Neue -> center at 16.7%)
      // Using GSAP svgOrigin locks that exact point stationary in viewport coordinates -> ZERO lateral swipe during zoom!
      const centerDBox = standingEls[3].getBBox();
      const zoomStemX = centerDBox.x + centerDBox.width * 0.167;
      const zoomStemY = FLOOR_Y - 90;

      gsap.set(root, { opacity: 1 });
      gsap.set(grid, { opacity: 1 });
      gsap.set(jib, { y: -76, opacity: 0 });
      gsap.set(trolley, { x: 1440, y: JIB_Y });
      gsap.set(pendulum, { rotation: 18, transformOrigin: pendulumOrigin });
      gsap.set(jawLeft, { rotation: 0, transformOrigin: jawLeftOrigin });
      gsap.set(jawRight, { rotation: 0, transformOrigin: jawRightOrigin });
      gsap.set(spark, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(carriedV, { opacity: 1 });
      gsap.set(zoomGroup, { scale: 1, svgOrigin: `${zoomStemX.toFixed(1)} ${zoomStemY.toFixed(1)}` });
      gsap.set(droppedV, {
        y: -RELEASE_DROP_GAP,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0,
        transformOrigin: vOrigin,
      });
      gsap.set(dropZone, { opacity: 0.72 });
      gsap.set(datumGroup, { opacity: 1 });
      standingEls.forEach((el, i) => {
        gsap.set(el, {
          y: 0,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          fill: '#8C9690',
          opacity: 0.65,
          transformOrigin: standingOrigins[i],
        });
      });
      gsap.set(shockRing, { x: DROP_X, y: FLOOR_Y + 2, scaleX: 0.18, scaleY: 0.3, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(shockRingOuter, { x: DROP_X, y: FLOOR_Y + 2, scaleX: 0.15, scaleY: 0.28, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(seismicWave, { opacity: 0, scaleY: 0.1, transformOrigin: '50% 50%' });
      gsap.set(laser, { x: DATUM_LEFT, opacity: 0 });
      gsap.set(bottomBar, { opacity: 1 });
      gsap.set(ivorySeal, { opacity: 0 });

      tl = gsap.timeline({
        onUpdate: () => {
          const p = Math.min(100, Math.round(counter.val));
          setPercent(p);
          if (progressBar) {
            progressBar.style.transform = `scaleX(${(p / 100).toFixed(4)})`;
          }
        },
        onComplete: () => {
          unlockScroll();
          // Hero & Navbar ONLY begin entering here — AFTER the zoom-text & serene blank #EBE9E3 beat are 100% done!
          markIntroDone();
          setVisible(false);
        },
      });

      tl.to(counter, { val: 100, duration: 4.5, ease: 'power1.inOut' }, 0);

      // ACT 1 — Full-width overhead truss lowers & trolley rolls in from off-screen swinging 'V'
      tl.to(jib, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.04)
        .to(trolley, { x: DROP_X - 24, duration: 0.88, ease: 'power2.out' }, 0.18)
        .to(trolley, { x: DROP_X, duration: 0.32, ease: 'power2.inOut' }, 1.06)
        .to(pendulum, { rotation: -13, duration: 0.44, ease: 'sine.inOut' }, 0.62)
        .to(pendulum, { rotation: 7.5, duration: 0.36, ease: 'sine.inOut' }, 1.06)
        .to(pendulum, { rotation: -3, duration: 0.28, ease: 'sine.inOut' }, 1.42)
        .to(pendulum, { rotation: 0, duration: 0.24, ease: 'sine.out' }, 1.7)
        .to(cableState, { len: carryLenRelease, duration: 0.92, ease: 'power2.inOut', onUpdate: syncCable }, 0.92);

      // ACT 2 — Heavy load twitch & clamp snap release
      const releaseT = 2.12;
      tl.to(cableState, { len: carryLenRelease + 7, duration: 0.1, ease: 'power2.in', onUpdate: syncCable }, releaseT - 0.18)
        .to(cableState, { len: carryLenRelease, duration: 0.08, ease: 'power2.out', onUpdate: syncCable }, releaseT - 0.08)
        .to(jawLeft, { rotation: 34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .to(jawRight, { rotation: -34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .fromTo(spark, { scale: 0.3, opacity: 1 }, { scale: 1.65, opacity: 0, duration: 0.28, ease: 'power2.out', immediateRender: false }, releaseT)
        .set(carriedV, { opacity: 0 }, releaseT)
        .set(droppedV, { opacity: 1, y: -RELEASE_DROP_GAP, fill: '#EBE9E3' }, releaseT)
        .to(cableState, { len: carryLenRelease - 38, duration: 0.26, ease: 'back.out(1.7)', onUpdate: syncCable }, releaseT + 0.02)
        .to(droppedV, { y: 0, scaleX: 0.94, scaleY: 1.08, duration: 0.2, ease: 'power3.in' }, releaseT);

      // ACT 3 — Heavy impact & seismic domino ripple across G O D D E
      const impactT = releaseT + 0.2;
      const crookedAngles = [-3.2, 4.1, -3.8, 4.6, -5.4];
      const hopHeights = [18, 26, 35, 44, 54];

      tl.to(dropZone, { opacity: 0, duration: 0.18 }, impactT)
        .to(droppedV, { scaleX: 1.32, scaleY: 0.68, duration: 0.09, ease: 'power3.out' }, impactT)
        .to(droppedV, { scaleX: 1, scaleY: 1, rotation: 4.8, duration: 0.38, ease: 'elastic.out(1.05, 0.45)' }, impactT + 0.09)
        .to(stage, { y: 8, duration: 0.055, ease: 'power2.out' }, impactT)
        .to(stage, { y: -5, duration: 0.065, ease: 'power2.inOut' }, impactT + 0.055)
        .to(stage, { y: 3, duration: 0.06, ease: 'power2.inOut' }, impactT + 0.12)
        .to(stage, { y: 0, duration: 0.08, ease: 'power2.out' }, impactT + 0.18)
        .fromTo(shockRing, { scaleX: 0.22, scaleY: 0.35, opacity: 0.95 }, { scaleX: 2.5, scaleY: 1.05, opacity: 0, duration: 0.48, ease: 'power2.out', immediateRender: false }, impactT)
        .fromTo(shockRingOuter, { scaleX: 0.18, scaleY: 0.3, opacity: 0.72 }, { scaleX: 3.8, scaleY: 1.25, opacity: 0, duration: 0.68, ease: 'power2.out', immediateRender: false }, impactT + 0.05)
        .to(seismicWave, { opacity: 0.85, scaleY: 1, duration: 0.14, ease: 'power2.out' }, impactT)
        .to(seismicWave, { opacity: 0, scaleY: 0.15, duration: 0.65, ease: 'power2.in' }, impactT + 0.22);

      for (let step = 0; step < standingEls.length; step++) {
        const idx = standingEls.length - 1 - step;
        const el = standingEls[idx];
        const t = impactT + 0.07 + step * 0.075;
        const h = hopHeights[idx];
        const tilt = crookedAngles[idx];

        tl.to(el, { y: -h, rotation: tilt * 1.45, scaleX: 0.94, scaleY: 1.08, duration: 0.14, ease: 'power2.out' }, t)
          .to(el, { y: 0, scaleX: 1.12, scaleY: 0.86, duration: 0.13, ease: 'power2.in' }, t + 0.14)
          .to(el, { scaleX: 1, scaleY: 1, rotation: tilt, duration: 0.26, ease: 'elastic.out(1, 0.5)' }, t + 0.27);
      }

      // ACT 4 — Linear tick-to-tick laser sweep (100 -> 1180) locking GODDEV to exact Home Warm Ivory (#EBE9E3)
      const scanT = 3.38;
      const scanDur = 1.12;
      tl.to(cableState, { len: 16, duration: 0.65, ease: 'power2.inOut', onUpdate: syncCable }, scanT - 0.1)
        .to(jib, { y: -80, opacity: 0, duration: 0.55, ease: 'power2.in' }, scanT + 0.32)
        .to(laser, { opacity: 1, duration: 0.12, ease: 'power2.out' }, scanT)
        .fromTo(laser, { x: DATUM_LEFT }, { x: DATUM_RIGHT, duration: scanDur, ease: 'none', immediateRender: false }, scanT + 0.04)
        .to(laser, { opacity: 0, duration: 0.18, ease: 'power2.in' }, scanT + scanDur + 0.06);

      const allLetters: { el: SVGTextElement; x: number }[] = [
        ...standingEls.map((el, i) => ({ el, x: STANDING_XS[i] })),
        { el: droppedV, x: DROP_X },
      ];
      allLetters.forEach(({ el, x }) => {
        const frac = (x - DATUM_LEFT) / (DATUM_RIGHT - DATUM_LEFT);
        const hitT = scanT + 0.04 + frac * scanDur;
        tl!.to(el, { rotation: 0, y: 0, scaleX: 1, scaleY: 1, fill: '#EBE9E3', opacity: 1, duration: 0.34, ease: 'back.out(2.3)' }, hitT);
      });

      // ACT 5 — PURE STRAIGHT-IN OPTICAL ZOOM INTO THE CENTER 'D' (#EBE9E3) -> SERENE BLANK PAUSE -> HERO!
      const zoomT = 4.95;
      tl.to([datumGroup, bottomBar, grid], { opacity: 0, duration: 0.28, ease: 'power2.out' }, zoomT - 0.05)
        // Pure scale around svgOrigin (zoomStemX, zoomStemY) — ZERO x/y swipe; 160x fills 100% of viewport with solid #EBE9E3!
        .to(
          zoomGroup,
          {
            scale: 160,
            svgOrigin: `${zoomStemX.toFixed(1)} ${zoomStemY.toFixed(1)}`,
            duration: 1.24,
            ease: 'power4.in',
          },
          zoomT + 0.06
        )
        // Instant solid #EBE9E3 handoff ONLY AFTER 'D' stem already covers 100% of viewport (zero grey-green alpha blend!)
        .set(ivorySeal, { opacity: 1 }, zoomT + 1.3)
        // Calm, unhurried 0.9s empty Warm-Ivory (#EBE9E3) screen before Navbar & Hero rise in onComplete!
        .to({}, { duration: 0.9 }, zoomT + 1.3);
    };

    let started = false;
    const kick = () => {
      if (started || cancelled) return;
      started = true;
      requestAnimationFrame(start);
    };
    const timer = window.setTimeout(kick, 500);
    document.fonts.ready.then(kick);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      tl?.kill();
      unlockScroll();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      className="pre-host"
      role="status"
      aria-live="polite"
      aria-label="Loading Godlift Farrelio portfolio"
    >
      <div ref={gridRef} className="pre-grid-bg" aria-hidden="true" />

      <div className="pre-stage-wrap">
        <svg ref={stageRef} className="pre-stage-svg" viewBox="0 0 1280 500" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="craneLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6BB5" stopOpacity="0" />
              <stop offset="68%" stopColor="#FF6BB5" stopOpacity="0.16" />
              <stop offset="96%" stopColor="#FF6BB5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFF4FA" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* FULL EDGE-TO-EDGE LATTICE CRANE TRUSS (-420 -> +1740) */}
          <g ref={jibRef}>
            <line x1={TRUSS_START_X} y1="26" x2={TRUSS_START_X + TRUSS_BAYS * TRUSS_BAY_W} y2="26" stroke="rgba(235, 233, 227, 0.45)" strokeWidth="2.2" />
            <line x1={TRUSS_START_X} y1={JIB_Y} x2={TRUSS_START_X + TRUSS_BAYS * TRUSS_BAY_W} y2={JIB_Y} stroke="rgba(235, 233, 227, 0.72)" strokeWidth="2.6" />
            {Array.from({ length: TRUSS_BAYS }).map((_, i) => {
              const x0 = TRUSS_START_X + i * TRUSS_BAY_W;
              const x1 = x0 + TRUSS_BAY_W;
              return (
                <g key={i} stroke="rgba(235, 233, 227, 0.22)" strokeWidth="1.3">
                  <line x1={x0} y1={JIB_Y} x2={x0} y2="26" />
                  <line x1={x0} y1={JIB_Y} x2={x1} y2="26" />
                  <line x1={x1} y1={JIB_Y} x2={x0} y2="26" />
                </g>
              );
            })}

            <g ref={trolleyRef}>
              <rect x="-28" y="-9" width="56" height="16" rx="3.5" fill="#23332E" stroke="#EBE9E3" strokeWidth="2" />
              <circle cx="-18" cy="-1" r="4" fill="#EBE9E3" />
              <circle cx="18" cy="-1" r="4" fill="#EBE9E3" />
              <circle cx="0" cy="-1" r="3" fill="#FF6BB5" />

              <g ref={pendulumRef}>
                <line ref={cableLineRef} x1="-3" y1="7" x2="-3" y2="20" stroke="#EBE9E3" strokeWidth="1.8" />
                <line ref={cableShadowRef} x1="3" y1="7" x2="3" y2="20" stroke="rgba(235,233,227,0.45)" strokeWidth="1.3" />

                <g ref={hookBlockRef}>
                  <rect x="-14" y="0" width="28" height="16" rx="3.5" fill="#EBE9E3" stroke="#18231F" strokeWidth="1.6" />
                  <rect x="-9" y="4.5" width="18" height="7" rx="1.8" fill="#23332E" />
                  <circle cx="0" cy="8" r="2.8" fill="#FF6BB5" />

                  <path ref={jawLeftRef} d="M-7 14 L-19 28 L-11 33" stroke="#FF6BB5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path ref={jawRightRef} d="M7 14 L19 28 L11 33" stroke="#FF6BB5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

                  <g ref={sparkRef} transform="translate(0, 28)">
                    <line x1="-22" y1="0" x2="-11" y2="0" stroke="#FF6BB5" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="11" y1="0" x2="22" y2="0" stroke="#FF6BB5" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="-15" y1="-15" x2="-7" y2="-7" stroke="#FFF4FA" strokeWidth="2" strokeLinecap="round" />
                    <line x1="15" y1="-15" x2="7" y2="-7" stroke="#FFF4FA" strokeWidth="2" strokeLinecap="round" />
                  </g>

                  <g ref={carriedVRef}>
                    <text x="0" y={CARRIED_V_Y} textAnchor="middle" className="pre-letter">V</text>
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* Subtle Geometric Drop Zone Frame */}
          <g ref={dropZoneRef}>
            <rect
              x={DROP_X - 54}
              y={FLOOR_Y - 182}
              width="108"
              height="182"
              stroke="rgba(255, 107, 181, 0.36)"
              strokeWidth="1.4"
              strokeDasharray="7 7"
              fill="rgba(255, 107, 181, 0.025)"
            />
          </g>

          {/* Floor Datum Line, Ticks, Seismic Wave & Shockwaves */}
          <g ref={datumGroupRef}>
            <line x1={DATUM_LEFT} y1={FLOOR_Y + 2} x2={DATUM_RIGHT} y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.26)" strokeWidth="1.4" />
            <line x1={DATUM_LEFT} y1={FLOOR_Y - 8} x2={DATUM_LEFT} y2={FLOOR_Y + 12} stroke="#FF6BB5" strokeWidth="1.6" />
            <line x1={DATUM_RIGHT} y1={FLOOR_Y - 8} x2={DATUM_RIGHT} y2={FLOOR_Y + 12} stroke="#FF6BB5" strokeWidth="1.6" />

            <path
              ref={seismicWaveRef}
              d={`M${DATUM_LEFT} ${FLOOR_Y + 2} Q167 ${FLOOR_Y - 9} 235 ${FLOOR_Y + 2} T370 ${FLOOR_Y + 2} T505 ${FLOOR_Y + 2} T640 ${FLOOR_Y + 2} T775 ${FLOOR_Y + 2} T910 ${FLOOR_Y + 2} T1045 ${FLOOR_Y + 2} T${DATUM_RIGHT} ${FLOOR_Y + 2}`}
              stroke="#FF6BB5"
              strokeWidth="2.4"
              fill="none"
            />

            <ellipse ref={shockRingRef} cx="0" cy="0" rx="56" ry="11" stroke="#FF6BB5" strokeWidth="2.2" fill="none" />
            <ellipse ref={shockRingOuterRef} cx="0" cy="0" rx="72" ry="14" stroke="rgba(235, 233, 227, 0.55)" strokeWidth="1.4" fill="none" />
          </g>

          {/* Monumental GODDEV Zoom Group (#EBE9E3 Warm Ivory — exact Home background color!) */}
          <g ref={zoomGroupRef}>
            {STANDING_LETTERS.map((ch, i) => (
              <text
                key={`${ch}-${i}`}
                ref={(el) => { letterRefs.current[i] = el; }}
                x={STANDING_XS[i]}
                y={FLOOR_Y}
                textAnchor="middle"
                className="pre-letter"
              >
                {ch}
              </text>
            ))}
            <text ref={droppedVRef} x={DROP_X} y={FLOOR_Y} textAnchor="middle" className="pre-letter">V</text>
          </g>

          {/* Full Tick-to-Tick Electric-Pink Laser Calibration Beam */}
          <g ref={laserRef}>
            <rect x="-64" y="182" width="64" height="244" fill="url(#craneLaserGrad)" />
            <line x1="0" y1="178" x2="0" y2="430" stroke="#FFF4FA" strokeWidth="2.4" />
            <line x1="0" y1="178" x2="0" y2="430" stroke="#FF6BB5" strokeWidth="6" opacity="0.35" />
            <circle cx="0" cy="180" r="4" fill="#FF6BB5" />
            <circle cx="0" cy="428" r="4" fill="#FF6BB5" />
          </g>
        </svg>
      </div>

      {/* Minimal Centered Bottom Hairline Progress */}
      <div ref={bottomBarRef} className="pre-bottombar">
        <div className="pre-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="pre-progress-fill" />
        </div>
        <span className="pre-percent">{String(percent).padStart(3, '0')}%</span>
      </div>

      {/* Exact #EBE9E3 Warm-Ivory Seal after Zoom fills viewport */}
      <div ref={ivorySealRef} className="pre-ivory-seal" aria-hidden="true" />
    </div>
  );
}
