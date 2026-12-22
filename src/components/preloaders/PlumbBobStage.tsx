import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { PreloaderStageProps } from './types';

const LETTERS = ['G', 'O', 'D', 'D', 'E', 'V'] as const;
const LETTER_XS = [168, 278, 388, 572, 682, 792] as const; // symmetric around center diamond x = 480!
const CENTER_X = 480;
const PIVOT_Y = 20;
const FLOOR_Y = 342;
const BOB_REST_Y = 272;

type StatusMode = 'hoist' | 'alert' | 'pass';

export function PlumbBobStage({ onProgress, onComplete, onIntroUnlock }: PreloaderStageProps) {
  const [statusText, setStatusText] = useState('DROPPING SURVEY PLUMB-BOB');
  const [statusMode, setStatusMode] = useState<StatusMode>('hoist');

  const wrapRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<SVGGElement>(null);
  const cordRef = useRef<SVGLineElement>(null);
  const bobGroupRef = useRef<SVGGElement>(null);
  const bobCoreRef = useRef<SVGGElement>(null);
  const arcTrackRef = useRef<SVGPathElement>(null);
  const rayRefs = useRef<(SVGLineElement | null)[]>([]);
  const letterRefs = useRef<(SVGTextElement | null)[]>([]);
  const pulseRingRef = useRef<SVGCircleElement>(null);
  const subCaptionRef = useRef<HTMLParagraphElement>(null);
  const diamondIrisRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const start = () => {
      if (cancelled) return;
      const wrap = wrapRef.current;
      const pendulum = pendulumRef.current;
      const cord = cordRef.current;
      const bobGroup = bobGroupRef.current;
      const bobCore = bobCoreRef.current;
      const arcTrack = arcTrackRef.current;
      const pulseRing = pulseRingRef.current;
      const subCaption = subCaptionRef.current;
      const diamondIris = diamondIrisRef.current;
      const letters = letterRefs.current.filter((el): el is SVGTextElement => el !== null);
      const rays = rayRefs.current.filter((el): el is SVGLineElement => el !== null);

      if (
        !wrap ||
        !pendulum ||
        !cord ||
        !bobGroup ||
        !bobCore ||
        !arcTrack ||
        !pulseRing ||
        !diamondIris ||
        letters.length !== LETTERS.length
      ) {
        onIntroUnlock();
        onComplete();
        return;
      }

      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

      const host = wrap.closest<HTMLElement>('.pre-host');
      if (host) gsap.set(host, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });

      const bobLenState = { len: 10 };
      const syncCord = () => {
        const l = bobLenState.len;
        cord.setAttribute('y2', (PIVOT_Y + l).toFixed(1));
        gsap.set(bobGroup, { y: PIVOT_Y + l });
      };
      syncCord();

      const bobCoreOrigin = pinLocal(bobCore, 0, 0);
      const letterOrigins = letters.map((el, i) => pinLocal(el, LETTER_XS[i], FLOOR_Y));

      gsap.set(pendulum, { rotation: 0, svgOrigin: `${CENTER_X} ${PIVOT_Y}` });
      gsap.set(bobGroup, { x: CENTER_X, y: PIVOT_Y + 10 });
      gsap.set(bobCore, { scale: 0.6, rotation: 0, transformOrigin: bobCoreOrigin });
      gsap.set(arcTrack, { opacity: 0 });
      gsap.set(pulseRing, { x: CENTER_X, y: BOB_REST_Y, scale: 0.2, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(diamondIris, { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', opacity: 1 });
      if (subCaption) gsap.set(subCaption, { opacity: 0, y: 12 });

      letters.forEach((el, i) => {
        gsap.set(el, {
          opacity: 0,
          y: 34,
          scaleY: 0.72,
          scaleX: 1.15,
          fill: '#8C9690',
          transformOrigin: letterOrigins[i],
        });
      });

      rays.forEach((r) => {
        const len = Math.max(1, r.getTotalLength());
        r.style.strokeDasharray = `${len}`;
        gsap.set(r, { strokeDashoffset: len, opacity: 0 });
      });

      const counter = { val: 0 };
      tl = gsap.timeline({
        onUpdate: () => onProgress(counter.val),
        onComplete: () => onComplete(),
      });

      tl.to(counter, { val: 100, duration: 4.35, ease: 'power1.inOut' }, 0);

      // ACT 1 (0.0 -> 0.95s): Plumb-bob drops straight down from top datum with juicy bounce
      tl.to(bobCore, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, 0.05)
        .to(bobLenState, { len: BOB_REST_Y - PIVOT_Y, duration: 0.68, ease: 'bounce.out', onUpdate: syncCord }, 0.06)
        .to(arcTrack, { opacity: 0.45, duration: 0.35 }, 0.55);

      // ACT 2 (0.95s -> 3.0s): Weighted pendulum sweeps LEFT & RIGHT carving GOD and DEV out of blueprint space!
      tl.call(() => setStatusText('TRIANGULATING HORIZONTAL AXIS'), undefined, 0.95)
        // Swing LEFT (+46 deg) -> carves D (2), O (1), G (0)
        .to(pendulum, { rotation: 46, duration: 0.62, ease: 'sine.inOut' }, 0.95)
        .to(letters[2], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 1.12)
        .to(letters[1], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 1.24)
        .to(letters[0], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 1.38)
        // Swing RIGHT (-46 deg) -> carves D (3), E (4), V (5)
        .to(pendulum, { rotation: -46, duration: 0.86, ease: 'sine.inOut' }, 1.58)
        .to(letters[3], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 1.98)
        .to(letters[4], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 2.1)
        .to(letters[5], { opacity: 0.85, y: 0, scaleY: 1, scaleX: 1, duration: 0.36, ease: 'back.out(2.1)' }, 2.24)
        // Damped swing back through center (+15 -> -5 -> 0)
        .to(pendulum, { rotation: 15, duration: 0.44, ease: 'sine.inOut' }, 2.44)
        .to(pendulum, { rotation: -4, duration: 0.28, ease: 'sine.inOut' }, 2.88)
        .to(pendulum, { rotation: 0, duration: 0.22, ease: 'sine.out' }, 3.16);

      // ACT 3 (3.35s -> 4.45s): Plumb-bob spins rapidly at center, shoots 6 pink triangulation rays -> ALL LETTERS LOCK!
      const lockT = 3.38;
      tl.to(cord, { opacity: 0.18, duration: 0.28 }, lockT)
        .to(arcTrack, { opacity: 0, duration: 0.25 }, lockT)
        .to(bobCore, { rotation: 540, scale: 1.22, duration: 0.72, ease: 'expo.inOut' }, lockT)
        .fromTo(
          pulseRing,
          { scale: 0.2, opacity: 0.95 },
          { scale: 4.2, opacity: 0, duration: 0.72, ease: 'power2.out', immediateRender: false },
          lockT + 0.14
        );

      // Fire 6 laser survey lines from center ♦ out to every letter
      rays.forEach((r, i) => {
        tl!.to(r, { opacity: 0.7, strokeDashoffset: 0, duration: 0.32, ease: 'power2.out' }, lockT + 0.12 + i * 0.03)
          .to(r, { opacity: 0, duration: 0.28, ease: 'power2.in' }, lockT + 0.58 + i * 0.02);
      });

      tl.to(
        letters,
        { fill: '#EBE9E3', opacity: 1, duration: 0.36, stagger: 0.035, ease: 'power2.out' },
        lockT + 0.28
      )
        .call(() => {
          setStatusMode('pass');
          setStatusText('SURVEY LOCKED · 05°08\'S · 119°25\'E');
        }, undefined, lockT + 0.45);

      if (subCaption) {
        tl.to(subCaption, { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }, lockT + 0.48);
      }

      // ACT 4 (4.65s -> 5.45s): The ♦ Diamond Emblem expands as a razor-sharp Warm-Ivory Diamond Aperture into Hero!
      const exitT = 4.68;
      tl.call(() => onIntroUnlock(), undefined, exitT)
        .to(
          diamondIris,
          {
            clipPath: 'polygon(50% -110%, 210% 50%, 50% 210%, -110% 50%)',
            duration: 0.74,
            ease: 'expo.inOut',
          },
          exitT
        );
      if (host) {
        tl.to(host, { opacity: 0, duration: 0.28, ease: 'power2.out' }, exitT + 0.54);
      }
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
    };
  }, [onProgress, onComplete, onIntroUnlock]);

  return (
    <div ref={wrapRef} className="pre-stage-wrap">
      <svg className="pre-stage-svg" viewBox="0 0 960 440" fill="none" aria-hidden="true">
        {/* Top Survey Anchor Datum */}
        <line x1="360" y1={PIVOT_Y} x2="600" y2={PIVOT_Y} stroke="rgba(235, 233, 227, 0.22)" strokeWidth="1.2" />
        <circle cx={CENTER_X} cy={PIVOT_Y} r="4.5" fill="#23332E" stroke="#EBE9E3" strokeWidth="1.8" />
        <circle cx={CENTER_X} cy={PIVOT_Y} r="1.8" fill="#FF6BB5" />

        {/* Subtle Pendulum Arc Protractor Guide */}
        <path
          ref={arcTrackRef}
          d="M 276 232 A 252 252 0 0 0 684 232"
          stroke="rgba(255, 107, 181, 0.35)"
          strokeWidth="1.2"
          strokeDasharray="5 7"
        />

        {/* Floor Datum Hairline */}
        <line x1="72" y1={FLOOR_Y + 2} x2="888" y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.24)" strokeWidth="1.2" />
        <line x1="72" y1={FLOOR_Y - 6} x2="72" y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />
        <line x1="888" y1={FLOOR_Y - 6} x2="888" y2={FLOOR_Y + 10} stroke="#FF6BB5" strokeWidth="1.4" />

        {/* 6 Pink Triangulation Survey Rays radiating from Center ♦ to G O D D E V */}
        {LETTER_XS.map((lx, i) => (
          <line
            key={i}
            ref={(el) => { rayRefs.current[i] = el; }}
            x1={CENTER_X}
            y1={BOB_REST_Y}
            x2={lx}
            y2={FLOOR_Y - 66}
            stroke="#FF6BB5"
            strokeWidth="1.35"
          />
        ))}

        {/* Expanding Sonar Pulse Ring */}
        <circle ref={pulseRingRef} cx="0" cy="0" r="34" stroke="#FF6BB5" strokeWidth="1.6" fill="none" />

        {/* G O D  [♦]  D E V Monumental Letters */}
        {LETTERS.map((ch, i) => (
          <text
            key={`${ch}-${i}`}
            ref={(el) => { letterRefs.current[i] = el; }}
            x={LETTER_XS[i]}
            y={FLOOR_Y}
            textAnchor="middle"
            className="pre-letter"
          >
            {ch}
          </text>
        ))}

        {/* Living GODDEV ♦ Plumb-Bob Pendulum */}
        <g ref={pendulumRef}>
          <line ref={cordRef} x1={CENTER_X} y1={PIVOT_Y + 4} x2={CENTER_X} y2={PIVOT_Y + 10} stroke="rgba(235, 233, 227, 0.65)" strokeWidth="1.5" strokeDasharray="4 3" />
          <g ref={bobGroupRef}>
            <g ref={bobCoreRef}>
              {/* Outer Structural Diamond Frame */}
              <polygon points="0,-34 34,0 0,34 -34,0" fill="#18231F" stroke="#EBE9E3" strokeWidth="3.2" strokeLinejoin="miter" />
              {/* Internal Cross-Bracing Struts */}
              <line x1="0" y1="-26" x2="0" y2="-11" stroke="rgba(235, 233, 227, 0.5)" strokeWidth="2" />
              <line x1="0" y1="11" x2="0" y2="26" stroke="rgba(235, 233, 227, 0.5)" strokeWidth="2" />
              <line x1="-26" y1="0" x2="-11" y2="0" stroke="rgba(235, 233, 227, 0.5)" strokeWidth="2" />
              <line x1="11" y1="0" x2="26" y2="0" stroke="rgba(235, 233, 227, 0.5)" strokeWidth="2" />
              {/* Electric-Pink Precision Core Diamond */}
              <polygon points="0,-12 12,0 0,12 -12,0" fill="#FF6BB5" />
              <circle cx="0" cy="0" r="2.8" fill="#FFF4FA" />
            </g>
          </g>
        </g>
      </svg>

      <div className={`pre-status-pill is-${statusMode}`}>
        <span className="pre-status-dot" aria-hidden="true" />
        <span>{statusText}</span>
      </div>
      <p ref={subCaptionRef} className="pre-caption">
        GODLIFT FARRELIO · CIVIL ENGINEERING × FULL-STACK SOFTWARE
      </p>

      {/* Warm-Ivory Diamond Aperture Portal (#EBE9E3) expanding seamlessly into Hero */}
      <div ref={diamondIrisRef} className="pre-diamond-iris" aria-hidden="true" />
    </div>
  );
}
