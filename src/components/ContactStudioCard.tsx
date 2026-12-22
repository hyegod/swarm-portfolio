import { useEffect, useRef, useState } from 'react';

const PEN_COLORS = [
  { id: 'pink', label: 'Electric Pink', hex: '#FF6BB5' },
  { id: 'pine', label: 'Deep Pine', hex: '#1B2824' },
  { id: 'olive', label: 'Editorial Olive', hex: '#5A5847' },
] as const;

export function useMakassarClock() {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

export function DraftingScratchpad() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [stamped, setStamped] = useState(false);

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
      /* fallback */
    }
    drawingRef.current = true;
    const pt = getLocalPos(e);
    lastPtRef.current = pt;
    setStamped(false);
    setHasStrokes(true);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = penColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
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
    setHasStrokes(false);
    setStamped(false);
  };

  return (
    <div className="draft-pad">
      <div className="draft-sheet-bar">
        <span className="micro-label">Scratchpad</span>

        <div className="draft-sheet-controls">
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

          <div className="draft-pad-actions">
            <button
              type="button"
              className="draft-btn"
              onClick={clearCanvas}
              disabled={!hasStrokes}
            >
              CLEAR
            </button>
            <button
              type="button"
              className="draft-btn draft-btn--accent"
              onClick={() => setStamped(true)}
              disabled={!hasStrokes}
            >
              {stamped ? 'STAMPED ✓' : 'STAMP'}
            </button>
          </div>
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
        {stamped && (
          <div className="draft-stamp-seal" aria-live="polite">
            <span>APPROVED · GODDEV</span>
          </div>
        )}
      </div>
    </div>
  );
}
