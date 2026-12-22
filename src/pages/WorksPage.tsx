import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { BlueprintSvg } from '../components/BlueprintSvg';
import { CrosshairGlyph } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';
import {
  EXTRA_LAB_NOTES,
  WORK_CAROUSEL_ITEMS,
  WORKS,
  WORKS_MARQUEE_ITEMS,
  type WorkCategory,
  type WorkItem,
} from '../data/portfolio';

const FILTERS: { id: 'all' | WorkCategory; label: string }[] = [
  { id: 'all', label: 'All 04' },
  { id: 'structural', label: 'Structural & WebGL' },
  { id: 'gis', label: 'Software & GIS' },
  { id: 'bim', label: 'Computational BIM' },
  { id: 'parametric', label: 'Civil × Software' },
];

const LAB_ITEMS = WORK_CAROUSEL_ITEMS.slice(4);

const IMPACT_SUMMARY = [
  { value: '68%', label: 'Faster Review', detail: 'Struxflow WebGL2 twin' },
  { value: '3D → 8M', label: 'Seismic Audit', detail: '36 SNI 1726 load combos' },
  { value: '< 1.2S', label: 'LiDAR Cut/Fill', detail: '72K+ points · ±0.8% parity' },
  { value: '-19%', label: 'Concrete Vol', detail: 'Parametric thin-shell FE' },
];

