import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Link } from 'react-router-dom';
import './FlowingMenu.css';

export interface FlowingMenuItem {
  num?: string;
  text: string;
  to?: string;
  link?: string;
  marquee?: string;
  meta?: string;
}

export interface FlowingMenuProps {
  items?: FlowingMenuItem[];
  speed?: number;
  direction?: 'left' | 'right' | 'alternate';
  followCursor?: number;
  duration?: number;
  stretch?: number;
  magnet?: number;
  textColor?: string;
  bgColor?: string;
  marqueeBgColor?: string;
  marqueeTextColor?: string;
  borderColor?: string;
  dividers?: boolean;
  dimInactive?: boolean;
  showIndex?: boolean;
  showArrow?: boolean;
  onItemClick?: (item: FlowingMenuItem, index: number, event: ReactMouseEvent<HTMLElement>) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

interface Row {
  item?: HTMLLIElement | null;
  band?: HTMLDivElement | null;
  track?: HTMLDivElement | null;
}

interface Marquee {
  x: number;
  part: number;
  spin: number;
  covered: boolean;
}

interface Metric {
  top: number;
  height: number;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const prefersReduced = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

function ArrowUpRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlowingMenu({
  items = [],
  speed = 70,
  direction = 'alternate',
  followCursor = 0.35,
  duration = 0.42,
  stretch = 0.55,
  magnet = 0.14,
  textColor = '#23332E',
  bgColor = 'transparent',
  marqueeBgColor = '#23332E',
  marqueeTextColor = '#EBE9E3',
  borderColor = 'rgba(24, 26, 25, 0.14)',
  dividers = true,
  dimInactive = true,
  showIndex = true,
  showArrow = true,
  onItemClick,
  ariaLabel = 'Disciplines menu',
  className = '',
  style,
}: FlowingMenuProps) {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rows = useRef<Row[]>([]);
  const marquees = useRef<Marquee[]>([]);
  const metrics = useRef<(Metric | null)[]>([]);
  const band = useRef({
    top: 0,
    bottom: 0,
    vTop: 0,
    vBottom: 0,
    toTop: 0,
    toBottom: 0,
    lead: 1,
    shown: false,
    index: -1,
    rest: 0,
  });
  const cursor = useRef<{ x: number; y: number | null; t: number; vx: number }>({ x: 0, y: null, t: 0, vx: 0 });
  const engine = useRef<{ raf: number; last: number }>({ raf: 0, last: 0 });
  const [copies, setCopies] = useState<number[]>([]);

  const settingsRef = useRef({
    speed: Math.max(0, speed),
    direction,
    followCursor: clamp(followCursor, 0, 1),
    duration: Math.max(0.1, duration),
    stretch: clamp(stretch, 0, 1),
    magnet: clamp(magnet, 0, 1),
    dimInactive,
    onItemClick,
  });
  settingsRef.current = {
    speed: Math.max(0, speed),
    direction,
    followCursor: clamp(followCursor, 0, 1),
    duration: Math.max(0.1, duration),
    stretch: clamp(stretch, 0, 1),
    magnet: clamp(magnet, 0, 1),
    dimInactive,
    onItemClick,
  };

  const marqueeAt = (index: number) => {
    if (!marquees.current[index]) marquees.current[index] = { x: 0, part: 0, spin: 0, covered: false };
    return marquees.current[index];
  };

  const markRows = () => {
    const b = band.current;
    const dim = settingsRef.current.dimInactive && b.index >= 0;
    rows.current.forEach((row, index) => {
      if (!row?.item) return;
      if (index === b.index) row.item.setAttribute('data-current', '');
      else row.item.removeAttribute('data-current');
      if (dim && index !== b.index) row.item.setAttribute('data-dimmed', '');
      else row.item.removeAttribute('data-dimmed');
    });
  };

  const paint = () => {
    const b = band.current;
    const pad = 34;
    rows.current.forEach((row, index) => {
      const m = metrics.current[index];
      if (!row?.band || !m) return;
      const state = marqueeAt(index);
      state.covered = false;
      const from = Math.max(b.top, m.top);
      const to = Math.min(b.bottom, m.top + m.height);
      if (!b.shown || index !== b.index || to - from < 0.25) {
        row.band.style.visibility = 'hidden';
      } else {
        const topInset = Math.max(0, b.top - (m.top - pad));
        const bottomInset = Math.max(0, (m.top + m.height + pad) - b.bottom);
        row.band.style.visibility = 'visible';
        row.band.style.clipPath = `inset(${topInset.toFixed(2)}px 0px ${bottomInset.toFixed(2)}px 0px)`;
        state.covered = (to - from) / m.height > 0.04;
      }
      if (row.track) row.track.style.transform = `translate3d(${state.x.toFixed(2)}px, 0, 0)`;
    });
  };

  const frame = (now: number) => {
    const loop = engine.current;
    loop.raf = 0;
    const s = settingsRef.current;
    const b = band.current;
    const c = cursor.current;
    const reduced = prefersReduced();
    const elapsed = clamp((now - loop.last) / 1000, 0, 1 / 20);
    loop.last = now;
    let busy = false;

    if (b.shown) {
      const current = b.index >= 0 ? metrics.current[b.index] : null;
      if (current) {
        const lean =
          c.y === null || reduced
            ? 0
            : clamp((c.y - (current.top + current.height / 2)) * s.magnet, -current.height * 0.14, current.height * 0.14);
        b.toTop = current.top - 34 + lean;
        b.toBottom = current.top + current.height + 34 + lean;
      } else if (b.index < 0) {
        b.toTop = b.toBottom = b.rest;
      }
      const gap = (b.toTop + b.toBottom) / 2 - (b.top + b.bottom) / 2;
      if (Math.abs(gap) > 2) b.lead = gap > 0 ? 1 : -1;
      if (reduced) {
        b.top = b.toTop;
        b.bottom = b.toBottom;
        b.vTop = b.vBottom = 0;
      } else {
        const omega = (Math.PI * 2) / s.duration;
        const fast = omega * (1 + 1.1 * s.stretch);
        const slow = omega * (1 - 0.4 * s.stretch);
        const zeta = 1 - 0.3 * s.stretch;
        const wTop = b.lead > 0 ? slow : fast;
        const wBottom = b.lead > 0 ? fast : slow;
        const steps = Math.max(1, Math.ceil(elapsed / (1 / 240)));
        const dt = elapsed / steps;
        for (let i = 0; i < steps; i++) {
          b.vTop += (-wTop * wTop * (b.top - b.toTop) - 2 * zeta * wTop * b.vTop) * dt;
          b.vBottom += (-wBottom * wBottom * (b.bottom - b.toBottom) - 2 * zeta * wBottom * b.vBottom) * dt;
          b.top += b.vTop * dt;
          b.bottom += b.vBottom * dt;
          if (b.bottom < b.top) {
            const mid = (b.top + b.bottom) / 2;
            const v = (b.vTop + b.vBottom) / 2;
            b.top = b.bottom = mid;
            b.vTop = b.vBottom = v;
          }
        }
      }
      const resting =
        Math.abs(b.top - b.toTop) < 0.1 &&
        Math.abs(b.bottom - b.toBottom) < 0.1 &&
        Math.abs(b.vTop) < 2 &&
        Math.abs(b.vBottom) < 2;
      if (resting) {
        b.top = b.toTop;
        b.bottom = b.toBottom;
        b.vTop = b.vBottom = 0;
        if (b.index < 0 && b.bottom - b.top < 0.5) b.shown = false;
      } else busy = true;
    }

    c.vx *= Math.exp(-elapsed / 0.3);
    const push = clamp(c.vx * s.followCursor * 0.5, -1200, 1200);

    marquees.current.forEach((state, index) => {
      if (!state) return;
      const goal = state.covered ? 1 : 0;
      state.spin += (goal - state.spin) * (1 - Math.exp(-elapsed / 0.3));
      if (Math.abs(goal - state.spin) < 0.002) state.spin = goal;
      if (!state.covered && state.spin === 0) return;
      busy = true;
      if (state.part <= 0 || reduced) return;
      const flow = s.direction === 'alternate' ? (index % 2 ? 1 : -1) : s.direction === 'right' ? 1 : -1;
      state.x += (flow * s.speed + push) * state.spin * elapsed;
      state.x = (((state.x % state.part) + state.part) % state.part) - state.part;
    });

    paint();
    if (busy) loop.raf = requestAnimationFrame(frame);
  };

  const kick = () => {
    const loop = engine.current;
    if (loop.raf || typeof window === 'undefined') return;
    loop.last = performance.now();
    loop.raf = requestAnimationFrame(frame);
  };

  const goTo = (index: number, from: 'top' | 'bottom' | 'center') => {
    const m = metrics.current[index];
    if (!m) return;
    const b = band.current;
    if (!b.shown) {
      const start = from === 'bottom' ? m.top + m.height : from === 'center' ? m.top + m.height / 2 : m.top;
      b.top = b.bottom = start;
      b.vTop = b.vBottom = 0;
      b.shown = true;
    }
    const shift = m.top + m.height / 2 - (b.top + b.bottom) / 2;
    if (Math.abs(shift) > 0.5) b.lead = shift > 0 ? 1 : -1;
    else b.lead = from === 'bottom' ? -1 : 1;
    b.toTop = m.top - 34;
    b.toBottom = m.top + m.height + 34;
    b.index = index;
    markRows();
    kick();
  };

  const release = (toward: 'top' | 'bottom' | 'center') => {
    const b = band.current;
    if (!b.shown) return;
    const point = toward === 'top' ? b.toTop : toward === 'bottom' ? b.toBottom : (b.toTop + b.toBottom) / 2;
    b.lead = toward === 'top' ? -1 : 1;
    b.rest = point;
    b.toTop = b.toBottom = point;
    b.index = -1;
    cursor.current.y = null;
    markRows();
    kick();
  };

  const rowAt = (clientY: number) => {
    const list = listRef.current;
    if (!list) return -1;
    const y = clientY - list.getBoundingClientRect().top;
    return metrics.current.findIndex((m) => m && y >= m.top && y < m.top + m.height);
  };

  const halfOf = (clientY: number, index: number): 'top' | 'bottom' => {
    const list = listRef.current;
    const m = metrics.current[index];
    if (!list || !m) return 'top';
    return clientY - list.getBoundingClientRect().top - m.top < m.height / 2 ? 'top' : 'bottom';
  };

  const measure = () => {
    metrics.current = rows.current.map((row) =>
      row?.item ? { top: row.item.offsetTop, height: row.item.offsetHeight } : null
    );
    const next = rows.current.map((row, index) => {
      const state = marqueeAt(index);
      const part = row?.track?.firstElementChild;
      const width = part?.getBoundingClientRect().width ?? 0;
      const total = (row?.item?.getBoundingClientRect().width ?? 0) * 1.1;
      if (width > 0) {
        state.part = width;
        state.x = (((state.x % width) + width) % width) - width;
      }
      return width > 0 ? Math.max(3, Math.ceil(total / width) + 2) : 4;
    });
    setCopies((current) =>
      current.length === next.length && current.every((value, index) => value === next[index]) ? current : next
    );
    paint();
    kick();
  };
  const measureRef = useRef(measure);
  measureRef.current = measure;

  useIsoLayoutEffect(() => {
    measureRef.current();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measureRef.current());
    observer.observe(root);
    rows.current.forEach((row) => {
      const part = row?.track?.firstElementChild;
      if (part) observer.observe(part);
    });
    return () => observer.disconnect();
  }, [items]);

