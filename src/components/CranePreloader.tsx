import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isIntroDone, markIntroDone } from '../utils/introGate';
import '../styles/preloader.css';

// Exact Bebas Neue vector outlines (256px cap-height=179.2, centered x=0, baseline y=0)
// Pure SVG <path> geometry never hits Chromium's ~4096px <text> glyph culling limit during deep camera zoom!
const GLYPH_PATHS = {
  G: 'M-41.98 -42.5V-136.7Q-41.98 -158.46 -31.23 -170.11Q-20.48 -181.76 0 -181.76Q20.48 -181.76 31.23 -170.11Q41.98 -158.46 41.98 -136.7V-121.34H15.36V-138.5Q15.36 -156.16 0.77 -156.16Q-13.82 -156.16 -13.82 -138.5V-40.45Q-13.82 -23.04 0.77 -23.04Q15.36 -23.04 15.36 -40.45V-75.52H1.28V-101.12H41.98V-42.5Q41.98 -20.74 31.23 -9.09Q20.48 2.56 0 2.56Q-20.48 2.56 -31.23 -9.09Q-41.98 -20.74 -41.98 -42.5Z',
  O: 'M-42.75 -42.5V-136.7Q-42.75 -158.21 -31.74 -169.98Q-20.74 -181.76 0 -181.76Q20.74 -181.76 31.74 -169.98Q42.75 -158.21 42.75 -136.7V-42.5Q42.75 -20.99 31.74 -9.22Q20.74 2.56 0 2.56Q-20.74 2.56 -31.74 -9.22Q-42.75 -20.99 -42.75 -42.5ZM14.59 -40.7V-138.5Q14.59 -156.16 0 -156.16Q-14.59 -156.16 -14.59 -138.5V-40.7Q-14.59 -23.04 0 -23.04Q14.59 -23.04 14.59 -40.7Z',
  D: 'M-42.5 -179.2H0.51Q21.5 -179.2 32 -167.94Q42.5 -156.67 42.5 -134.91V-44.29Q42.5 -22.53 32 -11.26Q21.5 0 0.51 0H-42.5ZM0 -25.6Q6.91 -25.6 10.62 -29.7Q14.34 -33.79 14.34 -43.01V-136.19Q14.34 -145.41 10.62 -149.5Q6.91 -153.6 0 -153.6H-14.34V-25.6Z',
  E: 'M-38.4 -179.2H38.4V-153.6H-10.24V-106.24H28.42V-80.64H-10.24V-25.6H38.4V0H-38.4Z',
  V: 'M-45.82 -179.2H-17.41L1.02 -40.19H1.54L19.97 -179.2H45.82L18.69 0H-18.69Z',
} as const;

type GlyphKey = keyof typeof GLYPH_PATHS;

const STANDING_LETTERS: GlyphKey[] = ['G', 'O', 'D', 'D', 'E'];
const STANDING_XS = [265, 415, 565, 715, 865] as const;
const DROP_X = 1015;
const DATUM_LEFT = 100;
const DATUM_RIGHT = 1180;
const FLOOR_Y = 396;
const JIB_Y = 68;
const CARRIED_V_Y = 210; // V cap top at 210 - 179.2 = 30.8, gripped cleanly inside pink clamp jaws (y=28..33)
const RELEASE_DROP_GAP = 64;
const TRUSS_START_X = -420;
const TRUSS_BAY_W = 60;
const TRUSS_BAYS = 36;
const BASE_VW = 1280;
const BASE_VH = 500;

// Exact geometric dead-center of the 2nd 'D' (x=715) solid left vertical stem:
// Left edge = -42.50, inner counter edge = -14.34 -> midpoint = -28.42, half-width = 14.08!
const D_STEM_WORLD_X = STANDING_XS[3] - 28.42; // 686.58
const D_STEM_WORLD_Y = FLOOR_Y - 89.6; // 306.40

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// Remove the static HTML boot screen painted before React/CSS finished loading.
// Called only AFTER the real preloader DOM is painted with its GSAP start frame.
function dismissBootScreen() {
  if (typeof document === 'undefined') return;
  document.getElementById('boot-screen')?.remove();
  document.getElementById('boot-critical')?.remove();
}

