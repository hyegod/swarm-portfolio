import { useEffect, useRef, useState } from 'react';
import { SignatureSvg } from './SignatureSvg';
import { StarburstGlyph } from './SvgMarks';

interface ContactStudioCardProps {
  copied: boolean;
  onCopyEmail: () => void;
}

const PEN_COLORS = [
  { id: 'pink', label: 'Electric Pink', hex: '#FF6BB5' },
  { id: 'pine', label: 'Deep Pine', hex: '#1B2824' },
  { id: 'olive', label: 'Editorial Olive', hex: '#5A5847' },
] as const;

function getMakassarTelemetry(now: Date) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const hourNum = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      hour12: false,
    }).format(now)
  );

  // Makassar is fixed UTC+8 (no DST). Compare against visitor local offset.
  const visitorUtcOffsetHrs = -now.getTimezoneOffset() / 60;
  const diffHrs = 8 - visitorUtcOffsetHrs;
  const diffLabel =
    Math.abs(diffHrs) < 0.01
      ? 'SAME TIMEZONE · 0H DELTA'
      : `${diffHrs > 0 ? '+' : ''}${Number.isInteger(diffHrs) ? diffHrs : diffHrs.toFixed(1)}H FROM YOUR CLOCK`;

  const studioMode =
    hourNum >= 8 && hourNum < 19
      ? 'DAYLIGHT STUDIO · ONLINE'
      : hourNum >= 19 && hourNum < 24
        ? 'EVENING BUILD · ACTIVE'
        : 'LATE NIGHT · ASYNC REPLY';

  return { time, diffLabel, studioMode };
}