  useIsoLayoutEffect(() => {
    rows.current.length = items.length;
    marquees.current.length = items.length;
    paint();
  });

  useEffect(() => {
    const loop = engine.current;
    return () => {
      cancelAnimationFrame(loop.raf);
      loop.raf = 0;
    };
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLUListElement>) => {
    if (event.pointerType === 'touch') return;
    const c = cursor.current;
    const now = performance.now();
    const gap = (now - c.t) / 1000;
    if (gap > 0 && gap < 0.1) {
      const instant = (event.clientX - c.x) / gap;
      c.vx += (instant - c.vx) * (1 - Math.exp(-gap / 0.08));
    }
    c.x = event.clientX;
    c.t = now;
    const list = listRef.current;
    if (list) c.y = event.clientY - list.getBoundingClientRect().top;
    const index = rowAt(event.clientY);
    if (index >= 0 && index !== band.current.index) goTo(index, halfOf(event.clientY, index));
    else kick();
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLUListElement>) => {
    if (event.pointerType === 'touch') return;
    const list = listRef.current;
    const b = band.current;
    if (!list || b.index < 0) return;
    const rect = list.getBoundingClientRect();
    if (event.clientY <= rect.top) release('top');
    else if (event.clientY >= rect.bottom) release('bottom');
    else release(halfOf(event.clientY, b.index));
  };

  const handlersFor = (item: FlowingMenuItem, index: number) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'touch') return;
      goTo(index, halfOf(event.clientY, index));
    },
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      goTo(index, 'top');
    },
    onBlur: (event: ReactFocusEvent<HTMLElement>) => {
      const next = event.relatedTarget as Node | null;
      if (next && listRef.current?.contains(next)) return;
      release('bottom');
    },
    onClick: (event: ReactMouseEvent<HTMLElement>) => settingsRef.current.onItemClick?.(item, index, event),
  });

  return (
    <nav
      ref={rootRef}
      className={['flowing-menu', className].filter(Boolean).join(' ')}
      style={{ backgroundColor: bgColor, color: textColor, '--flowing-menu-border': borderColor, ...style } as CSSProperties}
      aria-label={ariaLabel}
    >
      <ul ref={listRef} className="flowing-menu__list" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        {items.map((item, index) => {
          const handlers = handlersFor(item, index);
          const tokens = (item.marquee ?? item.text).split('·').map((t) => t.trim()).filter(Boolean);
          const content = (
            <span className="flowing-menu__link-inner">
              <span className="flowing-menu__index" aria-hidden="true">
                {showIndex ? (item.num ?? String(index + 1).padStart(2, '0')) : null}
              </span>
              <span className="flowing-menu__label">
                <span className="flowing-menu__label-text">{item.text}</span>
              </span>
              <span className="flowing-menu__end" aria-hidden="true">
                {item.meta ? <span className="flowing-menu__meta">{item.meta}</span> : null}
                {showArrow ? (
                  <span className="flowing-menu__arrow">
                    <ArrowUpRight />
                  </span>
                ) : null}
              </span>
            </span>
          );
          return (
            <li
              key={`${item.text}-${index}`}
              ref={(node) => {
                rows.current[index] = { ...rows.current[index], item: node };
              }}
              className={`flowing-menu__item ${index % 2 === 1 ? 'flowing-menu__item--alt' : ''}`}
            >
              {dividers && index > 0 && <span className="flowing-menu__divider" aria-hidden="true" />}
              {item.to ? (
                <Link className="flowing-menu__link" to={item.to} {...handlers}>
                  {content}
                </Link>
              ) : item.link ? (
                <a className="flowing-menu__link" href={item.link} {...handlers}>
                  {content}
                </a>
              ) : (
                <button type="button" className="flowing-menu__link" {...handlers}>
                  {content}
                </button>
              )}
              <div
                className="flowing-menu__band"
                aria-hidden="true"
                ref={(node) => {
                  rows.current[index] = { ...rows.current[index], band: node };
                }}
              >
                <div className="flowing-menu__sash" style={{ backgroundColor: marqueeBgColor, color: marqueeTextColor }}>
                  <div
                    className="flowing-menu__track"
                    ref={(node) => {
                      rows.current[index] = { ...rows.current[index], track: node };
                    }}
                  >
                    {Array.from({ length: copies[index] ?? 4 }, (_, copy) => (
                      <div className="flowing-menu__part" key={copy}>
                        <span className="flowing-menu__pill flowing-menu__pill--lead">{item.text}</span>
                        <span className="flowing-menu__diamond" />
                        {tokens.map((tok, ti) => (
                          <span key={ti} className="flowing-menu__pill">{tok}</span>
                        ))}
                        <span className="flowing-menu__diamond" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default FlowingMenu;