export function CranePreloader() {
  const [visible, setVisible] = useState(() => !isIntroDone());
  const [percent, setPercent] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const impactBloomRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const worldRef = useRef<SVGGElement>(null);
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
  const droppedVRef = useRef<SVGPathElement>(null);
  const dropZoneRef = useRef<SVGGElement>(null);
  const datumGroupRef = useRef<SVGGElement>(null);
  const letterRefs = useRef<(SVGPathElement | null)[]>([]);
  const shockRingRef = useRef<SVGEllipseElement>(null);
  const shockRingOuterRef = useRef<SVGEllipseElement>(null);
  const seismicWaveRef = useRef<SVGPathElement>(null);
  const laserRef = useRef<SVGGElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!visible) {
      dismissBootScreen();
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dismissBootScreen();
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
      const impactBloom = impactBloomRef.current;
      const stage = stageRef.current;
      const world = worldRef.current;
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
      const droppedV = droppedVRef.current;
      const dropZone = dropZoneRef.current;
      const datumGroup = datumGroupRef.current;
      const shockRing = shockRingRef.current;
      const shockRingOuter = shockRingOuterRef.current;
      const seismicWave = seismicWaveRef.current;
      const laser = laserRef.current;
      const bottomBar = bottomBarRef.current;
      const progressBar = progressBarRef.current;
      const standingEls = letterRefs.current.filter((el): el is SVGPathElement => el !== null);

      if (
        !root ||
        !impactBloom ||
        !stage ||
        !world ||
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
        !droppedV ||
        !dropZone ||
        !datumGroup ||
        !shockRing ||
        !shockRingOuter ||
        !seismicWave ||
        !laser ||
        !bottomBar ||
        standingEls.length !== STANDING_LETTERS.length
      ) {
        dismissBootScreen();
        markIntroDone();
        unlockScroll();
        setVisible(false);
        return;
      }

      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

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
      const pendulumOrigin = pinLocal(pendulum, 0, 0);
      const jawLeftOrigin = pinLocal(jawLeft, -7, 14);
      const jawRightOrigin = pinLocal(jawRight, 7, 14);

      // True logarithmic optical camera zoom via SVG viewBox straight into exact dead-center of 'D' vertical stem!
      // At s=135: vw=9.48 (half=4.74 << stem half-width 14.08), vh=3.70 -> pure vector #EBE9E3 fills 100% of every display!
      const cam = { u: 0 };
      const syncCamera = () => {
        const e = easeInOutCubic(Math.min(1, Math.max(0, cam.u)));
        const s = Math.pow(135, e);
        const vw = BASE_VW / s;
        const vh = BASE_VH / s;
        // Center smoothly onto exact dead-center of 'D' stem early so left & right walls close symmetrically
        const pan = Math.min(1, Math.pow(e * 2.2, 1.3));
        const cx = BASE_VW / 2 + (D_STEM_WORLD_X - BASE_VW / 2) * pan;
        const cy = BASE_VH / 2 + (D_STEM_WORLD_Y - BASE_VH / 2) * pan;
        stage.setAttribute(
          'viewBox',
          `${(cx - vw / 2).toFixed(3)} ${(cy - vh / 2).toFixed(3)} ${vw.toFixed(3)} ${vh.toFixed(3)}`
        );
      };
      stage.setAttribute('viewBox', `0 0 ${BASE_VW} ${BASE_VH}`);

      gsap.set(root, { opacity: 1 });
      gsap.set(impactBloom, { opacity: 0 });
      gsap.set(world, { y: 0 });
      gsap.set(jib, { y: -76, opacity: 0 });
      gsap.set(trolley, { x: 1440, y: JIB_Y });
      gsap.set(pendulum, { rotation: 18, transformOrigin: pendulumOrigin });
      gsap.set(jawLeft, { rotation: 0, transformOrigin: jawLeftOrigin });
      gsap.set(jawRight, { rotation: 0, transformOrigin: jawRightOrigin });
      gsap.set(spark, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(carriedV, { opacity: 1 });
      gsap.set(droppedV, {
        x: DROP_X,
        y: FLOOR_Y - RELEASE_DROP_GAP,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0,
        transformOrigin: '50% 100%',
      });
      gsap.set(dropZone, { opacity: 0.72 });
      gsap.set(datumGroup, { opacity: 1 });
      standingEls.forEach((el, i) => {
        gsap.set(el, {
          x: STANDING_XS[i],
          y: FLOOR_Y,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          fill: '#F2C7DC',
          opacity: 0.56,
          transformOrigin: '50% 100%',
        });
      });
      gsap.set(shockRing, { x: DROP_X, y: FLOOR_Y + 2, scaleX: 0.18, scaleY: 0.3, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(shockRingOuter, { x: DROP_X, y: FLOOR_Y + 2, scaleX: 0.15, scaleY: 0.28, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(seismicWave, { opacity: 0, scaleY: 0.1, transformOrigin: '50% 50%' });
      gsap.set(laser, { x: DATUM_LEFT, opacity: 0 });
      gsap.set(bottomBar, { opacity: 1 });
      // Real preloader is now staged in its exact first frame — swap out the static boot screen seamlessly
      dismissBootScreen();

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
          // Hero & Navbar ONLY begin entering here — AFTER vector zoom fills 100% #EBE9E3 + calm blank pause finishes!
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
        .set(droppedV, { opacity: 1, y: FLOOR_Y - RELEASE_DROP_GAP, fill: '#EBE9E3' }, releaseT)
        .to(cableState, { len: carryLenRelease - 38, duration: 0.26, ease: 'back.out(1.7)', onUpdate: syncCable }, releaseT + 0.02)
        .to(droppedV, { y: FLOOR_Y, scaleX: 0.94, scaleY: 1.08, duration: 0.2, ease: 'power3.in' }, releaseT);

      // ACT 3 — Heavy impact & seismic domino ripple across G O D D E
      const impactT = releaseT + 0.2;
      const crookedAngles = [-3.2, 4.1, -3.8, 4.6, -5.4];
      const hopHeights = [18, 26, 35, 44, 54];

      tl.to(dropZone, { opacity: 0, duration: 0.18 }, impactT)
        .to(droppedV, { scaleX: 1.32, scaleY: 0.68, duration: 0.09, ease: 'power3.out' }, impactT)
        .to(droppedV, { scaleX: 1, scaleY: 1, rotation: 4.8, duration: 0.38, ease: 'elastic.out(1.05, 0.45)' }, impactT + 0.09)
        .to(world, { y: 8, duration: 0.055, ease: 'power2.out' }, impactT)
        .to(world, { y: -5, duration: 0.065, ease: 'power2.inOut' }, impactT + 0.055)
        .to(world, { y: 3, duration: 0.06, ease: 'power2.inOut' }, impactT + 0.12)
        .to(world, { y: 0, duration: 0.08, ease: 'power2.out' }, impactT + 0.18)
        .fromTo(shockRing, { scaleX: 0.22, scaleY: 0.35, opacity: 0.95 }, { scaleX: 2.5, scaleY: 1.05, opacity: 0, duration: 0.48, ease: 'power2.out', immediateRender: false }, impactT)
        .fromTo(shockRingOuter, { scaleX: 0.18, scaleY: 0.3, opacity: 0.72 }, { scaleX: 3.8, scaleY: 1.25, opacity: 0, duration: 0.68, ease: 'power2.out', immediateRender: false }, impactT + 0.05)
        .fromTo(impactBloom, { opacity: 0.85 }, { opacity: 0, duration: 0.72, ease: 'power2.out', immediateRender: false }, impactT)
        .to(seismicWave, { opacity: 0.9, scaleY: 1, duration: 0.14, ease: 'power2.out' }, impactT)
        .to(seismicWave, { opacity: 0, scaleY: 0.15, duration: 0.65, ease: 'power2.in' }, impactT + 0.22);

      for (let step = 0; step < standingEls.length; step++) {
        const idx = standingEls.length - 1 - step;
        const el = standingEls[idx];
        const t = impactT + 0.07 + step * 0.075;
        const h = hopHeights[idx];
        const tilt = crookedAngles[idx];

        tl.to(el, { y: FLOOR_Y - h, rotation: tilt * 1.45, scaleX: 0.94, scaleY: 1.08, duration: 0.14, ease: 'power2.out' }, t)
          .to(el, { y: FLOOR_Y, scaleX: 1.12, scaleY: 0.86, duration: 0.13, ease: 'power2.in' }, t + 0.14)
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

      const allLetters: { el: SVGPathElement; x: number }[] = [
        ...standingEls.map((el, i) => ({ el, x: STANDING_XS[i] })),
        { el: droppedV, x: DROP_X },
      ];
      allLetters.forEach(({ el, x }) => {
        const frac = (x - DATUM_LEFT) / (DATUM_RIGHT - DATUM_LEFT);
        const hitT = scanT + 0.04 + frac * scanDur;
        tl!.to(el, { rotation: 0, y: FLOOR_Y, scaleX: 1, scaleY: 1, fill: '#EBE9E3', opacity: 1, duration: 0.34, ease: 'back.out(2.3)' }, hitT);
      });

      // ACT 5 — PURE RAZOR-SHARP VECTOR ZOOM DIRECTLY INSIDE 'D' (#EBE9E3) -> CALM BLANK PAUSE -> HERO!
      const zoomT = 4.95;
      tl.to([datumGroup, bottomBar], { opacity: 0, duration: 0.28, ease: 'power2.out' }, zoomT - 0.05)
        .to(cam, { u: 1, duration: 1.55, ease: 'none', onUpdate: syncCamera }, zoomT + 0.06)
        // Serene 0.85s pure blank #EBE9E3 screen (100% real zoomed vector letter 'D'!) before Hero & Navbar rise
        .to({}, { duration: 0.85 }, zoomT + 1.61);
    };

    const rafId = requestAnimationFrame(start);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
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
      <div className="pre-ambient" aria-hidden="true">
        <div className="pre-orb pre-orb--top" />
        <div className="pre-orb pre-orb--warm" />
        <div className="pre-orb pre-orb--depth" />
      </div>
      <div className="pre-studio-floor" aria-hidden="true" />
      <div ref={impactBloomRef} className="pre-impact-bloom" aria-hidden="true" />
      <div className="pre-grain" aria-hidden="true" />

      <svg
        ref={stageRef}
        className="pre-stage-svg"
        viewBox={`0 0 ${BASE_VW} ${BASE_VH}`}
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="craneLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF8FC" stopOpacity="0" />
            <stop offset="64%" stopColor="#FFE3F2" stopOpacity="0.18" />
            <stop offset="95%" stopColor="#FFF8FC" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="floorCastShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4A0629" stopOpacity="0.46" />
            <stop offset="62%" stopColor="#4A0629" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#4A0629" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g ref={worldRef}>
          {/* FULL EDGE-TO-EDGE LATTICE CRANE TRUSS (-420 -> +1740) */}
          <g ref={jibRef}>
            <line x1={TRUSS_START_X} y1="26" x2={TRUSS_START_X + TRUSS_BAYS * TRUSS_BAY_W} y2="26" stroke="rgba(235, 233, 227, 0.56)" strokeWidth="2.2" />
            <line x1={TRUSS_START_X} y1={JIB_Y} x2={TRUSS_START_X + TRUSS_BAYS * TRUSS_BAY_W} y2={JIB_Y} stroke="rgba(235, 233, 227, 0.88)" strokeWidth="2.6" />
            {Array.from({ length: TRUSS_BAYS }).map((_, i) => {
              const x0 = TRUSS_START_X + i * TRUSS_BAY_W;
              const x1 = x0 + TRUSS_BAY_W;
              return (
                <g key={i} stroke="rgba(235, 233, 227, 0.28)" strokeWidth="1.3">
                  <line x1={x0} y1={JIB_Y} x2={x0} y2="26" />
                  <line x1={x0} y1={JIB_Y} x2={x1} y2="26" />
                  <line x1={x1} y1={JIB_Y} x2={x0} y2="26" />
                </g>
              );
            })}

            <g ref={trolleyRef}>
              <rect x="-28" y="-9" width="56" height="16" rx="3.5" fill="#1B2824" stroke="#EBE9E3" strokeWidth="2" />
              <circle cx="-18" cy="-1" r="4" fill="#EBE9E3" />
              <circle cx="18" cy="-1" r="4" fill="#EBE9E3" />
              <circle cx="0" cy="-1" r="3" fill="#FF6BB5" />

              <g ref={pendulumRef}>
                <line ref={cableLineRef} x1="-3" y1="7" x2="-3" y2="20" stroke="#EBE9E3" strokeWidth="1.8" />
                <line ref={cableShadowRef} x1="3" y1="7" x2="3" y2="20" stroke="rgba(235,233,227,0.52)" strokeWidth="1.3" />

                <g ref={hookBlockRef}>
                  <rect x="-14" y="0" width="28" height="16" rx="3.5" fill="#EBE9E3" stroke="#1B2824" strokeWidth="1.8" />
                  <rect x="-9" y="4.5" width="18" height="7" rx="1.8" fill="#1B2824" />
                  <circle cx="0" cy="8" r="2.8" fill="#FF6BB5" />

                  <path ref={jawLeftRef} d="M-7 14 L-19 28 L-11 33" stroke="#1B2824" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                  <path ref={jawRightRef} d="M7 14 L19 28 L11 33" stroke="#1B2824" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />

                  <g ref={sparkRef} transform="translate(0, 28)">
                    <line x1="-22" y1="0" x2="-11" y2="0" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="11" y1="0" x2="22" y2="0" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="-15" y1="-15" x2="-7" y2="-7" stroke="#FFE3F2" strokeWidth="2" strokeLinecap="round" />
                    <line x1="15" y1="-15" x2="7" y2="-7" stroke="#FFE3F2" strokeWidth="2" strokeLinecap="round" />
                  </g>

                  <g ref={carriedVRef} transform={`translate(0, ${CARRIED_V_Y})`}>
                    <path d={GLYPH_PATHS.V} fill="#EBE9E3" />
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
              stroke="rgba(255, 245, 250, 0.48)"
              strokeWidth="1.4"
              strokeDasharray="7 7"
              fill="rgba(255, 245, 250, 0.06)"
            />
          </g>

          {/* Floor Studio Shadow, Datum Line, Ticks, Seismic Wave & Shockwaves */}
          <g ref={datumGroupRef}>
            <ellipse cx="640" cy={FLOOR_Y + 8} rx="520" ry="20" fill="url(#floorCastShadow)" />
            <line x1={DATUM_LEFT} y1={FLOOR_Y + 2} x2={DATUM_RIGHT} y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.34)" strokeWidth="1.4" />
            <line x1={DATUM_LEFT} y1={FLOOR_Y - 8} x2={DATUM_LEFT} y2={FLOOR_Y + 12} stroke="#FFF8FC" strokeWidth="1.8" />
            <line x1={DATUM_RIGHT} y1={FLOOR_Y - 8} x2={DATUM_RIGHT} y2={FLOOR_Y + 12} stroke="#FFF8FC" strokeWidth="1.8" />

            <path
              ref={seismicWaveRef}
              d={`M${DATUM_LEFT} ${FLOOR_Y + 2} Q167 ${FLOOR_Y - 9} 235 ${FLOOR_Y + 2} T370 ${FLOOR_Y + 2} T505 ${FLOOR_Y + 2} T640 ${FLOOR_Y + 2} T775 ${FLOOR_Y + 2} T910 ${FLOOR_Y + 2} T1045 ${FLOOR_Y + 2} T${DATUM_RIGHT} ${FLOOR_Y + 2}`}
              stroke="#FFF8FC"
              strokeWidth="2.4"
              fill="none"
            />

            <ellipse ref={shockRingRef} cx="0" cy="0" rx="56" ry="11" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
            <ellipse ref={shockRingOuterRef} cx="0" cy="0" rx="72" ry="14" stroke="rgba(255, 224, 240, 0.65)" strokeWidth="1.4" fill="none" />
          </g>

          {/* Pure Vector Bebas Neue Outlines for G O D D E V (zero font-culling at 135x zoom!) */}
          {STANDING_LETTERS.map((ch, i) => (
            <path
              key={`${ch}-${i}`}
              ref={(el) => { letterRefs.current[i] = el; }}
              d={GLYPH_PATHS[ch]}
              fill="#F2C7DC"
            />
          ))}
          <path ref={droppedVRef} d={GLYPH_PATHS.V} fill="#EBE9E3" />

          {/* Full Tick-to-Tick Luminous Ivory-White Optical Calibration Beam */}
          <g ref={laserRef}>
            <rect x="-64" y="182" width="64" height="244" fill="url(#craneLaserGrad)" />
            <line x1="0" y1="178" x2="0" y2="430" stroke="#FFFFFF" strokeWidth="2.6" />
            <line x1="0" y1="178" x2="0" y2="430" stroke="#FFD6EB" strokeWidth="7" opacity="0.38" />
            <circle cx="0" cy="180" r="4" fill="#FFFFFF" />
            <circle cx="0" cy="428" r="4" fill="#FFFFFF" />
          </g>
        </g>
      </svg>

      {/* Minimal Centered Bottom Hairline Progress */}
      <div ref={bottomBarRef} className="pre-bottombar">
        <div className="pre-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="pre-progress-fill" />
        </div>
        <span className="pre-percent">{String(percent).padStart(3, '0')}%</span>
      </div>
    </div>
  );
}
