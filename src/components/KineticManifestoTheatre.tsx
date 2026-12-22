import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IsometricPropSvg, type IsoPropKind } from './IsometricProps';

gsap.registerPlugin(ScrollTrigger);

type GlyphKind = 'burst' | 'spark' | 'pinwheel';
type ThemeKind = 'forest' | 'pink' | 'cream';

interface WordToken {
  k: string;
  t?: string;
  glyph?: GlyphKind;
  hl?: boolean;
}

const TOKENS: WordToken[] = [
  { k: 'i', t: 'I' },
  { k: 'engineer', t: 'ENGINEER' },
  { k: 'burst', glyph: 'burst' },
  { k: 'what', t: 'WHAT' },
  { k: 'stands', t: 'STANDS,', hl: true },
  { k: 'code', t: 'CODE', hl: true },
  { k: 'what2', t: 'WHAT' },
  { k: 'spark', glyph: 'spark' },
  { k: 'scales', t: 'SCALES' },
  { k: 'fast', t: 'FAST,' },
  { k: 'and', t: 'AND' },
  { k: 'craft', t: 'CRAFT' },
  { k: 'pinwheel', glyph: 'pinwheel' },
  { k: 'it', t: 'IT' },
  { k: 'to', t: 'TO' },
  { k: 'last', t: 'LAST.', hl: true },
];

type BeatStep =
  | { gap: number; icon: GlyphKind; theme: ThemeKind; color: string; core: number }
  | { gap: number; big: string[] }
  | { gap: number; slide: string[]; from: -1 | 1 };

const COLOR_PINK = '#FF6BB5';
const COLOR_CREAM = '#EBE9E3';

const BEATS: BeatStep[] = [
  { gap: 0.45, icon: 'burst', theme: 'pink', color: COLOR_PINK, core: 0.34 },
  { gap: 1.45, big: ['what', 'stands'] },
  { gap: 1.9, big: ['code'] },
  { gap: 1.8, slide: ['what2'], from: -1 },
  { gap: 1.1, icon: 'spark', theme: 'cream', color: COLOR_CREAM, core: 0.18 },
  { gap: 1.45, slide: ['scales', 'fast'], from: 1 },
  { gap: 1.5, big: ['and', 'craft'] },
  { gap: 1.85, icon: 'pinwheel', theme: 'pink', color: COLOR_PINK, core: 0.32 },
  { gap: 1.4, slide: ['it', 'to'], from: -1 },
  { gap: 1.25, big: ['last'] },
];

interface CornerPropSpec {
  b: number;
  kind: IsoPropKind;
  x: number;
  y: number;
  s: number;
  r: number;
}

// Placed strictly in the 4 outer safe corners (15-22% & 80-86%) so they never collide with center typography
const CORNER_PROPS: CornerPropSpec[] = [
  { b: -1, kind: 'truss', x: 17, y: 82, s: 1.05, r: -10 },
  { b: -1, kind: 'code', x: 84, y: 18, s: 0.92, r: 9 },
  { b: 1, kind: 'cursor', x: 82, y: 82, s: 0.95, r: -8 },
  { b: 1, kind: 'spark3d', x: 18, y: 18, s: 0.85, r: 12 },
  { b: 2, kind: 'bolt', x: 20, y: 82, s: 1.12, r: -14 },
  { b: 2, kind: 'code', x: 83, y: 17, s: 0.9, r: 11 },
  { b: 5, kind: 'cube', x: 82, y: 82, s: 1.0, r: 10 },
  { b: 6, kind: 'truss', x: 17, y: 18, s: 0.95, r: -11 },
  { b: 6, kind: 'cursor', x: 83, y: 82, s: 0.9, r: 12 },
  { b: 9, kind: 'bolt', x: 17, y: 18, s: 1.05, r: 10 },
  { b: 9, kind: 'cube', x: 84, y: 82, s: 0.95, r: -10 },
];

