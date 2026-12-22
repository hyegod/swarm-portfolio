import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { PreloaderStageProps } from './types';

const CODE_LINES = [
  '> init.seismic(code="SNI_1726", zone="MAKASSAR")',
  '> solve.truss(nodes=128, dof=6, drift=0.00)',
  '> compile.shader(webgl2=true, target="60fps")',
  '> mount.architecture("GODDEV") // ready',
] as const;

const FLOOR_Y = 336;
const TOP_Y = 186;

type StatusMode = 'hoist' | 'alert' | 'pass';

export function CompilerStage({ onProgress, onComplete, onIntroUnlock }: PreloaderStageProps) {
  const [statusText, setStatusText] = useState('COMPILING STRUCTURAL KERNEL');
  const [statusMode, setStatusMode] = useState<StatusMode>('hoist');
  const [visibleLines, setVisibleLines] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const trussRef = useRef<SVGGElement>(null);
  const wireframeTextRef = useRef<SVGTextElement>(null);
  const pourClipRectRef = useRef<SVGRectElement>(null);
  const pourLineRef = useRef<SVGGElement>(null);
  const stampRef = useRef<SVGGElement>(null);
  const subCaptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const start = () => {
      if (cancelled) return;
      const wrap = wrapRef.current;
      const terminal = terminalRef.current;
      const svg = svgRef.current;
      const truss = trussRef.current;
      const wireframeText = wireframeTextRef.current;
      const pourClipRect = pourClipRectRef.current;
      const pourLine = pourLineRef.current;
      const stamp = stampRef.current;
      const subCaption = subCaptionRef.current;

      if (!wrap || !terminal || !svg || !truss || !wireframeText || !pourClipRect || !pourLine || !stamp) {
        onIntroUnlock();
        onComplete();
        return;
      }

      const host = wrap.closest<HTMLElement>('.pre-host');
      if (host) gsap.set(host, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });

      gsap.set(terminal, { opacity: 1, scale: 1, y: 0 });
      gsap.set(svg, { opacity: 0, scale: 0.92 });
      gsap.set(truss, { opacity: 0 });
      gsap.set(wireframeText, { strokeDasharray: 1400, strokeDashoffset: 1400, opacity: 1 });
      gsap.set(pourClipRect, { attr: { y: FLOOR_Y + 8, height: 0 } });
      gsap.set(pourLine, { y: FLOOR_Y + 4, opacity: 0 });
      gsap.set(stamp, { scale: 1.5, opacity: 0, rotation: -10, transformOrigin: '50% 50%' });
      if (subCaption) gsap.set(subCaption, { opacity: 0, y: 12 });

      const counter = { val: 0 };
      const pour = { p: 0 };
      const syncPour = () => {
        const span = FLOOR_Y - TOP_Y + 24;
        const h = span * pour.p;
        const y = FLOOR_Y + 10 - h;
        pourClipRect.setAttribute('y', y.toFixed(1));
        pourClipRect.setAttribute('height', h.toFixed(1));
        gsap.set(pourLine, { y: y });
      };

      tl = gsap.timeline({
        onUpdate: () => onProgress(counter.val),
        onComplete: () => onComplete(),
      });

      tl.to(counter, { val: 100, duration: 4.35, ease: 'power1.inOut' }, 0);

      // ACT 1 (0.0 -> 1.25s): Live rapid engineering compiler log
      tl.call(() => setVisibleLines(1), undefined, 0.08)
        .call(() => setVisibleLines(2), undefined, 0.34)
        .call(() => setVisibleLines(3), undefined, 0.62)
        .call(() => setVisibleLines(4), undefined, 0.9)
        // Terminal folds cleanly into the geometric structural wireframe stage
        .to(terminal, { scaleY: 0.04, scaleX: 1.12, opacity: 0, duration: 0.32, ease: 'expo.in' }, 1.22);

      // ACT 2 (1.42s -> 2.65s): Wireframe Truss & Hollow GODDEV Vector Blueprint Draw
      tl.call(() => setStatusText('GENERATING WIREFRAME TRUSS MESH'), undefined, 1.42)
        .to(svg, { opacity: 1, scale: 1, duration: 0.36, ease: 'power3.out' }, 1.44)
        .to(truss, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 1.48)
        .to(wireframeText, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }, 1.52);

      // ACT 3 (2.68s -> 4.1s): DIGITAL CONCRETE POUR bottom-to-top filling hollow wireframe into solid Warm Ivory!
      const pourT = 2.68;
      tl.call(() => setStatusText('CASTING SOLID ARCHITECTURE'), undefined, pourT)
        .to(pourLine, { opacity: 1, duration: 0.14 }, pourT)
        .to(pour, { p: 1, duration: 1.15, ease: 'power2.inOut', onUpdate: syncPour }, pourT + 0.06)
        .to(pourLine, { opacity: 0, duration: 0.22 }, pourT + 1.18)
        .to(truss, { opacity: 0.25, duration: 0.35 }, pourT + 1.05)
        // Precision Verified Stamp Slam
        .to(stamp, { scale: 1, opacity: 1, rotation: -4, duration: 0.28, ease: 'back.out(2.2)' }, pourT + 1.18)
        .call(() => {
          setStatusMode('pass');
          setStatusText('BUILD PASSED · ZERO DRIFT · 60 FPS');
        }, undefined, pourT + 1.22);

      if (subCaption) {
        tl.to(subCaption, { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }, pourT + 1.25);
      }

      // ACT 4 (4.45s -> 5.25s): Camera Zoom-Through Punch Reveal into Hero
      const exitT = 4.45;
      tl.call(() => onIntroUnlock(), undefined, exitT)
        .to(svg, { scale: 1.22, opacity: 0, duration: 0.56, ease: 'expo.in' }, exitT);
      if (host) {
        tl.to(host, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.72, ease: 'expo.inOut' }, exitT + 0.14);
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
      {/* Phase 1 Terminal Code Window */}
      <div ref={terminalRef} className="pre-compiler-term" aria-hidden="true">
        <div className="pre-term-dots">
          <span />
          <span />
          <span />
          <small>goddev.kernel.ts</small>
        </div>
        <div className="pre-term-lines">
          {CODE_LINES.slice(0, visibleLines).map((line, i) => (
            <div key={i} className="pre-term-line">
              {line}
              {i === visibleLines - 1 && <span className="pre-term-caret" />}
            </div>
          ))}
        </div>
      </div>

      {/* Phase 2-4 Wireframe Truss -> Digital Concrete Pour SVG */}
      <svg ref={svgRef} className="pre-stage-svg" viewBox="0 0 960 440" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="compilerPourClip">
            <rect ref={pourClipRectRef} x="72" y={FLOOR_Y} width="816" height="0" />
          </clipPath>
        </defs>

        {/* Background Structural Warren Truss Mesh + Node Pins */}
        <g ref={trussRef} stroke="rgba(235, 233, 227, 0.22)" strokeWidth="1.2">
          <line x1="120" y1={TOP_Y} x2="840" y2={TOP_Y} />
          <line x1="120" y1={FLOOR_Y + 2} x2="840" y2={FLOOR_Y + 2} />
          {Array.from({ length: 8 }).map((_, i) => {
            const x0 = 120 + i * 90;
            const x1 = x0 + 90;
            return (
              <g key={i}>
                <line x1={x0} y1={TOP_Y} x2={x0} y2={FLOOR_Y + 2} />
                <line x1={x0} y1={FLOOR_Y + 2} x2={x1} y2={TOP_Y} />
                <line x1={x0} y1={TOP_Y} x2={x1} y2={FLOOR_Y + 2} />
                <circle cx={x0} cy={TOP_Y} r="3" fill="#FF6BB5" stroke="none" />
                <circle cx={x0} cy={FLOOR_Y + 2} r="3" fill="#EBE9E3" stroke="none" />
              </g>
            );
          })}
          <line x1="840" y1={TOP_Y} x2="840" y2={FLOOR_Y + 2} />
          <circle cx="840" cy={TOP_Y} r="3" fill="#FF6BB5" stroke="none" />
          <circle cx="840" cy={FLOOR_Y + 2} r="3" fill="#EBE9E3" stroke="none" />
        </g>

        {/* Hollow Wireframe GODDEV Stroke */}
        <text
          ref={wireframeTextRef}
          x="480"
          y={FLOOR_Y}
          textAnchor="middle"
          className="pre-letter pre-letter--compiler pre-letter--wire"
        >
          GODDEV
        </text>

        {/* Solid Warm-Ivory Concrete Fill revealed bottom-to-top */}
        <g clipPath="url(#compilerPourClip)">
          <text x="480" y={FLOOR_Y} textAnchor="middle" className="pre-letter pre-letter--compiler">
            GODDEV
          </text>
        </g>

        {/* Glowing Electric-Pink Pour Level Laser */}
        <g ref={pourLineRef}>
          <line x1="112" y1="0" x2="848" y2="0" stroke="#FFF4FA" strokeWidth="2" />
          <line x1="112" y1="0" x2="848" y2="0" stroke="#FF6BB5" strokeWidth="6" opacity="0.4" />
          <circle cx="112" cy="0" r="3.5" fill="#FF6BB5" />
          <circle cx="848" cy="0" r="3.5" fill="#FF6BB5" />
        </g>

        {/* Engineering Verified Badge Stamp */}
        <g ref={stampRef} transform="translate(778, 174)">
          <rect x="-56" y="-16" width="112" height="32" rx="16" fill="#FF6BB5" />
          <text x="0" y="4" textAnchor="middle" className="pre-stamp-text">
            VERIFIED · 60FPS
          </text>
        </g>
      </svg>

      <div className={`pre-status-pill is-${statusMode}`}>
        <span className="pre-status-dot" aria-hidden="true" />
        <span>{statusText}</span>
      </div>
      <p ref={subCaptionRef} className="pre-caption">
        GODLIFT FARRELIO · CIVIL ENGINEERING × FULL-STACK SOFTWARE
      </p>
    </div>
  );
}