export function ContactStudioCard({ copied, onCopyEmail }: ContactStudioCardProps) {
  const [telemetry, setTelemetry] = useState(() => getMakassarTelemetry(new Date()));
  const cardRef = useRef<HTMLDivElement>(null);

  // Mini interactive architectural drafting canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [strokeCount, setStrokeCount] = useState(0);
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTelemetry(getMakassarTelemetry(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Size drafting canvas crisply for Retina / HiDPI
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prev = document.createElement('canvas');
      prev.width = canvas.width;
      prev.height = canvas.height;
      const prevCtx = prev.getContext('2d');
      if (prevCtx && canvas.width > 0 && canvas.height > 0) {
        prevCtx.drawImage(canvas, 0, 0);
      }
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (prev.width > 0 && prev.height > 0) {
        ctx.drawImage(prev, 0, 0, rect.width, rect.height);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Smooth 3D card tilt + specular spotlight on desktop pointer
  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const rx = (0.5 - ny) * 9;
    const ry = (nx - 0.5) * 11;
    el.style.setProperty('--tilt-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--spot-x', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${(ny * 100).toFixed(1)}%`);
  };

  const handleCardLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.style.setProperty('--spot-x', '50%');
    el.style.setProperty('--spot-y', '20%');
  };

  const getLocalPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const handleDrawStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic / unsupported pointerId fallback */
    }
    drawingRef.current = true;
    const pt = getLocalPos(e);
    lastPtRef.current = pt;
    setStamped(false);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = penColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    setStrokeCount((c) => c + 1);
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getLocalPos(e);
    const prev = lastPtRef.current;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handleDrawEnd = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    setStrokeCount(0);
    setStamped(false);
  };

  return (
    <aside className="contact-studio-col" aria-label="Studio pass and interactive drafting pad">
      {/* 01. 3D MAGNETIC STUDIO PASS */}
      <div
        ref={cardRef}
        className="studio-pass"
        onPointerMove={handleCardMove}
        onPointerLeave={handleCardLeave}
      >
        <div className="studio-pass-glow" aria-hidden="true" />

        <div className="studio-pass-top">
          <span className="studio-live-pill">
            <span className="studio-live-dot" aria-hidden="true" />
            {telemetry.studioMode}
          </span>
          <StarburstGlyph className="studio-pass-star" />
        </div>

        <div className="studio-pass-clock-block">
          <span className="studio-pass-kicker">MAKASSAR, INDONESIA · 05°08&apos;S · 119°25&apos;E</span>
          <div className="studio-pass-clock" aria-live="off">
            {telemetry.time}
            <span className="studio-pass-tz">WITA</span>
          </div>
          <span className="studio-pass-delta">{telemetry.diffLabel}</span>
        </div>

        <div className="studio-pass-mail">
          <span className="studio-pass-kicker">DIRECT DISPATCH</span>
          <button
            type="button"
            className={`studio-email-rail ${copied ? 'is-copied' : ''}`}
            onClick={onCopyEmail}
          >
            <span className="studio-email-addr">godliftmailbox@gmail.com</span>
            <span className="studio-email-tag">{copied ? 'COPIED ✓' : 'COPY'}</span>
          </button>
        </div>

        <div className="studio-pass-foot">
          <div className="studio-pass-sig">
            <SignatureSvg variant="colophon" />
          </div>
          <div className="machine-links machine-links--dark">
            <a href="https://portfolio-goddev-final.vercel.app/" target="_blank" rel="noreferrer">
              LIVE SITE ↗
            </a>
            <a href="https://portfolio-goddev-final.vercel.app/llms.txt" target="_blank" rel="noreferrer">
              LLMS.TXT
            </a>
            <a href="https://portfolio-goddev-final.vercel.app/llms-full.txt" target="_blank" rel="noreferrer">
              LLMS-FULL
            </a>
            <a href="https://portfolio-goddev-final.vercel.app/index.md" target="_blank" rel="noreferrer">
              INDEX.MD
            </a>
          </div>
        </div>
      </div>

      {/* 02. INTERACTIVE ARCHITECTURAL SKETCH / SIGN-OFF PAD */}
      <div className="draft-pad">
        <div className="draft-pad-head">
          <div className="draft-pad-title-wrap">
            <span className="micro-label">INTERACTIVE SCRATCHPAD</span>
            <p className="draft-pad-sub">Sketch a rough load path, wireframe, or sign your mark.</p>
          </div>
          <div className="draft-pad-tools" role="group" aria-label="Ink color selector">
            {PEN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`draft-swatch ${penColor === c.hex ? 'is-active' : ''}`}
                style={{ ['--swatch' as string]: c.hex }}
                aria-label={c.label}
                aria-pressed={penColor === c.hex}
                onClick={() => setPenColor(c.hex)}
              />
            ))}
          </div>
        </div>

        <div className="draft-canvas-stage">
          <canvas
            ref={canvasRef}
            className="draft-canvas"
            aria-label="Interactive sketching pad"
            onPointerDown={handleDrawStart}
            onPointerMove={handleDrawMove}
            onPointerUp={handleDrawEnd}
            onPointerCancel={handleDrawEnd}
          />
          {strokeCount === 0 && (
            <span className="draft-placeholder" aria-hidden="true">
              DRAW HERE · DRAG MOUSE OR TOUCH
            </span>
          )}
          {stamped && (
            <div className="draft-stamp-seal" aria-live="polite">
              <span>APPROVED · GODDEV</span>
            </div>
          )}
        </div>

        <div className="draft-pad-foot">
          <span className="mono-meta">
            {strokeCount === 0 ? '0 STROKES' : `${strokeCount} ${strokeCount === 1 ? 'STROKE' : 'STROKES'} LOGGED`}
          </span>
          <div className="draft-pad-actions">
            <button
              type="button"
              className="draft-btn"
              onClick={clearCanvas}
              disabled={strokeCount === 0}
            >
              CLEAR
            </button>
            <button
              type="button"
              className="draft-btn draft-btn--accent"
              onClick={() => setStamped(true)}
              disabled={strokeCount === 0}
            >
              {stamped ? 'STAMPED ✓' : 'STAMP SPEC'}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
