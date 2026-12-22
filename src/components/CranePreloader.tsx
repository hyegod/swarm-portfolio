import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isIntroDone, markIntroDone } from '../utils/introGate';
import '../styles/preloader.css';

const STANDING_LETTERS = ['G', 'O', 'D', 'D', 'E'] as const;
const STANDING_XS = [200, 312, 424, 536, 648] as const;
const DROP_X = 760;
const DATUM_LEFT = 72;
const DATUM_RIGHT = 888;
const FLOOR_Y = 342;
const JIB_Y = 58;
const CARRIED_V_Y = 164;
const RELEASE_DROP_GAP = 58;

export function CranePreloader() {
  const [visible, setVisible] = useState(() => !isIntroDone());
  const [percent, setPercent] = useState(0);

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
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const bottomBeamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markIntroDone();
      setVisible(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const start = () => {
      if (cancelled) return;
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
        markIntroDone();
        document.body.style.overflow = prevOverflow;
        setVisible(false);
        return;
      }

      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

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
      const vOrigin = pinLocal(droppedV, DROP_X, FLOOR_Y);
      const standingOrigins = standingEls.map((el, i) => pinLocal(el, STANDING_XS[i], FLOOR_Y));
      const pendulumOrigin = pinLocal(pendulum, 0, 0);
      const jawLeftOrigin = pinLocal(jawLeft, -6, 12);
      const jawRightOrigin = pinLocal(jawRight, 6, 12);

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
      gsap.set(laser, { x: DATUM_LEFT, opacity: 0 });
      if (bottomBeam) gsap.set(bottomBeam, { scaleX: 0 });

      tl = gsap.timeline({
        onUpdate: () => {
          const p = Math.min(100, Math.round(counter.val));
          setPercent(p);
          if (progressBar) {
            progressBar.style.transform = `scaleX(${(p / 100).toFixed(4)})`;
          }
        },
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          setVisible(false);
        },
      });

      tl.to(counter, { val: 100, duration: 4.55, ease: 'power1.inOut' }, 0);

      // ACT 1 — Overhead truss enters & trolley rolls in swinging 'V'
      tl.to(jib, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.04)
        .to(trolley, { x: DROP_X - 18, duration: 0.88, ease: 'power2.out' }, 0.18)
        .to(trolley, { x: DROP_X, duration: 0.32, ease: 'power2.inOut' }, 1.06)
        .to(pendulum, { rotation: -13, duration: 0.44, ease: 'sine.inOut' }, 0.62)
        .to(pendulum, { rotation: 7.5, duration: 0.36, ease: 'sine.inOut' }, 1.06)
        .to(pendulum, { rotation: -3, duration: 0.28, ease: 'sine.inOut' }, 1.42)
        .to(pendulum, { rotation: 0, duration: 0.24, ease: 'sine.out' }, 1.7)
        .to(cableState, { len: carryLenRelease, duration: 0.92, ease: 'power2.inOut', onUpdate: syncCable }, 0.92);

      // ACT 2 — Heavy load twitch & clamp snap release
      const releaseT = 2.12;
      tl.to(cableState, { len: carryLenRelease + 6, duration: 0.1, ease: 'power2.in', onUpdate: syncCable }, releaseT - 0.18)
        .to(cableState, { len: carryLenRelease, duration: 0.08, ease: 'power2.out', onUpdate: syncCable }, releaseT - 0.08)
        .to(jawLeft, { rotation: 34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .to(jawRight, { rotation: -34, duration: 0.1, ease: 'back.out(2)' }, releaseT)
        .fromTo(spark, { scale: 0.3, opacity: 1 }, { scale: 1.55, opacity: 0, duration: 0.28, ease: 'power2.out', immediateRender: false }, releaseT)
        .set(carriedV, { opacity: 0 }, releaseT)
        .set(droppedV, { opacity: 1, y: -RELEASE_DROP_GAP, fill: '#EBE9E3' }, releaseT)
        .to(cableState, { len: carryLenRelease - 34, duration: 0.26, ease: 'back.out(1.7)', onUpdate: syncCable }, releaseT + 0.02)
        .to(droppedV, { y: 0, scaleX: 0.94, scaleY: 1.08, duration: 0.2, ease: 'power3.in' }, releaseT);

      // ACT 3 — Heavy impact & seismic domino ripple
      const impactT = releaseT + 0.2;
      const crookedAngles = [-3.2, 4.1, -3.8, 4.6, -5.4];
      const hopHeights = [14, 21, 28, 35, 42];

      tl.to(dropZone, { opacity: 0, duration: 0.18 }, impactT)
        .to(droppedV, { scaleX: 1.32, scaleY: 0.68, duration: 0.09, ease: 'power3.out' }, impactT)
        .to(droppedV, { scaleX: 1, scaleY: 1, rotation: 4.8, duration: 0.38, ease: 'elastic.out(1.05, 0.45)' }, impactT + 0.09)
        .to(stage, { y: 7, duration: 0.055, ease: 'power2.out' }, impactT)
        .to(stage, { y: -4, duration: 0.065, ease: 'power2.inOut' }, impactT + 0.055)
        .to(stage, { y: 2.5, duration: 0.06, ease: 'power2.inOut' }, impactT + 0.12)
        .to(stage, { y: 0, duration: 0.08, ease: 'power2.out' }, impactT + 0.18)
        .fromTo(shockRing, { scaleX: 0.22, scaleY: 0.35, opacity: 0.95 }, { scaleX: 2.4, scaleY: 1.05, opacity: 0, duration: 0.48, ease: 'power2.out', immediateRender: false }, impactT)
        .fromTo(shockRingOuter, { scaleX: 0.18, scaleY: 0.3, opacity: 0.72 }, { scaleX: 3.6, scaleY: 1.2, opacity: 0, duration: 0.68, ease: 'power2.out', immediateRender: false }, impactT + 0.05)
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

      // ACT 4 — Linear electric-pink laser sweep flush tick-to-tick (72 -> 888) locking GODDEV bright ivory
      const scanT = 3.38;
      const scanDur = 1.12;
      tl.to(cableState, { len: 18, duration: 0.65, ease: 'power2.inOut', onUpdate: syncCable }, scanT - 0.1)
        .to(jib, { y: -64, opacity: 0, duration: 0.55, ease: 'power2.in' }, scanT + 0.32)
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

      const lockT = scanT + scanDur + 0.04;
      if (bottomBeam) {
        tl.to(bottomBeam, { scaleX: 1, duration: 0.45, ease: 'power3.out' }, lockT);
      }

      // ACT 5 — Hoist shutter smoothly upward into live Hero
      const exitT = 5.12;
      tl.call(() => markIntroDone(), undefined, exitT)
        .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.86, ease: 'expo.inOut' }, exitT);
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
      document.body.style.overflow = prevOverflow;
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
      <div className="pre-grid-bg" aria-hidden="true" />

      <div className="pre-stage-wrap">
        <svg ref={stageRef} className="pre-stage-svg" viewBox="0 0 960 440" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="craneLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6BB5" stopOpacity="0" />
              <stop offset="68%" stopColor="#FF6BB5" stopOpacity="0.16" />
              <stop offset="96%" stopColor="#FF6BB5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFF4FA" stopOpacity="1" />
            </linearGradient>
          </defs>

          <g ref={jibRef}>
            <line x1="48" y1="24" x2="912" y2="24" stroke="rgba(235, 233, 227, 0.45)" strokeWidth="2" />
            <line x1="48" y1={JIB_Y} x2="912" y2={JIB_Y} stroke="rgba(235, 233, 227, 0.72)" strokeWidth="2.4" />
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
            <circle cx="48" cy="24" r="3.2" fill="#FF6BB5" />
            <circle cx="912" cy="24" r="3.2" fill="#FF6BB5" />

            <g ref={trolleyRef}>
              <rect x="-24" y="-8" width="48" height="14" rx="3" fill="#23332E" stroke="#EBE9E3" strokeWidth="1.8" />
              <circle cx="-15" cy="-1" r="3.5" fill="#EBE9E3" />
              <circle cx="15" cy="-1" r="3.5" fill="#EBE9E3" />
              <circle cx="0" cy="-1" r="2.6" fill="#FF6BB5" />

              <g ref={pendulumRef}>
                <line ref={cableLineRef} x1="-2.5" y1="6" x2="-2.5" y2="24" stroke="#EBE9E3" strokeWidth="1.6" />
                <line ref={cableShadowRef} x1="2.5" y1="6" x2="2.5" y2="24" stroke="rgba(235,233,227,0.45)" strokeWidth="1.2" />

                <g ref={hookBlockRef}>
                  <rect x="-12" y="0" width="24" height="14" rx="3" fill="#EBE9E3" stroke="#18231F" strokeWidth="1.4" />
                  <rect x="-8" y="4" width="16" height="6" rx="1.5" fill="#23332E" />
                  <circle cx="0" cy="7" r="2.4" fill="#FF6BB5" />

                  <path ref={jawLeftRef} d="M-6 12 L-16 24 L-9 29" stroke="#FF6BB5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path ref={jawRightRef} d="M6 12 L16 24 L9 29" stroke="#FF6BB5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

                  <g ref={sparkRef} transform="translate(0, 24)">
                    <line x1="-18" y1="0" x2="-9" y2="0" stroke="#FF6BB5" strokeWidth="2" strokeLinecap="round" />
                    <line x1="9" y1="0" x2="18" y2="0" stroke="#FF6BB5" strokeWidth="2" strokeLinecap="round" />
                    <line x1="-12" y1="-12" x2="-6" y2="-6" stroke="#FFF4FA" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="12" y1="-12" x2="6" y2="-6" stroke="#FFF4FA" strokeWidth="1.8" strokeLinecap="round" />
                  </g>

                  <g ref={carriedVRef}>
                    <text x="0" y={CARRIED_V_Y} textAnchor="middle" className="pre-letter">V</text>
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* Subtle Geometric Drop Zone Frame (zero text) */}
          <g ref={dropZoneRef}>
            <rect
              x={DROP_X - 42}
              y={FLOOR_Y - 140}
              width="84"
              height="140"
              stroke="rgba(255, 107, 181, 0.36)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              fill="rgba(255, 107, 181, 0.025)"
            />
          </g>

          <line x1={DATUM_LEFT} y1={FLOOR_Y + 2} x2={DATUM_RIGHT} y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.26)" strokeWidth="1.2" />
          <line x1={DATUM_LEFT} y1={FLOOR_Y - 6} x2={DATUM_LEFT} y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />
          <line x1={DATUM_RIGHT} y1={FLOOR_Y - 6} x2={DATUM_RIGHT} y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />

          <path
            ref={seismicWaveRef}
            d={`M${DATUM_LEFT} ${FLOOR_Y + 2} Q123 ${FLOOR_Y - 7} 174 ${FLOOR_Y + 2} T276 ${FLOOR_Y + 2} T378 ${FLOOR_Y + 2} T480 ${FLOOR_Y + 2} T582 ${FLOOR_Y + 2} T684 ${FLOOR_Y + 2} T786 ${FLOOR_Y + 2} T${DATUM_RIGHT} ${FLOOR_Y + 2}`}
            stroke="#FF6BB5"
            strokeWidth="2"
            fill="none"
          />

          <ellipse ref={shockRingRef} cx="0" cy="0" rx="44" ry="9" stroke="#FF6BB5" strokeWidth="2" fill="none" />
          <ellipse ref={shockRingOuterRef} cx="0" cy="0" rx="56" ry="11" stroke="rgba(235, 233, 227, 0.55)" strokeWidth="1.2" fill="none" />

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

          <g ref={laserRef}>
            <rect x="-52" y="168" width="52" height="196" fill="url(#craneLaserGrad)" />
            <line x1="0" y1="164" x2="0" y2="368" stroke="#FFF4FA" strokeWidth="2" />
            <line x1="0" y1="164" x2="0" y2="368" stroke="#FF6BB5" strokeWidth="5" opacity="0.35" />
            <circle cx="0" cy="166" r="3.5" fill="#FF6BB5" />
            <circle cx="0" cy="366" r="3.5" fill="#FF6BB5" />
          </g>
        </svg>
      </div>

      {/* Minimal Centered Bottom Hairline Progress */}
      <div className="pre-bottombar">
        <div className="pre-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="pre-progress-fill" />
        </div>
        <span className="pre-percent">{String(percent).padStart(3, '0')}%</span>
      </div>

      <div ref={bottomBeamRef} className="pre-shutter-edge" aria-hidden="true" />
    </div>
  );
}