export function WorksPage() {
  const [filter, setFilter] = useState<'all' | WorkCategory>('all');
  const [view, setView] = useState<'visual' | 'index'>('visual');
  const [xrayMap, setXrayMap] = useState<Record<string, boolean>>({});
  const [activeDoc, setActiveDoc] = useState<string | null>(null);
  const [modalXray, setModalXray] = useState(false);

  const [hoveredIndexItem, setHoveredIndexItem] = useState<WorkItem | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const modalBoxRef = useRef<HTMLDivElement>(null);

  const visible = filter === 'all' ? WORKS : WORKS.filter((w) => w.cat === filter);
  const activeWork = activeDoc ? WORKS.find((w) => w.doc === activeDoc) ?? null : null;
  const activeIndex = activeWork ? visible.findIndex((w) => w.doc === activeWork.doc) : -1;

  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(root.children) as HTMLElement[];
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.52, stagger: 0.065, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }, root);
    return () => ctx.revert();
  }, [filter, view]);

  useEffect(() => {
    if (!activeWork) return;
    setModalXray(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDoc(null);
      } else if (e.key === 'ArrowRight' && visible.length > 1) {
        const next = visible[(activeIndex + 1 + visible.length) % visible.length];
        if (next) setActiveDoc(next.doc);
      } else if (e.key === 'ArrowLeft' && visible.length > 1) {
        const prev = visible[(activeIndex - 1 + visible.length) % visible.length];
        if (prev) setActiveDoc(prev.doc);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeWork, activeIndex, visible]);

  useEffect(() => {
    const box = modalBoxRef.current;
    if (!box || !activeWork) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        box,
        { y: 34, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.44, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }, box);
    return () => ctx.revert();
  }, [activeWork]);

  const toggleXray = (doc: string) => {
    setXrayMap((prev) => ({ ...prev, [doc]: !prev[doc] }));
  };

  const handleIndexMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!previewRef.current) return;
    const x = Math.min(window.innerWidth - 310, e.clientX + 26);
    const y = Math.min(window.innerHeight - 220, Math.max(60, e.clientY - 100));
    previewRef.current.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0) rotate(-2deg)`;
  };

  const stepModal = (dir: -1 | 1) => {
    if (visible.length < 2) return;
    const next = visible[(activeIndex + dir + visible.length) % visible.length];
    if (next) setActiveDoc(next.doc);
  };

  return (
    <>
      {/* 01. CONSISTENT 3.5fr : 8.5fr EDITORIAL HERO (MATCHES /about & /disciplines) */}
      <section className="page-hero" data-section="works-hero" aria-labelledby="works-page-heading">
        <div className="container about-head-grid">
          <div className="about-label-col" data-reveal="hero">
            <span className="micro-label">Selected Works</span>
            <svg className="about-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path
                d="M32 4 L38.5 25.5 L60 32 L38.5 38.5 L32 60 L25.5 38.5 L4 32 L25.5 25.5 Z"
                fill="none"
                stroke="#23332E"
                strokeWidth="1.5"
              />
              <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-30 32 32)" stroke="#23332E" strokeWidth="1.5" />
            </svg>
            <p className="mono-meta">
              04 Flagship Systems · 04 Lab Notes
              <br />
              Archive 2025 — 2026
            </p>
          </div>

          <TextReveal as="h1" id="works-page-heading" hero className="editorial-display" stagger={0.03}>
            SYSTEMS BUILT FOR REAL LOADS.
          </TextReveal>
        </div>
      </section>

      {/* 02. EDITORIAL ARCHIVE FRAMING + MEASURED IMPACT STRIP */}
      <section className="about-story-sec works-intro-sec" data-section="works-intro" aria-label="Archive overview">
        <div className="container about-story-grid">
          <div data-reveal>
            <span className="micro-label">Case Archive</span>
          </div>
          <div className="practice-col">
            <TextReveal as="p" className="story-lead" stagger={0.015}>
              Four flagship engineering systems bridging structural analysis, geospatial LiDAR,
              computational BIM, and 60 FPS WebGL2 visualization. Toggle any plate into schematic
              mode or inspect its full dossier.
            </TextReveal>

            <div className="open-metrics-strip" data-reveal>
              {IMPACT_SUMMARY.map((m) => (
                <div key={m.label} className="open-metric-cell">
                  <strong className="open-metric-val">{m.value}</strong>
                  <span className="micro-label">{m.label}</span>
                  <span className="mono-meta">{m.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03. FILTER BAR + FLAGSHIP MONOGRAPH PLATES / SWISS INDEX */}
      <section className="works works--archive" data-section="works-page" aria-label="Flagship case files">
        <div className="container works-inner">
          <div className="works-toolbar" data-reveal>
            <div className="works-filters-inline" role="group" aria-label="Filter case studies">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="line-tab"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="works-header-right">
              <span className="mono-meta">{String(visible.length).padStart(2, '0')} DOSSIERS</span>
              <div className="view-switch" role="group" aria-label="Switch works layout">
                <button type="button" className="view-btn" aria-pressed={view === 'visual'} onClick={() => setView('visual')}>
                  Archive
                </button>
                <span aria-hidden="true">/</span>
                <button type="button" className="view-btn" aria-pressed={view === 'index'} onClick={() => setView('index')}>
                  Index
                </button>
              </div>
            </div>
          </div>

          {view === 'visual' ? (
            <div ref={gridRef} className="works-visual-grid">
              {visible.map((item, idx) => {
                const isXray = Boolean(xrayMap[item.doc]);
                const stackChips = item.stack.split('/').map((s) => s.trim()).filter(Boolean);

                return (
                  <article key={item.doc} className={`plate ${idx % 2 === 1 ? 'plate--drop' : ''}`}>
                    <div className="plate-meta-top">
                      <span className="mono-meta">{item.doc} · {item.catLabel}</span>
                      <span className="metric-pill">{item.metric}</span>
                    </div>

                    <div className={`plate-frame plate-frame--${item.ratio} ${isXray ? 'is-xray' : ''}`}>
                      <button
                        type="button"
                        className="plate-visual-hit"
                        onClick={() => setActiveDoc(item.doc)}
                        aria-label={`Inspect ${item.title} full case dossier`}
                      >
                        {isXray ? (
                          <BlueprintSvg id={item.blueprintId} />
                        ) : (
                          <img src={item.src} alt={item.alt} loading="eager" decoding="async" />
                        )}
                        <span className="plate-hud" aria-hidden="true">
                          <CrosshairGlyph className="plate-cross" />
                          <span className="plate-hud-tag">INSPECT {item.doc} ↗</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`plate-xray-btn ${isXray ? 'is-active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleXray(item.doc);
                        }}
                        aria-pressed={isXray}
                      >
                        {isXray ? 'PHOTO' : 'SCHEMATIC'}
                      </button>
                    </div>

                    <div className="plate-head">
                      <h2>
                        <button
                          type="button"
                          className="plate-title-btn"
                          onClick={() => setActiveDoc(item.doc)}
                        >
                          {item.title}
                        </button>
                      </h2>
                      <span className="mono-meta plate-year">{item.year}</span>
                    </div>

                    <p className="plate-tagline">{item.tagline}</p>
                    <p className="plate-summary">{item.summary}</p>

                    <div className="plate-chips">
                      {stackChips.map((chip) => (
                        <span key={chip} className="plate-chip">{chip}</span>
                      ))}
                    </div>

                    <div className="plate-actions">
                      <button
                        type="button"
                        className="plate-dossier-btn"
                        onClick={() => setActiveDoc(item.doc)}
                      >
                        Inspect dossier ↗
                      </button>
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="plate-link"
                      >
                        Live case file ↗
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div
              ref={gridRef}
              className="works-index"
              onMouseMove={handleIndexMove}
              onMouseLeave={() => setHoveredIndexItem(null)}
            >
              {visible.map((item) => (
                <button
                  key={item.doc}
                  type="button"
                  className="index-row"
                  onClick={() => setActiveDoc(item.doc)}
                  onMouseEnter={() => setHoveredIndexItem(item)}
                  onFocus={() => setHoveredIndexItem(item)}
                >
                  <span className="mono-meta">{item.doc}</span>
                  <span className="index-title-group">
                    <strong>{item.title}</strong>
                    <span className="index-sub">{item.tagline}</span>
                  </span>
                  <span className="index-cat mono-meta">{item.catLabel}</span>
                  <span className="index-metric">{item.metric}</span>
                  <span className="mono-meta index-year">{item.year}</span>
                  <span className="index-arrow" aria-hidden="true">↗</span>
                </button>
              ))}

              <div
                ref={previewRef}
                className={`index-float-preview ${hoveredIndexItem ? 'is-visible' : ''}`}
                aria-hidden="true"
              >
                {hoveredIndexItem && (
                  <>
                    <img src={hoveredIndexItem.src} alt="" />
                    <span className="index-float-cap">
                      {hoveredIndexItem.doc} · {hoveredIndexItem.metric}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* FULL-BLEED PROJECT METRICS MARQUEE (MATCHES /about & /disciplines) */}
        <div className="marquee" aria-label="Selected project benchmarks">
          <div className="marquee-track">
            {WORKS_MARQUEE_ITEMS.map((item) => (
              <span key={item}>{item}</span>
            ))}
            {WORKS_MARQUEE_ITEMS.map((item) => (
              <span key={`dup-${item}`} aria-hidden="true">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 04. ALTERNATING --surface R&D LABS & OPEN TOOLING BAND (MATCHES /about JOURNEY & /disciplines METHODOLOGY) */}
      <section className="journey" data-section="works-labs" aria-labelledby="labs-heading">
        <div className="container">
          <div className="journey-head">
            <TextReveal as="h2" id="labs-heading" className="editorial-display">
              R&amp;D LABS
            </TextReveal>
            <span className="journey-range" data-reveal>LAB 01 — 04</span>
          </div>

          {/* Open non-card editorial spreads for visual experiments LAB-01 & LAB-02 */}
          <div className="lab-spreads">
            {LAB_ITEMS.map((lab, idx) => (
              <article
                key={lab.doc}
                className={`lab-spread ${idx % 2 === 1 ? 'lab-spread--flip' : ''}`}
                data-reveal
              >
                <div className="lab-spread-media">
                  <img src={lab.src} alt={lab.alt} loading="lazy" decoding="async" />
                  <span className="lab-card-pill">{lab.metric}</span>
                </div>
                <div className="lab-spread-body">
                  <span className="mono-meta">{lab.doc} · {lab.subtitle}</span>
                  <h3>{lab.title}</h3>
                  <p className="tl-note">{lab.summary}</p>
                  <span className="mono-stack">{lab.stack}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Open staggered ledger for engineering field utilities LAB-03 & LAB-04 */}
          <ol className="timeline lab-extra-list">
            {EXTRA_LAB_NOTES.map((item, idx) => (
              <li key={item.doc} className={`tl-item ${idx % 2 === 1 ? 'tl-item--b' : ''}`} data-reveal>
                <div className="tl-when">
                  <span className="tl-year">{item.doc}</span>
                  <span className="mono-meta">{item.year} · {item.focus}</span>
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <span className="mono-stack">{item.stack}</span>
                  <p className="tl-note">{item.note}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="page-next page-next--dual" data-reveal>
            <Link to="/disciplines" className="text-arrow-link">Inspect all 15 capabilities →</Link>
            <Link to="/contact" className="text-arrow-link text-arrow-link--muted">Build something solid →</Link>
          </div>
        </div>
      </section>

      {/* Interactive Dark-Pine Architectural Case Dossier Modal */}
      {activeWork && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="dossier-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dossier-modal-title"
              onClick={() => setActiveDoc(null)}
            >
              <div
                ref={modalBoxRef}
                className="dossier-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="dossier-modal-top">
                  <span className="dossier-modal-kicker">
                    <span className="nav-dot" aria-hidden="true" />
                    {activeWork.doc} · {activeWork.catLabel.toUpperCase()} · {activeWork.year}
                  </span>
                  <button
                    type="button"
                    className="nav-modal-close"
                    onClick={() => setActiveDoc(null)}
                    aria-label="Close case dossier"
                  >
                    <span>CLOSE</span>
                    <span className="nav-modal-close-x" aria-hidden="true">×</span>
                  </button>
                </div>

                <div className="dossier-modal-grid">
                  <div className="dossier-modal-visual">
                    <div className={`dossier-visual-stage ${modalXray ? 'is-xray' : ''}`}>
                      {modalXray ? (
                        <BlueprintSvg id={activeWork.blueprintId} />
                      ) : (
                        <img src={activeWork.src} alt={activeWork.alt} />
                      )}
                    </div>
                    <div className="dossier-visual-bar">
                      <span className="mono-meta mono-meta--light">
                        {modalXray ? 'STRUCTURAL SCHEMATIC' : 'ARCHITECTURAL RENDER'}
                      </span>
                      <button
                        type="button"
                        className="dossier-xray-toggle"
                        onClick={() => setModalXray((v) => !v)}
                      >
                        {modalXray ? 'SHOW PHOTO' : 'VIEW SCHEMATIC'}
                      </button>
                    </div>
                  </div>

                  <div className="dossier-modal-info">
                    <span className="metric-pill">{activeWork.metric}</span>
                    <h2 id="dossier-modal-title" className="dossier-modal-title">
                      {activeWork.title}
                    </h2>
                    <p className="dossier-modal-tagline">{activeWork.tagline}</p>

                    <div className="dossier-spec-row">
                      <span className="mono-meta mono-meta--light">ROLE</span>
                      <span>{activeWork.role}</span>
                    </div>

                    <div className="dossier-detail-grid">
                      <div>
                        <span className="mono-meta mono-meta--light">CHALLENGE</span>
                        <p className="dossier-modal-summary">{activeWork.challenge}</p>
                      </div>
                      <div>
                        <span className="mono-meta mono-meta--light">MEASURED OUTCOME</span>
                        <p className="dossier-modal-summary">{activeWork.outcome}</p>
                      </div>
                    </div>

                    <div className="dossier-stack-wrap">
                      <span className="mono-meta mono-meta--light">TECHNICAL STACK</span>
                      <div className="dossier-chips">
                        {activeWork.stack.split('/').map((chip) => (
                          <span key={chip.trim()} className="dossier-chip">
                            {chip.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="dossier-modal-actions">
                      <a
                        href={activeWork.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="dossier-live-cta"
                      >
                        <span>OPEN LIVE CASE FILE</span>
                        <span className="dossier-live-arrow" aria-hidden="true">↗</span>
                      </a>

                      {visible.length > 1 && (
                        <div className="dossier-pager">
                          <button type="button" onClick={() => stepModal(-1)} aria-label="Previous case file">
                            ← PREV
                          </button>
                          <button type="button" onClick={() => stepModal(1)} aria-label="Next case file">
                            NEXT →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
