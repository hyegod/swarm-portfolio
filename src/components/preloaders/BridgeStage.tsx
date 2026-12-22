import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { PreloaderStageProps } from './types';

const DECK_Y = 330;
const PYLON_LEFT_X = 236;
const PYLON_RIGHT_X = 724;
const PYLON_TOP_Y = 74;

// Stay cable anchor X coordinates along the bridge deck for left & right pylons
const LEFT_CABLES = [104, 148, 192, 286, 344, 404, 456] as const;
const RIGHT_CABLES = [504, 556, 616, 674, 768, 812, 856] as const;

type StatusMode = 'hoist' | 'alert' | 'pass';

export function BridgeStage({ onProgress, onComplete, onIntroUnlock }: PreloaderStageProps) {
  const [statusText, setStatusText] = useState('ERECTING PYLONS · EL +0.0M');
  const [statusMode, setStatusMode] = useState<StatusMode>('hoist');

  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const pylonLeftRef = useRef<SVGGElement>(null);
  const pylonRightRef = useRef<SVGGElement>(null);
  const deckLeftRef = useRef<SVGGElement>(null);
  const deckRightRef = useRef<SVGGElement>(null);
  const cableRefs = useRef<(SVGLineElement | null)[]>([]);
  const keystoneRef = useRef<SVGGElement>(null);
  const wordRef = useRef<SVGTextElement>(null);
  const subCaptionRef = useRef<HTMLParagraphElement>(null);
  const doorLeftRef = useRef<HTMLDivElement>(null);
  const doorRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const start = () => {
      if (cancelled) return;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      const pylonLeft = pylonLeftRef.current;
      const pylonRight = pylonRightRef.current;
      const deckLeft = deckLeftRef.current;
      const deckRight = deckRightRef.current;
      const keystone = keystoneRef.current;
      const word = wordRef.current;
      const subCaption = subCaptionRef.current;
      const doorLeft = doorLeftRef.current;
      const doorRight = doorRightRef.current;
      const cables = cableRefs.current.filter((el): el is SVGLineElement => el !== null);

      if (
        !wrap ||
        !stage ||
        !pylonLeft ||
        !pylonRight ||
        !deckLeft ||
        !deckRight ||
        !keystone ||
        !word ||
        !doorLeft ||
        !doorRight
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

      const pLeftOrigin = pinLocal(pylonLeft, PYLON_LEFT_X, DECK_Y + 34);
      const pRightOrigin = pinLocal(pylonRight, PYLON_RIGHT_X, DECK_Y + 34);

      gsap.set(pylonLeft, { scaleY: 0, opacity: 0, transformOrigin: pLeftOrigin });
      gsap.set(pylonRight, { scaleY: 0, opacity: 0, transformOrigin: pRightOrigin });
      gsap.set(deckLeft, { x: -420, opacity: 0 });
      gsap.set(deckRight, { x: 420, opacity: 0 });
      gsap.set(keystone, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(word, { y: 42, opacity: 0 });
      if (subCaption) gsap.set(subCaption, { opacity: 0, y: 12 });
      gsap.set([doorLeft, doorRight], { xPercent: 0, opacity: 0 });

      cables.forEach((c) => {
        const len = Math.max(1, c.getTotalLength());
        c.style.strokeDasharray = `${len}`;
        gsap.set(c, { strokeDashoffset: len, opacity: 0 });
      });

      const counter = { val: 0 };
      const elev = { m: 0 };
      let lastElev = -1;

      tl = gsap.timeline({
        onUpdate: () => onProgress(counter.val),
        onComplete: () => onComplete(),
      });

      tl.to(counter, { val: 100, duration: 4.3, ease: 'power1.inOut' }, 0);

      // ACT 1 (0.0 -> 1.3s): Twin architectural pylons rise smoothly + elevation telemetry counts up
      tl.to([pylonLeft, pylonRight], { scaleY: 1, opacity: 1, duration: 1.05, stagger: 0.14, ease: 'expo.out' }, 0.08)
        .to(
          elev,
          {
            m: 128,
            duration: 1.15,
            ease: 'power2.out',
            onUpdate: () => {
              const rounded = Math.round(elev.m);
              if (rounded !== lastElev) {
                lastElev = rounded;
                setStatusText(`ERECTING PYLONS · EL +${rounded.toFixed(1)}M`);
              }
            },
          },
          0.08
        )
        // Cantilevered deck halves glide inward toward mid-span gap
        .to(deckLeft, { x: -24, opacity: 1, duration: 0.95, ease: 'power3.out' }, 0.72)
        .to(deckRight, { x: 24, opacity: 1, duration: 0.95, ease: 'power3.out' }, 0.72);

      // ACT 2 (1.45s -> 2.85s): 14 electric-pink & ivory stay cables shoot taut from pylon peaks!
      tl.call(() => setStatusText('TENSIONING 14 STAY CABLES'), undefined, 1.45);
      cables.forEach((c, idx) => {
        const pairIdx = idx % 7;
        const t = 1.48 + pairIdx * 0.13;
        tl!.to(c, { opacity: 1, strokeDashoffset: 0, duration: 0.42, ease: 'power3.out' }, t);
      });

      // ACT 3 (2.82s -> 4.15s): KEYSTONE MID-SPAN SNAP! Both deck halves lock + cables twang + GODDEV emerges!
      const snapT = 2.82;
      tl.to([deckLeft, deckRight], { x: 0, duration: 0.24, ease: 'power4.in' }, snapT)
        .to(stage, { y: 4, duration: 0.05, yoyo: true, repeat: 1, ease: 'power2.out' }, snapT + 0.22)
        .to(keystone, { scale: 1.35, opacity: 1, duration: 0.18, ease: 'back.out(2.5)' }, snapT + 0.22)
        .to(keystone, { scale: 1, duration: 0.26, ease: 'power2.out' }, snapT + 0.4)
        // Subtle guitar-string tension twang across all stay cables
        .to(cables, { strokeWidth: 2.8, duration: 0.08, yoyo: true, repeat: 1, stagger: 0.015 }, snapT + 0.24)
        // Monumental GODDEV rises cleanly out from behind the bridge span
        .to(word, { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out' }, snapT + 0.34)
        .call(() => {
          setStatusMode('pass');
          setStatusText('TENSION 100% · SPAN LOCKED · 60 FPS');
        }, undefined, snapT + 0.52);

      if (subCaption) {
        tl.to(subCaption, { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }, snapT + 0.56);
      }

      // ACT 4 (4.48s -> 5.35s): SYMMETRICAL DRAWBRIDGE SPLIT REVEAL!
      const exitT = 4.48;
      tl.set([doorLeft, doorRight], { opacity: 1 }, exitT)
        .call(() => {
          if (host) host.style.background = 'transparent';
          onIntroUnlock();
        }, undefined, exitT + 0.04)
        .to(wrap.querySelector('.pre-bridge-content'), { opacity: 0, scale: 1.04, duration: 0.28, ease: 'power2.in' }, exitT)
        .to(doorLeft, { xPercent: -104, duration: 0.82, ease: 'expo.inOut' }, exitT + 0.08)
        .to(doorRight, { xPercent: 104, duration: 0.82, ease: 'expo.inOut' }, exitT + 0.08);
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
      {/* Split Bascule Bridge Doors (activate on exit to part symmetrically!) */}
      <div ref={doorLeftRef} className="pre-split-door pre-split-door--left" aria-hidden="true" />
      <div ref={doorRightRef} className="pre-split-door pre-split-door--right" aria-hidden="true" />

      <div className="pre-bridge-content">
        <svg ref={stageRef} className="pre-stage-svg" viewBox="0 0 960 440" fill="none" aria-hidden="true">
          {/* Monumental GODDEV Wordmark rising behind the cable-stayed span */}
          <clipPath id="bridgeWordClip">
            <rect x="60" y="90" width="840" height={DECK_Y - 96} />
          </clipPath>
          <g clipPath="url(#bridgeWordClip)">
            <text ref={wordRef} x="480" y={DECK_Y - 18} textAnchor="middle" className="pre-letter pre-letter--bridge">
              GODDEV
            </text>
          </g>

          {/* 14 Tension Stay Cables (7 Left Pylon + 7 Right Pylon) */}
          {LEFT_CABLES.map((cx, i) => (
            <line
              key={`l-${i}`}
              ref={(el) => { cableRefs.current[i] = el; }}
              x1={PYLON_LEFT_X}
              y1={PYLON_TOP_Y + 12 + (i % 3) * 14}
              x2={cx}
              y2={DECK_Y - 4}
              stroke={i % 2 === 0 ? '#FF6BB5' : 'rgba(235, 233, 227, 0.65)'}
              strokeWidth={i % 2 === 0 ? '1.6' : '1.15'}
            />
          ))}
          {RIGHT_CABLES.map((cx, i) => (
            <line
              key={`r-${i}`}
              ref={(el) => { cableRefs.current[7 + i] = el; }}
              x1={PYLON_RIGHT_X}
              y1={PYLON_TOP_Y + 12 + (i % 3) * 14}
              x2={cx}
              y2={DECK_Y - 4}
              stroke={i % 2 === 0 ? '#FF6BB5' : 'rgba(235, 233, 227, 0.65)'}
              strokeWidth={i % 2 === 0 ? '1.6' : '1.15'}
            />
          ))}

          {/* Left Architectural Bridge Pylon */}
          <g ref={pylonLeftRef}>
            <polygon
              points={`${PYLON_LEFT_X - 18},${DECK_Y + 34} ${PYLON_LEFT_X - 6},${PYLON_TOP_Y} ${PYLON_LEFT_X + 6},${PYLON_TOP_Y} ${PYLON_LEFT_X + 18},${DECK_Y + 34}`}
              fill="#1E2C27"
              stroke="#EBE9E3"
              strokeWidth="2.2"
            />
            <line x1={PYLON_LEFT_X} y1={PYLON_TOP_Y - 14} x2={PYLON_LEFT_X} y2={PYLON_TOP_Y} stroke="#FF6BB5" strokeWidth="2" />
            <circle cx={PYLON_LEFT_X} cy={PYLON_TOP_Y - 14} r="3.2" fill="#FF6BB5" />
          </g>

          {/* Right Architectural Bridge Pylon */}
          <g ref={pylonRightRef}>
            <polygon
              points={`${PYLON_RIGHT_X - 18},${DECK_Y + 34} ${PYLON_RIGHT_X - 6},${PYLON_TOP_Y} ${PYLON_RIGHT_X + 6},${PYLON_TOP_Y} ${PYLON_RIGHT_X + 18},${DECK_Y + 34}`}
              fill="#1E2C27"
              stroke="#EBE9E3"
              strokeWidth="2.2"
            />
            <line x1={PYLON_RIGHT_X} y1={PYLON_TOP_Y - 14} x2={PYLON_RIGHT_X} y2={PYLON_TOP_Y} stroke="#FF6BB5" strokeWidth="2" />
            <circle cx={PYLON_RIGHT_X} cy={PYLON_TOP_Y - 14} r="3.2" fill="#FF6BB5" />
          </g>

          {/* Left & Right Cantilevered Bridge Deck Girders */}
          <g ref={deckLeftRef}>
            <rect x="72" y={DECK_Y - 4} width="408" height="10" fill="#EBE9E3" />
            <line x1="72" y1={DECK_Y + 12} x2="480" y2={DECK_Y + 12} stroke="rgba(235, 233, 227, 0.35)" strokeWidth="1.2" />
          </g>
          <g ref={deckRightRef}>
            <rect x="480" y={DECK_Y - 4} width="408" height="10" fill="#EBE9E3" />
            <line x1="480" y1={DECK_Y + 12} x2="888" y2={DECK_Y + 12} stroke="rgba(235, 233, 227, 0.35)" strokeWidth="1.2" />
          </g>

          {/* Center Electric-Pink Keystone Lock */}
          <g ref={keystoneRef} transform={`translate(480, ${DECK_Y + 1})`}>
            <polygon points="0,-13 13,0 0,13 -13,0" fill="#FF6BB5" stroke="#FFF4FA" strokeWidth="1.6" />
          </g>

          {/* Waterline / Datum Baseline */}
          <line x1="72" y1={DECK_Y + 34} x2="888" y2={DECK_Y + 34} stroke="rgba(235, 233, 227, 0.2)" strokeWidth="1.2" strokeDasharray="6 6" />
        </svg>

        <div className={`pre-status-pill is-${statusMode}`}>
          <span className="pre-status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>
        <p ref={subCaptionRef} className="pre-caption">
          GODLIFT FARRELIO · CIVIL ENGINEERING × FULL-STACK SOFTWARE
        </p>
      </div>
    </div>
  );
}
