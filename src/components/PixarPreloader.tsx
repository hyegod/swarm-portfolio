import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { GoddevMarkSvg } from './SvgMarks';
import { isIntroDone, markIntroDone } from '../utils/introGate';

const LETTERS = ['G', 'O', 'D', 'D', 'E', 'V'] as const;
const LETTER_XS = [200, 312, 424, 536, 648, 760] as const;
const FLOOR_Y = 316;
const TARGET_INDEX = 1; // 'O' — iconic 2nd-letter Pixar stomp slot

export function PixarPreloader() {
  const [visible, setVisible] = useState(() => !isIntroDone());
  const [percent, setPercent] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const lampRef = useRef<SVGGElement>(null);
  const lowerArmRef = useRef<SVGGElement>(null);
  const upperArmRef = useRef<SVGGElement>(null);
  const sideHeadRef = useRef<SVGGElement>(null);
  const frontHeadRef = useRef<SVGGElement>(null);
  const bulbGlowRef = useRef<SVGCircleElement>(null);
  const frontBulbRef = useRef<SVGCircleElement>(null);
  const beamRef = useRef<SVGPolygonElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const dustRef = useRef<SVGEllipseElement>(null);
  const targetLetterRef = useRef<SVGTextElement>(null);
  const wordsGroupRef = useRef<SVGGElement>(null);
  const subCaptionRef = useRef<HTMLParagraphElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);

  const finishIntro = useCallback((immediate = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tlRef.current?.kill();

    const root = rootRef.current;
    const bloom = bloomRef.current;
    markIntroDone();

    if (immediate || !root) {
      document.body.style.overflow = '';
      setVisible(false);
      return;
    }

    const exitTl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = '';
        setVisible(false);
      },
    });

    if (bloom) {
      exitTl
        .to(bloom, { scale: 42, opacity: 1, duration: 0.48, ease: 'power3.in' }, 0)
        .to(root, { opacity: 0, duration: 0.34, ease: 'power2.out' }, 0.36);
    } else {
      exitTl.to(root, { opacity: 0, duration: 0.35, ease: 'power2.out' });
    }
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
      const lamp = lampRef.current;
      const lowerArm = lowerArmRef.current;
      const upperArm = upperArmRef.current;
      const sideHead = sideHeadRef.current;
      const frontHead = frontHeadRef.current;
      const bulbGlow = bulbGlowRef.current;
      const frontBulb = frontBulbRef.current;
      const beam = beamRef.current;
      const shadow = shadowRef.current;
      const dust = dustRef.current;
      const targetO = targetLetterRef.current;
      const wordsGroup = wordsGroupRef.current;
      const subCaption = subCaptionRef.current;
      const progressBar = progressBarRef.current;
      const bloom = bloomRef.current;

      if (
        !root ||
        !stage ||
        !lamp ||
        !lowerArm ||
        !upperArm ||
        !sideHead ||
        !frontHead ||
        !bulbGlow ||
        !frontBulb ||
        !beam ||
        !shadow ||
        !dust ||
        !targetO ||
        !wordsGroup ||
        !bloom
      ) {
        finishIntro(true);
        return;
      }

      // Measure the exact height of letter 'O' in SVG units so the lamp base lands pixel-perfectly on top
      const oBBox = targetO.getBBox();
      const targetX = LETTER_XS[TARGET_INDEX];
      const oHeight = oBBox.height > 40 ? oBBox.height : 138;
      const oTopY = FLOOR_Y - oHeight;

      // Exact local-coordinate SVG pivot helper: converts local (lx, ly) to bbox-relative px for GSAP transformOrigin
      const pinLocal = (el: SVGGraphicsElement, lx: number, ly: number) => {
        const b = el.getBBox();
        return `${(lx - b.x).toFixed(2)}px ${(ly - b.y).toFixed(2)}px`;
      };

      const counter = { val: 0 };

      // Position the warm-ivory bloom disc at the screen position of the lamp's head when standing in the 'O' slot
      const syncBloomOrigin = () => {
        const rect = stage.getBoundingClientRect();
        const bx = rect.left + (targetX / 960) * rect.width;
        const by = rect.top + ((FLOOR_Y - 122) / 420) * rect.height;
        gsap.set(bloom, { left: bx, top: by });
      };
      syncBloomOrigin();

      // Pre-compute exact mechanical pivot origins before any rotation/scale transforms
      const lampOrigin = pinLocal(lamp, 0, 0);
      const lowerOrigin = pinLocal(lowerArm, 0, -13);
      const upperOrigin = pinLocal(upperArm, 0, 0);
      const sideHeadOrigin = pinLocal(sideHead, 0, 0);
      const frontHeadOrigin = pinLocal(frontHead, 0, 6);
      const frontBulbOrigin = pinLocal(frontBulb, 0, 6);
      const targetOOrigin = pinLocal(targetO, targetX, FLOOR_Y);

      // Initial rigged states (every hinge bolted to its exact SVG pin!)
      gsap.set(lamp, {
        x: 990,
        y: FLOOR_Y,
        scaleX: 1,
        scaleY: 1,
        transformOrigin: lampOrigin,
      });
      gsap.set(lowerArm, { rotation: 8, transformOrigin: lowerOrigin });
      gsap.set(upperArm, { rotation: -6, transformOrigin: upperOrigin });
      gsap.set(sideHead, { rotation: 4, opacity: 1, transformOrigin: sideHeadOrigin });
      gsap.set(frontHead, { opacity: 0, scale: 0.72, transformOrigin: frontHeadOrigin });
      gsap.set(beam, { opacity: 0.14 });
      gsap.set(bulbGlow, { opacity: 0.65 });
      gsap.set(frontBulb, { opacity: 0.9, scale: 1, transformOrigin: frontBulbOrigin });
      gsap.set(shadow, { x: 990, y: FLOOR_Y + 5, scaleX: 1, opacity: 0.55, transformOrigin: '50% 50%' });
      gsap.set(dust, { x: 990, y: FLOOR_Y + 2, scaleX: 0.2, scaleY: 0.2, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(targetO, { scaleX: 1, scaleY: 1, opacity: 1, transformOrigin: targetOOrigin });
      gsap.set(wordsGroup, { opacity: 0.42 });
      if (subCaption) gsap.set(subCaption, { opacity: 0, y: 12 });
      gsap.set(bloom, { scale: 0, opacity: 0 });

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

      // Helper for one authentic squash-and-stretch Pixar hop along the floor
      const addFloorHop = (startT: number, fromX: number, toX: number, arcH: number, dur: number) => {
        const half = dur * 0.5;
        // Launch stretch + arms opening
        tl.to(lamp, { scaleX: 0.87, scaleY: 1.16, duration: dur * 0.24, ease: 'power2.out' }, startT)
          .to(lowerArm, { rotation: -11, duration: half, ease: 'power2.out' }, startT)
          .to(upperArm, { rotation: 17, duration: half, ease: 'power2.out' }, startT)
          .to(sideHead, { rotation: -13, duration: half, ease: 'power2.out' }, startT)
          // Horizontal glide + parabolic arc
          .fromTo(lamp, { x: fromX }, { x: toX, duration: dur, ease: 'none', immediateRender: false }, startT)
          .fromTo(shadow, { x: fromX }, { x: toX, duration: dur, ease: 'none', immediateRender: false }, startT)
          .to(lamp, { y: FLOOR_Y - arcH, duration: half, ease: 'power2.out' }, startT)
          .to(shadow, { scaleX: 0.46, opacity: 0.18, duration: half, ease: 'power2.out' }, startT)
          // Descent + weighty landing squash
          .to(lamp, { y: FLOOR_Y, duration: half, ease: 'power2.in' }, startT + half)
          .to(shadow, { scaleX: 1.16, opacity: 0.65, duration: half, ease: 'power2.in' }, startT + half)
          .to(lamp, { scaleX: 1.2, scaleY: 0.8, duration: 0.1, ease: 'power2.out' }, startT + dur)
          .to(lowerArm, { rotation: 18, duration: 0.11, ease: 'power2.out' }, startT + dur)
          .to(upperArm, { rotation: -16, duration: 0.11, ease: 'power2.out' }, startT + dur)
          .to(sideHead, { rotation: 15, duration: 0.11, ease: 'power2.out' }, startT + dur)
          // Floor dust ring puff on impact
          .fromTo(
            dust,
            { x: toX, scaleX: 0.25, scaleY: 0.35, opacity: 0.68 },
            { scaleX: 1.5, scaleY: 0.88, opacity: 0, duration: 0.34, ease: 'power2.out', immediateRender: false },
            startT + dur
          )
          // Elastic recoil before next hop
          .to(lamp, { scaleX: 1, scaleY: 1, duration: 0.11, ease: 'power2.inOut' }, startT + dur + 0.1);
      };

      // Smoothly drive progress counter across the whole show (reaches 100% right as lamp faces camera)
      tl.to(counter, { val: 100, duration: 5.05, ease: 'power1.inOut' }, 0);

      // ACT 1 — Brief establishing beat, then 3 weighty hops from right edge to beside 'O' (x = 412)
      addFloorHop(0.24, 980, 770, 96, 0.42);
      addFloorHop(0.84, 770, 578, 108, 0.42);
      addFloorHop(1.44, 578, 412, 90, 0.38);

      // ACT 2 — Curious Pixar inspection of letter 'O' + deep coiled anticipation
      const peekT = 2.02;
      tl.to(lowerArm, { rotation: -7, duration: 0.22, ease: 'power2.out' }, peekT)
        .to(upperArm, { rotation: -5, duration: 0.22, ease: 'power2.out' }, peekT)
        .to(sideHead, { rotation: -24, duration: 0.22, ease: 'power2.out' }, peekT) // looks up at O
        .to(beam, { opacity: 0.4, duration: 0.2 }, peekT)
        // Comedic pause looking at the top of 'O', then checks the bottom of 'O'
        .to(sideHead, { rotation: 18, duration: 0.22, ease: 'power2.inOut' }, peekT + 0.32)
        // Deep anticipation crouch (coiling the spring before the leap!)
        .to(lamp, { scaleX: 1.26, scaleY: 0.68, duration: 0.28, ease: 'power2.inOut' }, peekT + 0.58)
        .to(lowerArm, { rotation: 28, duration: 0.28, ease: 'power2.inOut' }, peekT + 0.58)
        .to(upperArm, { rotation: -28, duration: 0.28, ease: 'power2.inOut' }, peekT + 0.58)
        .to(sideHead, { rotation: -10, duration: 0.28, ease: 'power2.inOut' }, peekT + 0.58);

      // ACT 3 — Heroic leap onto top of 'O' + WEIGHTY TRIPLE PIXAR STOMP!
      const leapT = 2.94;
      const stomp1Y = FLOOR_Y - oHeight * 0.62;
      const stomp2Y = FLOOR_Y - oHeight * 0.26;

      // Leap arc onto O
      tl.to(lamp, { x: targetX, duration: 0.36, ease: 'none' }, leapT)
        .to(shadow, { x: targetX, scaleX: 0.4, opacity: 0.16, duration: 0.2, ease: 'power2.out' }, leapT)
        .to(lamp, { y: oTopY - 72, scaleX: 0.85, scaleY: 1.2, duration: 0.2, ease: 'power2.out' }, leapT)
        .to(lowerArm, { rotation: -13, duration: 0.2, ease: 'power2.out' }, leapT)
        .to(upperArm, { rotation: 16, duration: 0.2, ease: 'power2.out' }, leapT)
        .to(lamp, { y: stomp1Y, scaleX: 1.2, scaleY: 0.8, duration: 0.16, ease: 'power2.in' }, leapT + 0.2)
        // STOMP 1 impact on 'O'
        .to(targetO, { scaleY: 0.62, scaleX: 1.26, duration: 0.12, ease: 'power3.out' }, leapT + 0.34)
        .to(stage, { y: 4.5, duration: 0.06, yoyo: true, repeat: 1, ease: 'power2.out' }, leapT + 0.34)
        .fromTo(
          dust,
          { x: targetX, scaleX: 0.3, scaleY: 0.35, opacity: 0.75 },
          { scaleX: 1.65, scaleY: 0.88, opacity: 0, duration: 0.32, ease: 'power2.out', immediateRender: false },
          leapT + 0.35
        )
        // Bounce 2 up -> STOMP 2
        .to(lamp, { y: stomp1Y - 76, scaleX: 0.86, scaleY: 1.16, duration: 0.2, ease: 'power2.out' }, leapT + 0.48)
        .to(targetO, { scaleY: 0.72, scaleX: 1.18, duration: 0.16, ease: 'power2.out' }, leapT + 0.48)
        .to(lamp, { y: stomp2Y, scaleX: 1.24, scaleY: 0.76, duration: 0.17, ease: 'power2.in' }, leapT + 0.68)
        .to(targetO, { scaleY: 0.26, scaleX: 1.46, duration: 0.12, ease: 'power3.out' }, leapT + 0.83)
        .to(stage, { y: 5.5, duration: 0.06, yoyo: true, repeat: 1, ease: 'power2.out' }, leapT + 0.83)
        .fromTo(
          dust,
          { x: targetX, scaleX: 0.35, scaleY: 0.4, opacity: 0.88 },
          { scaleX: 1.95, scaleY: 0.92, opacity: 0, duration: 0.34, ease: 'power2.out', immediateRender: false },
          leapT + 0.84
        )
        // Bounce 3 up -> FINAL STOMP flattening 'O' completely into the floor!
        .to(lamp, { y: stomp2Y - 84, scaleX: 0.85, scaleY: 1.2, duration: 0.21, ease: 'power2.out' }, leapT + 0.98)
        .to(lamp, { y: FLOOR_Y, scaleX: 1.28, scaleY: 0.72, duration: 0.18, ease: 'power2.in' }, leapT + 1.19)
        .to(shadow, { scaleX: 1.28, opacity: 0.78, duration: 0.18, ease: 'power2.in' }, leapT + 1.19)
        .to(targetO, { scaleY: 0.02, scaleX: 1.75, opacity: 0, duration: 0.12, ease: 'power4.out' }, leapT + 1.35)
        .to(stage, { y: 6.5, duration: 0.07, yoyo: true, repeat: 1, ease: 'power2.out' }, leapT + 1.35)
        .fromTo(
          dust,
          { x: targetX, scaleX: 0.4, scaleY: 0.45, opacity: 0.95 },
          { scaleX: 2.4, scaleY: 1.0, opacity: 0, duration: 0.42, ease: 'power2.out', immediateRender: false },
          leapT + 1.36
        )
        // Elastic settle upright in the 'O' slot!
        .to(lamp, { scaleX: 1, scaleY: 1, duration: 0.38, ease: 'elastic.out(1.05, 0.45)' }, leapT + 1.4)
        .to(lowerArm, { rotation: 6, duration: 0.28, ease: 'power2.out' }, leapT + 1.4)
        .to(upperArm, { rotation: -4, duration: 0.28, ease: 'power2.out' }, leapT + 1.4);

      // ACT 4 — Signature Pixar Head-Turn to face the camera + cute double-blink + hero hold!
      const turnT = 4.62;
      tl.to(sideHead, { opacity: 0, scaleX: 0.3, duration: 0.16, ease: 'power2.in' }, turnT)
        .to(beam, { opacity: 0, duration: 0.14 }, turnT)
        .to(frontHead, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.8)' }, turnT + 0.1)
        // Playful curious head tilt + cute double-blink at the viewer!
        .to(frontHead, { rotation: -9, duration: 0.18, ease: 'power2.out' }, turnT + 0.3)
        .to(frontBulb, { opacity: 0.18, scale: 0.76, duration: 0.07 }, turnT + 0.36)
        .to(frontBulb, { opacity: 1, scale: 1.15, duration: 0.09 }, turnT + 0.43)
        .to(frontBulb, { opacity: 0.22, scale: 0.8, duration: 0.07 }, turnT + 0.56)
        .to(frontBulb, { opacity: 1, scale: 1.12, duration: 0.1 }, turnT + 0.63)
        .to(frontHead, { rotation: 0, duration: 0.2, ease: 'power2.out' }, turnT + 0.7)
        // Illuminate the entire GODDEV studio wordmark & subtitle
        .to(wordsGroup, { opacity: 1, duration: 0.34, ease: 'power2.out' }, turnT + 0.2);

      if (subCaption) {
        tl.to(subCaption, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }, turnT + 0.24);
      }

      // ACT 5 — Hold the iconic G [LAMP] D D E V frame briefly, then bloom warm-ivory spotlight into live Hero!
      const exitT = 5.75;
      tl.call(() => {
        syncBloomOrigin();
        markIntroDone();
      }, undefined, exitT)
        .to(frontBulb, { scale: 2.3, duration: 0.28, ease: 'power2.in' }, exitT)
        .to(bloom, { scale: 44, opacity: 1, duration: 0.68, ease: 'power3.inOut' }, exitT + 0.06)
        .to(root, { opacity: 0, duration: 0.42, ease: 'power2.out' }, exitT + 0.56);
    };

    // Wait for Bebas Neue font so 'O' bounding box is exact, capped at 600ms so slow networks never stall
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
      className="pixar-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading Godlift Farrelio portfolio"
    >
      {/* Subtle architectural blueprint grid backdrop */}
      <div className="pixar-grid-bg" aria-hidden="true" />

      {/* Top studio header bar */}
      <div className="pixar-topbar">
        <span className="pixar-brand">
          <GoddevMarkSvg className="pixar-brand-icon" />
          <span>GODDEV STUDIO · MAKASSAR</span>
        </span>
        <button
          type="button"
          className="pixar-skip-btn"
          onClick={() => finishIntro(false)}
          aria-label="Skip loading intro"
        >
          SKIP INTRO ↗
        </button>
      </div>

      {/* Unified Coordinate-Locked Pixar Studio Stage */}
      <div className="pixar-stage-wrap">
        <svg
          ref={stageRef}
          className="pixar-stage-svg"
          viewBox="0 0 960 420"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pixarBeamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF6BB5" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#EBE9E3" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#EBE9E3" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="pixarBulbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF5FA" stopOpacity="1" />
              <stop offset="42%" stopColor="#FF6BB5" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FF6BB5" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pixarShadeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5F3EC" />
              <stop offset="65%" stopColor="#DDD9CE" />
              <stop offset="100%" stopColor="#B8B3A6" />
            </linearGradient>
            <radialGradient id="pixarFrontShade" cx="44%" cy="38%" r="58%">
              <stop offset="0%" stopColor="#263630" />
              <stop offset="72%" stopColor="#16211D" />
              <stop offset="100%" stopColor="#0E1512" />
            </radialGradient>
          </defs>

          {/* Studio Floor Hairline & Drafting Ticks */}
          <line x1="72" y1={FLOOR_Y + 2} x2="888" y2={FLOOR_Y + 2} stroke="rgba(235, 233, 227, 0.22)" strokeWidth="1.2" />
          <line x1="72" y1={FLOOR_Y - 5} x2="72" y2={FLOOR_Y + 9} stroke="rgba(255, 107, 181, 0.5)" strokeWidth="1.2" />
          <line x1="888" y1={FLOOR_Y - 5} x2="888" y2={FLOOR_Y + 9} stroke="rgba(255, 107, 181, 0.5)" strokeWidth="1.2" />

          {/* Floor Contact Shadow + Elastic Dust Ring (positioned via GSAP x/y so scale pivots cleanly at center) */}
          <ellipse ref={shadowRef} cx="0" cy="0" rx="34" ry="6" fill="rgba(0, 0, 0, 0.45)" />
          <ellipse
            ref={dustRef}
            cx="0"
            cy="0"
            rx="38"
            ry="8"
            stroke="#FF6BB5"
            strokeWidth="1.6"
            fill="none"
          />

          {/* GODDEV Monumental Wordmark standing on the floor */}
          <g ref={wordsGroupRef}>
            {LETTERS.map((ch, i) => (
              <text
                key={`${ch}-${i}`}
                ref={i === TARGET_INDEX ? targetLetterRef : undefined}
                x={LETTER_XS[i]}
                y={FLOOR_Y}
                textAnchor="middle"
                className={`pixar-letter ${i === TARGET_INDEX ? 'pixar-letter--target' : ''}`}
              >
                {ch}
              </text>
            ))}
          </g>

          {/* ARTICULATED ARCHITECT'S DESK LAMP (LUXO JR. × GODDEV EDITION) */}
          <g ref={lampRef} className="pixar-lamp">
            {/* Weighted Studio Base (bottom-center at 0,0) */}
            <path d="M-32 0 C-32 -11 -20 -15 0 -15 C20 -15 32 -11 32 0 Z" fill="#EBE9E3" />
            <rect x="-34" y="-3" width="68" height="3.5" rx="1.75" fill="#C9C5B8" />
            <circle cx="0" cy="-13" r="5.5" fill="#23332E" stroke="#EBE9E3" strokeWidth="1.8" />
            <circle cx="0" cy="-13" r="2" fill="#FF6BB5" />

            {/* Lower Hinged Drafting Arm (pivots at 0, -13) */}
            <g ref={lowerArmRef}>
              <line x1="-2.5" y1="-15" x2="26" y2="-66" stroke="#EBE9E3" strokeWidth="3.6" strokeLinecap="round" />
              <line x1="4" y1="-14" x2="32.5" y2="-65" stroke="#CFCAC0" strokeWidth="2.4" strokeLinecap="round" />
              {/* Tension spring accent */}
              <line x1="5" y1="-26" x2="21" y2="-56" stroke="#FF6BB5" strokeWidth="1.4" strokeDasharray="3 3" />

              {/* Elbow Joint at (29, -66) */}
              <g transform="translate(29, -66)">
                <circle cx="0" cy="0" r="6" fill="#23332E" stroke="#EBE9E3" strokeWidth="2" />
                <circle cx="0" cy="0" r="2.2" fill="#FF6BB5" />

                {/* Upper Hinged Arm (pivots at elbow 0,0 -> neck at -29, -56) */}
                <g ref={upperArmRef}>
                  <line x1="-2" y1="-2" x2="-31" y2="-54" stroke="#EBE9E3" strokeWidth="3.4" strokeLinecap="round" />
                  <line x1="3.5" y1="-1" x2="-25.5" y2="-53" stroke="#CFCAC0" strokeWidth="2.2" strokeLinecap="round" />

                  {/* Swivel Head Socket at (-29, -55) — aligned straight above base x=0! */}
                  <g transform="translate(-29, -55)">
                    <circle cx="0" cy="0" r="5" fill="#23332E" stroke="#EBE9E3" strokeWidth="1.8" />

                    {/* SIDE-PROFILE CONICAL SHADE (facing left toward 'O'!) */}
                    <g ref={sideHeadRef}>
                      {/* Volumetric Light Cone */}
                      <polygon
                        ref={beamRef}
                        points="-22,6 -112,118 -4,118 2,16"
                        fill="url(#pixarBeamGrad)"
                      />
                      {/* Rear rounded cap */}
                      <path
                        d="M-6 -12 C12 -18 22 -8 18 4 C14 14 0 12 -6 4 Z"
                        fill="#D4D0C5"
                        stroke="#23332E"
                        strokeWidth="1.2"
                      />
                      {/* Flared Iconic Conical Shade */}
                      <path
                        d="M-4 -10 L-36 -2 C-42 0 -42 18 -34 26 L-2 12 Z"
                        fill="url(#pixarShadeGrad)"
                        stroke="#23332E"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      {/* Dark inner rim + glowing electric-pink bulb */}
                      <ellipse cx="-34" cy="12" rx="6.5" ry="15" transform="rotate(-14 -34 12)" fill="#18231F" stroke="#EBE9E3" strokeWidth="1.6" />
                      <circle ref={bulbGlowRef} cx="-35" cy="12" r="14" fill="url(#pixarBulbGlow)" />
                      <circle cx="-34" cy="12" r="5.5" fill="#FFF3F9" />
                    </g>

                    {/* CAMERA-FACING SHADE (swivels to look right at the viewer!) */}
                    <g ref={frontHeadRef}>
                      <circle cx="0" cy="6" r="26" fill="url(#pixarShadeGrad)" stroke="#23332E" strokeWidth="1.8" />
                      <circle cx="0" cy="6" r="21" fill="url(#pixarFrontShade)" stroke="rgba(235,233,227,0.35)" strokeWidth="1.2" />
                      <circle cx="0" cy="6" r="18" fill="url(#pixarBulbGlow)" opacity="0.72" />
                      <circle ref={frontBulbRef} cx="0" cy="6" r="9.5" fill="#FF6BB5" stroke="#FFF4FA" strokeWidth="2.5" />
                      <circle cx="-3" cy="3" r="3" fill="#FFFFFF" opacity="0.92" />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </svg>

        <p ref={subCaptionRef} className="pixar-caption">
          GODLIFT FARRELIO · CIVIL ENGINEERING × FULL-STACK SOFTWARE
        </p>
      </div>

      {/* Bottom progress telemetry bar */}
      <div className="pixar-bottombar">
        <span className="pixar-telemetry">INITIALIZING STUDIO</span>
        <div className="pixar-progress-track" aria-hidden="true">
          <span ref={progressBarRef} className="pixar-progress-fill" />
        </div>
        <span className="pixar-percent">{String(percent).padStart(3, '0')}%</span>
      </div>

      {/* Warm-ivory spotlight bloom disc — color-matched to var(--bg) #EBE9E3 for seamless reveal */}
      <div ref={bloomRef} className="pixar-bloom-disc" aria-hidden="true" />
    </div>
  );
}