function InlineGlyphSvg({ name }: { name: GlyphKind }) {
  if (name === 'burst') {
    return (
      <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M50 2L59 33L84 16L67 41L98 50L67 59L84 84L59 67L50 98L41 67L16 84L33 59L2 50L33 41L16 16L41 33Z" />
      </svg>
    );
  }
  if (name === 'spark') {
    return (
      <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M50 2C53 34 66 47 98 50C66 53 53 66 50 98C47 66 34 53 2 50C34 47 47 34 50 2Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M50 4A46 46 0 0 1 96 50H54V4H50Z" />
      <path d="M4 50A46 46 0 0 1 46 4.4V46H4V50Z" opacity="0.52" />
      <path d="M96 54A46 46 0 0 1 54 95.6V54H96Z" opacity="0.52" />
      <path d="M46 96A46 46 0 0 1 4 54H46V96Z" />
    </svg>
  );
}

export function KineticManifestoTheatre() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [viewportW, setViewportW] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    let tid = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      window.clearTimeout(tid);
      tid = window.setTimeout(() => {
        if (Math.abs(window.innerWidth - lastW) > 40) {
          lastW = window.innerWidth;
          setViewportW(lastW);
        }
      }, 240);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(tid);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      stage.dataset.theme = 'forest';
      delete stage.dataset.focus;
      return;
    }

    // All viewports (Desktop, Tablet & Mobile): full Reverse-FLIP Hero Spotlight + SVG Glyph Theme-Flood + Corner Isometric Props
    stage.classList.add('km-on');
    stage.dataset.theme = 'forest';

    const ctx = gsap.context(() => {
      const stageRect = stage.getBoundingClientRect();
      const wordMap = new Map<string, HTMLElement>();
      const boxMap = new Map<string, { x: number; y: number; w: number; h: number }>();

      for (const el of stage.querySelectorAll<HTMLElement>('.km-qx [data-k]')) {
        const r = el.getBoundingClientRect();
        const key = el.dataset.k ?? '';
        wordMap.set(key, el);
        boxMap.set(key, {
          x: r.left - stageRect.left + r.width / 2,
          y: r.top - stageRect.top + r.height / 2,
          w: r.width,
          h: r.height,
        });
      }

      const getEls = (keys: string[]) =>
        keys.map((k) => wordMap.get(k)).filter(Boolean) as HTMLElement[];
      const getChars = (keys: string[]) =>
        getEls(keys).flatMap((el) => Array.from(el.querySelectorAll<HTMLElement>('.km-c')));
      const getBox = (key: string) => boxMap.get(key) ?? { x: 0, y: 0, w: 1, h: 1 };

      // Reverse-FLIP spotlight calculator: computes exact scale & (x,y) to center a phrase huge on screen
      const calcCenterPose = (keys: string[]) => {
        const boxes = keys.map(getBox);
        const minX = Math.min(...boxes.map((b) => b.x - b.w / 2));
        const maxX = Math.max(...boxes.map((b) => b.x + b.w / 2));
        const minY = Math.min(...boxes.map((b) => b.y - b.h / 2));
        const maxY = Math.max(...boxes.map((b) => b.y + b.h / 2));
        const spanW = Math.max(1, maxX - minX);
        const spanH = Math.max(1, maxY - minY);
        const sc = Math.min(3.5, (stageRect.width * 0.8) / spanW, (stageRect.height * 0.4) / spanH);
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        return (key: string) => {
          const b = getBox(key);
          return {
            scale: sc,
            x: stageRect.width / 2 + sc * (b.x - cx) - b.x,
            y: stageRect.height / 2 + sc * (b.y - cy) - b.y,
          };
        };
      };

      const getPropsForBeat = (beatIdx: number) =>
        Array.from(stage.querySelectorAll<HTMLElement>(`.km-prop[data-b="${beatIdx}"]`));

      // Hide all letters & inline glyphs cleanly prior to scroll reveal
      gsap.set(stage.querySelectorAll('.km-qx .km-c'), { yPercent: 118 });
      gsap.set(stage.querySelectorAll('.km-qx .km-sh'), { scale: 0 });
      gsap.set(stage.querySelectorAll<HTMLElement>('.km-prop'), {
        scale: 0,
        rotation: (_i, el) => Number(el.dataset.r ?? 0) - 48,
      });

      const charIn = { yPercent: 0, duration: 0.55, stagger: 0.042, ease: 'power3.out' };
      const propIn = {
        scale: 1,
        rotation: (_i: number, el: HTMLElement) => Number(el.dataset.r ?? 0),
        duration: 0.62,
        stagger: 0.12,
        ease: 'back.out(1.85)',
      };

      // Pre-stage opening phrase ("I ENGINEER") huge & centered with focus dimming on
      const introKeys = ['i', 'engineer'];
      const introPose = calcCenterPose(introKeys);
      for (const k of introKeys) {
        const el = wordMap.get(k);
        if (el) gsap.set(el, introPose(k));
      }
      stage.dataset.focus = 'on';
      getEls(introKeys).forEach((el) => { el.dataset.cur = '1'; });

      // Entrance reveal of opening phrase ("I ENGINEER") when approaching top of theatre
      const entryTl = gsap.timeline({ paused: true }).to(getChars(introKeys), charIn);

      const entrySt = ScrollTrigger.create({
        trigger: track,
        start: 'top 65%',
        onEnter: () => entryTl.restart(),
        onLeaveBack: () => entryTl.pause(0),
      });
      if (entrySt.progress > 0) entryTl.progress(1);

      // Master scroll-scrubbed choreography (CSS sticky container = zero DOM pin spacer clash!)
      const master = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      const propWindows: [number, number][] = [];
      const spawnProps = (beatIdx: number, at: number) => {
        const props = getPropsForBeat(beatIdx);
        if (props.length) {
          master.to(props, propIn, at);
          propWindows.push([beatIdx, at]);
        }
      };

      spawnProps(-1, 0);

      const settleToSentence = (keys: string[], at: number) => {
        const els = getEls(keys);
        master
          .to(els, { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'power3.inOut' }, at)
          .set(stage, { attr: { 'data-focus': 'off' } }, at + 0.9)
          .set(els, { attr: { 'data-cur': '0' } }, at + 0.9);
      };

      settleToSentence(introKeys, 0.25);

      let t = 0.25;
      BEATS.forEach((step, idx) => {
        t += step.gap;
        spawnProps(idx, t);

        if ('big' in step) {
          const pose = calcCenterPose(step.big);
          const els = getEls(step.big);
          master
            .set(stage, { attr: { 'data-focus': 'on' } }, t)
            .set(els, { attr: { 'data-cur': '1' } }, t);
          for (const k of step.big) {
            const el = wordMap.get(k);
            if (el) master.set(el, pose(k), t);
          }
          master.to(getChars(step.big), charIn, t);
          settleToSentence(step.big, t + 1.0);
        } else if ('slide' in step) {
          master
            .fromTo(
              getEls(step.slide),
              { x: step.from * stageRect.width * 0.56 },
              { x: 0, duration: 1.0, stagger: 0.1, ease: 'power3.out' },
              t
            )
            .to(getChars(step.slide), { ...charIn, duration: 0.5 }, t + 0.1);
        } else {
          // Giant SVG Glyph Flood Theme Flip!
          const glyphEl = wordMap.get(step.icon);
          const box = getBox(step.icon);
          const fxEl = stage.querySelector<HTMLElement>(`.km-fx[data-fx="${step.icon}"]`);
          const maxCorner = Math.max(
            Math.hypot(box.x, box.y),
            Math.hypot(stageRect.width - box.x, box.y),
            Math.hypot(box.x, stageRect.height - box.y),
            Math.hypot(stageRect.width - box.x, stageRect.height - box.y)
          );
          const floodScale = ((2 * maxCorner) / Math.max(1, box.w * step.core)) * 1.15;

          if (glyphEl) {
            master.to(glyphEl, { scale: 1, rotation: 90, duration: 0.6, ease: 'back.out(1.7)' }, t);
          }
          if (fxEl) {
            master
              .set(
                fxEl,
                {
                  autoAlpha: 1,
                  left: box.x,
                  top: box.y,
                  width: box.w,
                  height: box.w,
                  color: step.color,
                  scale: 1,
                  rotation: 90,
                },
                t + 0.7
              )
              .to(fxEl, { scale: floodScale, rotation: 180, duration: 0.82, ease: 'power2.in' }, t + 0.7)
              .set(stage, { attr: { 'data-theme': step.theme } }, t + 1.52)
              .set(fxEl, { autoAlpha: 0 }, t + 1.52);
          }
        }
      });

      t += 1.9;
      propWindows.push([99, t]);

      // Gentle upward float + spin-out of each beat's isometric corner props
      propWindows.forEach(([beatIdx, startAt], i) => {
        const next = propWindows[i + 1];
        if (!next) return;
        const props = getPropsForBeat(beatIdx);
        if (!props.length) return;
        const safeStart = Math.max(0, startAt);
        master
          .to(props, { yPercent: -30, duration: Math.max(0.2, next[1] - safeStart), ease: 'none' }, safeStart)
          .to(props, { scale: 0, rotation: '+=70', duration: 0.45, stagger: 0.06, ease: 'power2.in' }, next[1]);
      });

      // Finale Circular Iris Flood into Warm Ivory (#EBE9E3) so Manifesto flows seamlessly into Selected Works
      const iris = stage.querySelector<HTMLElement>('.km-iris');
      if (iris) {
        master
          .set(iris, { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' }, t)
          .to(iris, { clipPath: 'circle(85% at 50% 50%)', duration: 0.85, ease: 'power2.in' }, t)
          .set(stage, { attr: { 'data-theme': 'cream' } }, t + 0.85)
          .set(iris, { autoAlpha: 0 }, t + 0.85)
          .to({}, { duration: 1.45 });
      }
    }, stage);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      stage.classList.remove('km-on');
      delete stage.dataset.focus;
      stage.querySelectorAll<HTMLElement>('.km-qx [data-k]').forEach((el) => {
        delete el.dataset.cur;
      });
    };
  }, [viewportW]);

  return (
    <section
      ref={trackRef}
      className="km-track"
      data-section="manifesto-theatre"
      aria-labelledby="manifesto-theatre-h"
    >
      <div className="km-sticky">
        <div ref={stageRef} className="km-stage" data-theme="forest">
          <div className="km-quote">
            <h2
              id="manifesto-theatre-h"
              className="km-qx"
              aria-label="I engineer what stands, code what scales fast, and craft it to last."
            >
              {TOKENS.map((tok, i) => {
                const space = i < TOKENS.length - 1 ? ' ' : null;
                if (tok.glyph) {
                  return (
                    <span key={tok.k}>
                      <span className="km-w km-sh" data-k={tok.k} aria-hidden="true">
                        <InlineGlyphSvg name={tok.glyph} />
                      </span>
                      {space}
                    </span>
                  );
                }
                return (
                  <span key={tok.k}>
                    <span
                      className={tok.hl ? 'km-w km-hl' : 'km-w'}
                      data-k={tok.k}
                      aria-hidden="true"
                    >
                      {[...(tok.t ?? '')].map((ch, ci) => (
                        <span key={ci} className="km-c">
                          {ch}
                        </span>
                      ))}
                    </span>
                    {space}
                  </span>
                );
              })}
            </h2>
          </div>

          {/* Giant SVG Glyph Flood overlays (expand from inline icon coordinates to flip screen theme) */}
          {(['burst', 'spark', 'pinwheel'] as const).map((g) => (
            <span key={g} className="km-fx" data-fx={g} aria-hidden="true">
              <InlineGlyphSvg name={g} />
            </span>
          ))}

          {/* Finale dark-pine iris wipe */}
          <span className="km-iris" aria-hidden="true" />

          {/* 4-corner safe-zone 3D isometric props */}
          <div className="km-vox" aria-hidden="true">
            {CORNER_PROPS.map((prop, idx) => (
              <div
                key={`${prop.b}-${prop.kind}-${idx}`}
                className="km-prop"
                data-b={prop.b}
                data-r={prop.r}
                style={{
                  left: `${prop.x}%`,
                  top: `${prop.y}%`,
                  ['--ks' as string]: prop.s,
                }}
              >
                <IsometricPropSvg kind={prop.kind} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
