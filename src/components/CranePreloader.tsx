import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { GoddevMarkSvg } from './SvgMarks';
import { isIntroDone, markIntroDone } from '../utils/introGate';
import '../styles/crane-preloader.css';

const STANDING_LETTERS = ['G', 'O', 'D', 'D', 'E'] as const;
const STANDING_XS = [200, 312, 424, 536, 648] as const;
const DROP_X = 760;
const FLOOR_Y = 342;
const JIB_Y = 58;
const CARRIED_V_Y = 164; // exact baseline inside hookBlock (cap-height 137px -> top sits right in clamp jaws at y=27)
const RELEASE_DROP_GAP = 58;

type StatusMode = 'hoist' | 'alert' | 'pass';

export function CranePreloader() {
  const [visible, setVisible] = useState(() => !isIntroDone());
  const [percent, setPercent] = useState(0);
  const [statusText, setStatusText] = useState('HOISTING MODULE 06 · V');
  const [statusMode, setStatusMode] = useState<StatusMode>('hoist');

  const rootRef = useRef<HTMLDivElement>(null);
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
  const droppedVRef = useRef<SVGTextElement>(null);
  const dropZoneRef = useRef<SVGGElement>(null);
  const letterRefs = useRef<(SVGTextElement | null)[]>([]);
  const shockRingRef = useRef<SVGEllipseElement>(null);
  const shockRingOuterRef = useRef<SVGEllipseElement>(null);
  const seismicWaveRef = useRef<SVGPathElement>(null);
  const laserRef = useRef<SVGGElement>(null);
  const subCaptionRef = useRef<HTMLParagraphElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const bottomBeamRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);

  const finishIntro = useCallback((immediate = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tlRef.current?.kill();

    const root = rootRef.current;
    markIntroDone();

    if (immediate || !root) {
      document.body.style.overflow = '';
      setVisible(false);
      return;
    }

    gsap.to(root, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.72,
      ease: 'expo.inOut',
      onComplete: () => {
        document.body.style.overflow = '';
        setVisible(false);
      },
    });
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishIntro(true);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishIntro(false);
    };
    window.addEventListener('keydown', onKeyDown);

    let cancelled = false;

    const startChoreography = () => {
      if (cancelled || finishedRef.current) return;
      const root = rootRef.current;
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
      const droppedV = droppedVRef.current;
      const dropZone = dropZoneRef.current;
      const shockRing = shockRingRef.current;
      const shockRingOuter = shockRingOuterRef.current;
      const seismicWave = seismicWaveRef.current;
      const laser = laserRef.current;
      const subCaption = subCaptionRef.current;
      const progressBar = progressBarRef.current;
      const bottomBeam = bottomBeamRef.current;
      const standingEls = letterRefs.current.filter((el): el is SVGTextElement => el !== null);

      if (
        !root ||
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
        !droppedV ||
        !dropZone ||
        !shockRing ||
        !shockRingOuter ||
        !seismicWave ||
        !laser ||
        standingEls.length !== STANDING_LETTERS.length
      ) {
        finishIntro(true);
        return;
      }

      // Exact local-coordinate SVG pivot helper so every squash, tilt, and hinge stays bolted to its geometric pin
      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

      // Exact baseline match at releaseT: JIB_Y + carryLenRelease + CARRIED_V_Y === FLOOR_Y - RELEASE_DROP_GAP (0.00px seam!)
      const carryLenStart = 24;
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

      // Pin exact origins before any transforms
      const vOrigin = pinLocal(droppedV, DROP_X, FLOOR_Y);
      const standingOrigins = standingEls.map((el, i) => pinLocal(el, STANDING_XS[i], FLOOR_Y));
      const pendulumOrigin = pinLocal(pendulum, 0, 0);
      const jawLeftOrigin = pinLocal(jawLeft, -6, 12);
      const jawRightOrigin = pinLocal(jawRight, 6, 12);

      // Initial states
      gsap.set(root, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(jib, { y: -64, opacity: 0 });
      gsap.set(trolley, { x: 1030, y: JIB_Y });
      gsap.set(pendulum, { rotation: 18, transformOrigin: pendulumOrigin });
      gsap.set(jawLeft, { rotation: 0, transformOrigin: jawLeftOrigin });
      gsap.set(jawRight, { rotation: 0, transformOrigin: jawRightOrigin });
      gsap.set(spark, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(carriedV, { opacity: 1 });
      gsap.set(droppedV, {
        y: -RELEASE_DROP_GAP,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0,
        transformOrigin: vOrigin,
      });
      gsap.set(dropZone, { opacity: 0.72 });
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
      gsap.set(laser, { x: 118, opacity: 0 });
      if (subCaption) gsap.set(subCaption, { opacity: 0, y: 12 });
      if (bottomBeam) gsap.set(bottomBeam, { scaleX: 0 });

      const tl = gsap.timeline({
        onUpdate: () => {
          const p = Math.min(100, Math.round(counter.val));
          setPercent(p);
          if (progressBar) {
            progressBar.style.transform = `scaleX(${(p / 100).toFixed(4)})`;
          }
        },
        onComplete: () => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          document.body.style.overflow = '';
          setVisible(false);
        },
      });
      tlRef.current = tl;

      // Progress telemetry climbs smoothly to 100% right as laser finishes calibration
      tl.to(counter, { val: 100, duration: 4.55, ease: 'power1.inOut' }, 0);

      // =========================================================================
      // ACT 1 (0.00s -> 1.48s) — Crane Truss Lowers & Trolley Rolls In Swinging 'V'
      // =========================================================================
      tl.to(jib, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.04)
        // Trolley glides in from right, overshoots slightly with braking inertia, settles on DROP_X
        .to(trolley, { x: DROP_X - 18, duration: 0.88, ease: 'power2.out' }, 0.18)
        .to(trolley, { x: DROP_X, duration: 0.32, ease: 'power2.inOut' }, 1.06)
        // Authentic damped pendulum swing on the dangling 'V' payload
        .to(pendulum, { rotation: -13, duration: 0.44, ease: 'sine.inOut' }, 0.62)
        .to(pendulum, { rotation: 7.5, duration: 0.36, ease: 'sine.inOut' }, 1.06)
        .to(pendulum, { rotation: -3, duration: 0.28, ease: 'sine.inOut' }, 1.42)
        .to(pendulum, { rotation: 0, duration: 0.24, ease: 'sine.out' }, 1.7)
        // Winch lowers cable smoothly toward the drop zone
        .to(
          cableState,
          { len: carryLenRelease, duration: 0.92, ease: 'power2.inOut', onUpdate: syncCable },
          0.92
        );

      // =========================================================================
      // ACT 2 (1.92s -> 2.48s) — Comedic Heavy Load Twitch & Clamp Release!
      // =========================================================================
      const releaseT = 2.12;
      // Subtle anticipation twitch as if V is surprisingly heavy
      tl.to(
        cableState,
        { len: carryLenRelease + 6, duration: 0.1, ease: 'power2.in', onUpdate: syncCable },
        releaseT - 0.18
      )
        .to(
          cableState,
          { len: carryLenRelease, duration: 0.08, ease: 'power2.out', onUpdate: syncCable },
          releaseT - 0.08
        )
        // SNAP OPEN clamp jaws + pink release spark + swap carried V -> physics dropped V
        .to(jawLeft, { rotation: 34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .to(jawRight, { rotation: -34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .fromTo(
          spark,
          { scale: 0.3, opacity: 1 },
          { scale: 1.55, opacity: 0, duration: 0.28, ease: 'power2.out', immediateRender: false },
          releaseT
        )
        .set(carriedV, { opacity: 0 }, releaseT)
        .set(droppedV, { opacity: 1, y: -RELEASE_DROP_GAP, fill: '#EBE9E3' }, releaseT)
        // Hook recoils UP lightly (Newton's 3rd law Pixar secondary action!)
        .to(
          cableState,
          { len: carryLenRelease - 34, duration: 0.26, ease: 'back.out(1.7)', onUpdate: syncCable },
          releaseT + 0.02
        )
        // 'V' drops with gravity acceleration straight onto FLOOR_Y!
        .to(droppedV, { y: 0, scaleX: 0.94, scaleY: 1.08, duration: 0.2, ease: 'power3.in' }, releaseT);

      // =========================================================================
      // ACT 3 (2.32s -> 3.38s) — HEAVY IMPACT + SEISMIC DOMINO RIPPLE!
      // =========================================================================
      const impactT = releaseT + 0.2;
      const crookedAngles = [-3.2, 4.1, -3.8, 4.6, -5.4]; // G, O, D, D, E knocked hilariously askew!
      const hopHeights = [14, 21, 28, 35, 42]; // seismic energy decays right-to-left from impact!

      tl.call(
        () => {
          setStatusMode('alert');
          setStatusText('SEISMIC DRIFT DETECTED · 14.2MM');
        },
        undefined,
        impactT
      )
        // Fade out drop-zone dashed guide on landing
        .to(dropZone, { opacity: 0, duration: 0.18 }, impactT)
        // 'V' squashes hard on impact, then settles slightly tilted (+4.8 deg)
        .to(droppedV, { scaleX: 1.32, scaleY: 0.68, duration: 0.09, ease: 'power3.out' }, impactT)
        .to(
          droppedV,
          { scaleX: 1, scaleY: 1, rotation: 4.8, duration: 0.38, ease: 'elastic.out(1.05, 0.45)' },
          impactT + 0.09
        )
        // Studio camera micro-shake on impact
        .to(stage, { y: 7, duration: 0.055, ease: 'power2.out' }, impactT)
        .to(stage, { y: -4, duration: 0.065, ease: 'power2.inOut' }, impactT + 0.055)
        .to(stage, { y: 2.5, duration: 0.06, ease: 'power2.inOut' }, impactT + 0.12)
        .to(stage, { y: 0, duration: 0.08, ease: 'power2.out' }, impactT + 0.18)
        // Concentric pink floor shockwave rings
        .fromTo(
          shockRing,
          { scaleX: 0.22, scaleY: 0.35, opacity: 0.95 },
          { scaleX: 2.4, scaleY: 1.05, opacity: 0, duration: 0.48, ease: 'power2.out', immediateRender: false },
          impactT
        )
        .fromTo(
          shockRingOuter,
          { scaleX: 0.18, scaleY: 0.3, opacity: 0.72 },
          { scaleX: 3.6, scaleY: 1.2, opacity: 0, duration: 0.68, ease: 'power2.out', immediateRender: false },
          impactT + 0.05
        )
        // Floor seismic wave flicker
        .to(seismicWave, { opacity: 0.85, scaleY: 1, duration: 0.14, ease: 'power2.out' }, impactT)
        .to(seismicWave, { opacity: 0, scaleY: 0.15, duration: 0.65, ease: 'power2.in' }, impactT + 0.22);

      // Domino seismic ripple traveling right-to-left: E (idx 4) -> D (3) -> D (2) -> O (1) -> G (0)
      for (let step = 0; step < standingEls.length; step++) {
        const idx = standingEls.length - 1 - step;
        const el = standingEls[idx];
        const t = impactT + 0.07 + step * 0.075;
        const h = hopHeights[idx];
        const tilt = crookedAngles[idx];

        tl.to(
          el,
          { y: -h, rotation: tilt * 1.45, scaleX: 0.94, scaleY: 1.08, duration: 0.14, ease: 'power2.out' },
          t
        )
          .to(el, { y: 0, scaleX: 1.12, scaleY: 0.86, duration: 0.13, ease: 'power2.in' }, t + 0.14)
          .to(
            el,
            { scaleX: 1, scaleY: 1, rotation: tilt, duration: 0.26, ease: 'elastic.out(1, 0.5)' },
            t + 0.27
          );
      }

      // =========================================================================
      // ACT 4 (3.32s -> 4.65s) — ELECTRIC-PINK LASER CALIBRATION SWEEP + LOCK!
      // =========================================================================
      const scanT = 3.38;
      const scanDur = 1.08;
      const scanStartX = 118;
      const scanEndX = 842;

      // Retract crane hook neatly out of the way while laser calibrates
      tl.to(
        cableState,
        { len: 18, duration: 0.65, ease: 'power2.inOut', onUpdate: syncCable },
        scanT - 0.1
      )
        .to(jib, { y: -64, opacity: 0, duration: 0.55, ease: 'power2.in' }, scanT + 0.32)
        // Laser scanner ignites and sweeps left -> right across all 6 letters
        .to(laser, { opacity: 1, duration: 0.14, ease: 'power2.out' }, scanT)
        .fromTo(
          laser,
          { x: scanStartX },
          { x: scanEndX, duration: scanDur, ease: 'power1.inOut', immediateRender: false },
          scanT + 0.04
        )
        .to(laser, { opacity: 0, duration: 0.2, ease: 'power2.in' }, scanT + scanDur + 0.02);

      // As the laser crosses each letter's X coordinate, snap it dead-upright & illuminate bright ivory!
      const allLetters: { el: SVGTextElement; x: number }[] = [
        ...standingEls.map((el, i) => ({ el, x: STANDING_XS[i] })),
        { el: droppedV, x: DROP_X },
      ];
      allLetters.forEach(({ el, x }) => {
        const frac = (x - scanStartX) / (scanEndX - scanStartX);
        const hitT = scanT + 0.04 + frac * scanDur;
        tl.to(
          el,
          {
            rotation: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            fill: '#EBE9E3',
            opacity: 1,
            duration: 0.34,
            ease: 'back.out(2.3)',
          },
          hitT
        );
      });

      // Confirm engineering verification pass + reveal caption
      const lockT = scanT + scanDur + 0.04;
      tl.call(
        () => {
          setStatusMode('pass');
          setStatusText('DRIFT 0.00MM · SNI 1726 PASS · 60 FPS');
        },
        undefined,
        lockT
      );
      if (subCaption) {
        tl.to(subCaption, { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }, lockT);
      }
      if (bottomBeam) {
        tl.to(bottomBeam, { scaleX: 1, duration: 0.45, ease: 'power3.out' }, lockT);
      }

      // =========================================================================
      // ACT 5 (5.10s -> 5.95s) — Hold locked GODDEV, then Hoist Studio Shutter UP!
      // =========================================================================
      const exitT = 5.18;
      tl.call(() => markIntroDone(), undefined, exitT)
        .to(
          root,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: 0.86,
            ease: 'expo.inOut',
          },
          exitT
        );
    };

    // Wait for Bebas Neue font so bounding boxes are exact (capped at 600ms)
    let started = false;
    const kick = () => {
      if (started || cancelled) return;
      started = true;
      requestAnimationFrame(() => startChoreography());
    };
    const fallbackTimer = window.setTimeout(kick, 600);
    document.fonts.ready.then(kick);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('keydown', onKeyDown);
      tlRef.current?.kill();
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      className="crane-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading Godlift Farrelio portfolio"
    >
      <div className="crane-grid-bg" aria-hidden="true" />

      {/* Top Studio Header */}
      <div className="crane-topbar">
        <span className="crane-brand">
          <GoddevMarkSvg className="crane-brand-icon" />
          <span>GODDEV STUDIO · EL +0.00M</span>
        </span>
        <button
          type="button"
          className="crane-skip-btn"
          onClick={() => finishIntro(false)}
          aria-label="Skip loading intro"
        >
          SKIP INTRO ↗
        </button>
      </div>

      {/* Unified Coordinate-Locked Structural Crane Stage */}
      <div className="crane-stage-wrap">
        <svg
          ref={stageRef}
          className="crane-stage-svg"
          viewBox="0 0 960 440"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="craneLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6BB5" stopOpacity="0" />
              <stop offset="68%" stopColor="#FF6BB5" stopOpacity="0.16" />
              <stop offset="96%" stopColor="#FF6BB5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFF4FA" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Overhead Lattice Crane Truss Beam + Rolling Trolley */}
          <g ref={jibRef}>
            {/* Upper & Lower Steel Chords */}
            <line x1="48" y1="24" x2="912" y2="24" stroke="rgba(235, 233, 227, 0.45)" strokeWidth="2" />
            <line x1="48" y1={JIB_Y} x2="912" y2={JIB_Y} stroke="rgba(235, 233, 227, 0.72)" strokeWidth="2.4" />
            {/* Lattice Truss Web Diagonals */}
            {Array.from({ length: 16 }).map((_, i) => {
              const x0 = 48 + i * 54;
              const x1 = x0 + 54;
              return (
                <g key={i} stroke="rgba(235, 233, 227, 0.24)" strokeWidth="1.2">
                  <line x1={x0} y1={JIB_Y} x2={x0} y2="24" />
                  <line x1={x0} y1={JIB_Y} x2={x1} y2="24" />
                  <line x1={x1} y1={JIB_Y} x2={x0} y2="24" />
                </g>
              );
            })}
            <line x1="912" y1={JIB_Y} x2="912" y2="24" stroke="rgba(235, 233, 227, 0.35)" strokeWidth="1.4" />
            {/* Safety Beacon Nodes at Jib Ends */}
            <circle cx="48" cy="24" r="3.2" fill="#FF6BB5" />
            <circle cx="912" cy="24" r="3.2" fill="#FF6BB5" />

            {/* Rolling Trolley Carriage */}
            <g ref={trolleyRef}>
              {/* Trolley Body + Rollers */}
              <rect x="-24" y="-8" width="48" height="14" rx="3" fill="#23332E" stroke="#EBE9E3" strokeWidth="1.8" />
              <circle cx="-15" cy="-1" r="3.5" fill="#EBE9E3" />
              <circle cx="15" cy="-1" r="3.5" fill="#EBE9E3" />
              <circle cx="0" cy="-1" r="2.6" fill="#FF6BB5" />

              {/* Pendulum Swinging Assembly (pivots cleanly at trolley bottom 0, 0) */}
              <g ref={pendulumRef}>
                {/* Twin High-Tension Steel Hoist Wires */}
                <line ref={cableLineRef} x1="-2.5" y1="6" x2="-2.5" y2="24" stroke="#EBE9E3" strokeWidth="1.6" />
                <line ref={cableShadowRef} x1="2.5" y1="6" x2="2.5" y2="24" stroke="rgba(235,233,227,0.45)" strokeWidth="1.2" />

                {/* Hook Block + Precision Clamp Jaws + Carried 'V' */}
                <g ref={hookBlockRef}>
                  {/* Pulley Sheave Block */}
                  <rect x="-12" y="0" width="24" height="14" rx="3" fill="#EBE9E3" stroke="#18231F" strokeWidth="1.4" />
                  <rect x="-8" y="4" width="16" height="6" rx="1.5" fill="#23332E" />
                  <circle cx="0" cy="7" r="2.4" fill="#FF6BB5" />

                  {/* Articulated Lifting Clamp Jaws */}
                  <path
                    ref={jawLeftRef}
                    d="M-6 12 L-16 24 L-9 29"
                    stroke="#FF6BB5"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={jawRightRef}
                    d="M6 12 L16 24 L9 29"
                    stroke="#FF6BB5"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Release Spark Burst */}
                  <g ref={sparkRef} transform="translate(0, 24)">
                    <line x1="-18" y1="0" x2="-9" y2="0" stroke="#FF6BB5" strokeWidth="2" strokeLinecap="round" />
                    <line x1="9" y1="0" x2="18" y2="0" stroke="#FF6BB5" strokeWidth="2" strokeLinecap="round" />
                    <line x1="-12" y1="-12" x2="-6" y2="-6" stroke="#FFF4FA" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="12" y1="-12" x2="6" y2="-6" stroke="#FFF4FA" strokeWidth="1.8" strokeLinecap="round" />
                  </g>

                  {/* Carried 'V' hanging from the clamp jaws */}
                  <g ref={carriedVRef}>
                    <text
                      x="0"
                      y={CARRIED_V_Y}
                      textAnchor="middle"
                      className="crane-letter crane-letter--carried"
                    >
                      V
                    </text>
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* Dashed Blueprint Drop Zone for Slot 06 ('V') */}
          <g ref={dropZoneRef}>
            <rect
              x={DROP_X - 42}
              y={FLOOR_Y - 140}
              width="84"
              height="140"
              stroke="rgba(255, 107, 181, 0.42)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              fill="rgba(255, 107, 181, 0.03)"
            />
            <text x={DROP_X} y={FLOOR_Y - 64} textAnchor="middle" className="crane-drop-label">
              SLOT 06
            </text>
          </g>

          {/* Floor Datum Line + Architectural Elevation Ticks */}
          <line x1="72" y1={FLOOR_Y + 2} x2="888" y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.26)" strokeWidth="1.2" />
          <line x1="72" y1={FLOOR_Y - 6} x2="72" y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />
          <line x1="888" y1={FLOOR_Y - 6} x2="888" y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />

          {/* Seismic Ripple Waveform along Floor Datum */}
          <path
            ref={seismicWaveRef}
            d={`M140 ${FLOOR_Y + 2} Q185 ${FLOOR_Y - 8} 230 ${FLOOR_Y + 2} T320 ${FLOOR_Y + 2} T410 ${FLOOR_Y + 2} T500 ${FLOOR_Y + 2} T590 ${FLOOR_Y + 2} T680 ${FLOOR_Y + 2} T770 ${FLOOR_Y + 2}`}
            stroke="#FF6BB5"
            strokeWidth="2"
            fill="none"
          />

          {/* Concentric Impact Shockwave Rings */}
          <ellipse ref={shockRingRef} cx="0" cy="0" rx="44" ry="9" stroke="#FF6BB5" strokeWidth="2" fill="none" />
          <ellipse
            ref={shockRingOuterRef}
            cx="0"
            cy="0"
            rx="56"
            ry="11"
            stroke="rgba(235, 233, 227, 0.55)"
            strokeWidth="1.2"
            fill="none"
          />

          {/* Standing Monumental Letters G O D D E */}
          {STANDING_LETTERS.map((ch, i) => (
            <text
              key={`${ch}-${i}`}
              ref={(el) => {
                letterRefs.current[i] = el;
              }}
              x={STANDING_XS[i]}
              y={FLOOR_Y}
              textAnchor="middle"
              className="crane-letter"
            >
              {ch}
            </text>
          ))}

          {/* Physics-Dropped Letter V */}
          <text
            ref={droppedVRef}
            x={DROP_X}
            y={FLOOR_Y}
            textAnchor="middle"
            className="crane-letter"
          >
            V
          </text>

          {/* Electric-Pink Precision Laser Telemetry Scanner */}
          <g ref={laserRef}>
            <rect x="-52" y="168" width="52" height="196" fill="url(#craneLaserGrad)" />
            <line x1="0" y1="164" x2="0" y2="368" stroke="#FFF4FA" strokeWidth="2" />
            <line x1="0" y1="164" x2="0" y2="368" stroke="#FF6BB5" strokeWidth="5" opacity="0.35" />
            <circle cx="0" cy="166" r="3.5" fill="#FF6BB5" />
            <circle cx="0" cy="366" r="3.5" fill="#FF6BB5" />
          </g>
        </svg>

        {/* Live Seismic / Calibration Telemetry Pill */}
        <div className={`crane-status-pill is-${statusMode}`}>
          <span className="crane-status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>

        <p ref={subCaptionRef} className="crane-caption">
          GODLIFT FARRELIO · CIVIL ENGINEERING × FULL-STACK SOFTWARE
        </p>
      </div>

      {/* Bottom Progress Bar */}
      <div className="crane-bottombar">
        <span className="crane-telemetry">STRUCTURAL CALIBRATION</span>
        <div className="crane-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="crane-progress-fill" />
        </div>
        <span className="crane-percent">{String(percent).padStart(3, '0')}%</span>
      </div>

      {/* Electric-Pink Bottom Hoist Edge Accent */}
      <div ref={bottomBeamRef} className="crane-shutter-edge" aria-hidden="true" />
    </div>
  );
}
