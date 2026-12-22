import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DISCIPLINE_SUMMARY } from '../data/portfolio';
import { DisciplineIconSvg } from './SvgMarks';

gsap.registerPlugin(ScrollTrigger);

const DISCIPLINE_NOTES: Record<string, string> = {
  '01': 'Seismic drift analysis, steel & reinforced concrete design under Indonesian & US codes.',
  '02': 'Automated Revit pipelines, terrain grading models, and spatial data services.',
  '03': 'Type-safe web platforms, clean APIs, and responsive editorial interfaces.',
  '04': 'Cross-platform mobile apps, containerized backends, and cloud deployment.',
  '05': 'Real-time WebGL2 shaders, LiDAR visualizations, and tactile scroll motion.',
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export function HomeDisciplinesStage() {
  const trackRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const bgHaloRef = useRef<SVGSVGElement>(null);

  const [isStacked, setIsStacked] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 860px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const sync = () => setIsStacked(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const strip = stripRef.current;
    if (!track || !strip) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      strip.style.borderTopColor = '';
      strip.style.borderBottomColor = '';
      colRefs.current.forEach((col) => {
        if (!col) return;
        col.style.transform = '';
        col.style.borderRadius = '';
        col.style.boxShadow = '';
        col.style.borderColor = '';
        col.style.removeProperty('--disc-card-bg');
        col.style.opacity = '';
        col.style.zIndex = '';
      });
      return;
    }

    const ctx = gsap.context(() => {
      const apply = (p: number) => {
        if (bgHaloRef.current) {
          const haloOp = isStacked ? 0.45 : (1 - easeInOutCubic(clamp01((p - 0.42) / 0.3))) * 0.52;
          bgHaloRef.current.style.opacity = haloOp.toFixed(3);
          bgHaloRef.current.style.transform = `translate(-50%, -50%) scale(${(0.84 + p * 0.32).toFixed(3)}) rotate(${(p * 110).toFixed(1)}deg)`;
        }

        if (isStacked) {
          // MOBILE & PORTRAIT TABLET: Interactive 3D Fanned Card-Deck Carousel Stack (deals 01 -> 05 cleanly!)
          strip.style.borderTopColor = 'transparent';
          strip.style.borderBottomColor = 'transparent';
          const activeFloat = p * 4; // 0 .. 4 across the 5 cards

          for (let i = 0; i < 5; i++) {
            const col = colRefs.current[i];
            if (!col) continue;
            const rel = i - activeFloat; // < 0 means dealt/peeled upward, 0 = active front card, > 0 = fanned behind

            if (rel < 0) {
              // Card smoothly lifts & tilts away upward as user advances to the next discipline
              const out = clamp01(-rel);
              const e = easeInOutCubic(out);
              const y = -e * 125;
              const x = (i % 2 === 0 ? -1 : 1) * e * 38;
              const rotZ = (i % 2 === 0 ? -1 : 1) * e * 10;
              const rotX = e * 18;
              const sc = 1 - e * 0.1;
              col.style.zIndex = String(20 - i);
              col.style.opacity = (1 - clamp01((out - 0.55) / 0.45)).toFixed(3);
              col.style.pointerEvents = out < 0.35 ? 'auto' : 'none';
              col.style.transform = `perspective(1200px) translate3d(${x.toFixed(1)}%, ${y.toFixed(1)}%, 0) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
              col.style.borderRadius = '20px';
              col.style.boxShadow = '0 24px 52px rgba(24, 26, 25, 0.18)';
              col.style.borderColor = 'rgba(35, 51, 46, 0.2)';
              col.style.setProperty('--disc-card-bg', '#F4F2EC');
            } else {
              // Queued cards sit fanned behind with staggered depth & slight alternating tilt
              const depth = Math.min(3.5, rel);
              const ty = depth * 18;
              const sc = 1 - depth * 0.055;
              const rotZ = depth * (i % 2 === 0 ? -2.6 : 2.6);
              col.style.zIndex = String(15 - i);
              col.style.opacity = (1 - Math.max(0, depth - 2.2) * 0.45).toFixed(3);
              col.style.pointerEvents = rel < 0.4 ? 'auto' : 'none';
              col.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
              col.style.borderRadius = '20px';
              col.style.boxShadow = `0 ${(18 - depth * 3).toFixed(1)}px ${(44 - depth * 6).toFixed(1)}px rgba(24, 26, 25, ${(0.15 - depth * 0.025).toFixed(3)})`;
              col.style.borderColor = 'rgba(35, 51, 46, 0.18)';
              col.style.setProperty('--disc-card-bg', '#F4F2EC');
            }
          }
          return;
        }

        // DESKTOP & LANDSCAPE TABLET: 3D Fanned Card-Deck Accordion Unfold -> 5 Full-Bleed Columns
        const slotW = Math.max(150, strip.clientWidth / 5);
        const borderAlpha = easeInOutCubic(clamp01((p - 0.58) / 0.2));
        strip.style.borderTopColor = `rgba(24, 26, 25, ${borderAlpha.toFixed(3)})`;
        strip.style.borderBottomColor = `rgba(24, 26, 25, ${borderAlpha.toFixed(3)})`;

        for (let i = 0; i < 5; i++) {
          const col = colRefs.current[i];
          if (!col) continue;

          const offset = i - 2;
          const dist = Math.abs(offset);
          const unfold = easeInOutCubic(clamp01((p - dist * 0.045) / 0.62));
          const fold = 1 - unfold;

          col.style.opacity = '';
          col.style.pointerEvents = '';

          if (fold <= 0.003) {
            col.style.transform = '';
            col.style.borderRadius = '';
            col.style.boxShadow = '';
            col.style.borderColor = '';
            col.style.removeProperty('--disc-card-bg');
            col.style.zIndex = '';
            continue;
          }

          const tx = -offset * slotW * 0.64 * fold;
          const ty = (dist * 16 + offset * offset * 7) * fold;
          const rotZ = offset * 6.8 * fold;
          const rotY = offset * -10 * fold;
          const sc = 1 - (0.21 + dist * 0.032) * fold;
          const radius = 22 * fold;
          const shadowAlpha = 0.14 * fold;

          col.style.zIndex = String(5 - dist);
          col.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
          col.style.borderRadius = `${radius.toFixed(1)}px`;
          col.style.boxShadow = `0 ${(24 * fold).toFixed(1)}px ${(54 * fold).toFixed(1)}px rgba(24, 26, 25, ${shadowAlpha.toFixed(3)})`;
          col.style.borderColor = `rgba(35, 51, 46, ${(0.22 * fold + 0.12 * unfold).toFixed(3)})`;
          if (fold > 0.15) {
            col.style.setProperty('--disc-card-bg', '#F4F2EC');
          } else {
            col.style.removeProperty('--disc-card-bg');
          }
        }
      };

      apply(0);

      ScrollTrigger.create({
        trigger: track,
        start: isStacked ? 'top top' : 'top 66%',
        end: 'bottom bottom',
        scrub: 0.75,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
      });
    }, track);

    return () => ctx.revert();
  }, [isStacked]);

  return (
    <section
      ref={trackRef}
      className={`home-disciplines ${isStacked ? 'is-deck-stacked' : ''}`}
      data-section="disciplines-preview"
      aria-label="Disciplines"
    >
      <div className="disc-sticky">
        <svg
          ref={bgHaloRef}
          className="disc-fan-halo"
          viewBox="0 0 640 640"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="320" cy="320" r="290" stroke="#23332E" strokeWidth="1" strokeDasharray="6 10" opacity="0.28" />
          <circle cx="320" cy="320" r="210" stroke="#FF6BB5" strokeWidth="1.2" strokeDasharray="16 12" opacity="0.55" />
          <path d="M320 14V56M320 584V626M14 320H56M584 320H626" stroke="#B8216C" strokeWidth="1.4" opacity="0.5" />
        </svg>

        <div ref={stripRef} className="disc-strip">
          {DISCIPLINE_SUMMARY.map((d, idx) => (
            <Link
              key={d.num}
              ref={(el) => { colRefs.current[idx] = el; }}
              to="/disciplines"
              className="disc-col"
            >
              <div className="disc-col-top">
                <span className="disc-col-num">{d.num}</span>
                <span className="disc-col-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="disc-col-body">
                <DisciplineIconSvg num={d.num} />
                <h3 className="disc-col-title">{d.label}</h3>
                <p className="disc-col-note">{DISCIPLINE_NOTES[d.num]}</p>
              </div>
              <span className="disc-col-tools">{d.tools}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
