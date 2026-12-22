import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TextReveal } from '../components/TextReveal';
import {
  ABOUT_METRICS,
  DISCIPLINE_PILLARS,
  MARQUEE_ITEMS,
  METHODOLOGY_STEPS,
  SKILLS,
  type SkillCategory,
} from '../data/portfolio';

const CAP_FILTERS: { id: 'all' | SkillCategory; label: string }[] = [
  { id: 'all', label: 'All 15' },
  { id: 'civil', label: 'Civil & Structural (05)' },
  { id: 'software', label: 'Software (05)' },
  { id: 'computational', label: '3D & BIM (05)' },
];

const TRACK_LABELS: Record<SkillCategory, string> = {
  civil: 'CIVIL',
  software: 'SOFTWARE',
  computational: '3D × BIM',
};

export function DisciplinesPage() {
  const [filter, setFilter] = useState<'all' | SkillCategory>('all');
  const [activePillar, setActivePillar] = useState<string>('01');
  const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);

  const visible = filter === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === filter);
  const focusedPillar = hoveredPillar ?? activePillar;

  return (
    <>
      {/* 01. CONSISTENT 3.5fr : 8.5fr EDITORIAL HERO (MATCHES /about) */}
      <section className="page-hero" data-section="disciplines-hero" aria-labelledby="cap-heading">
        <div className="container about-head-grid">
          <div className="about-label-col" data-reveal="hero">
            <span className="micro-label">Disciplines</span>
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
              03 Core Tracks · 15 Capabilities
              <br />
              Civil × Software × 3D
            </p>
          </div>

          <TextReveal as="h1" id="cap-heading" hero className="editorial-display" stagger={0.03}>
            STRUCTURAL RIGOR. SOFTWARE VELOCITY.
          </TextReveal>
        </div>
      </section>

      {/* 02. EDITORIAL PRACTICE OVERVIEW + OPEN 4-COLUMN FIGURES */}
      <section className="about-story-sec" data-section="disciplines-practice" aria-label="Practice overview">
        <div className="container about-story-grid">
          <div data-reveal>
            <span className="micro-label">Practice</span>
          </div>
          <div className="practice-col">
            <TextReveal as="p" className="story-lead" stagger={0.015}>
              Every discipline here exists to close the gap between physical engineering reality and
              high-speed digital execution — uniting building codes, BIM automation, full-stack
              systems, and 60 FPS WebGL2 craft.
            </TextReveal>
            <TextReveal as="p" className="story-body" stagger={0.01}>
              Instead of handing static spreadsheets across disconnected teams, I build across both
              sides of the table: verifying lateral drift in ETABS, wiring Revit/Python automation,
              and shipping clean web or mobile interfaces directly to end users.
            </TextReveal>

            <div className="open-metrics-strip" data-reveal>
              {ABOUT_METRICS.map((m) => (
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

      {/* 03. INTERACTIVE 05 CORE PILLARS SPOTLIGHT (OPEN HAIRLINE ACCORDION) */}
      <section className="pillars-sec" data-section="disciplines-pillars" aria-labelledby="pillars-heading">
        <div className="container about-story-grid">
          <div className="pillars-left-col" data-reveal>
            <span id="pillars-heading" className="micro-label">05 Core Pillars</span>
            <p className="mono-meta">Hover or select any domain to inspect deliverables &amp; tolerances.</p>
          </div>

          <div
            className={`pillars-list ${hoveredPillar ? 'is-hovering' : ''}`}
            onMouseLeave={() => setHoveredPillar(null)}
            data-reveal
          >
            {DISCIPLINE_PILLARS.map((pillar) => {
              const isOpen = focusedPillar === pillar.num;
              return (
                <div
                  key={pillar.num}
                  className={`pillar-row ${isOpen ? 'is-open' : ''}`}
                  onMouseEnter={() => {
                    setHoveredPillar(pillar.num);
                    setActivePillar(pillar.num);
                  }}
                >
                  <button
                    type="button"
                    className="pillar-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setActivePillar(pillar.num)}
                  >
                    <span className="pillar-num">{pillar.num}</span>
                    <span className="pillar-slash" aria-hidden="true">/</span>
                    <span className="pillar-title">{pillar.title}</span>
                    <span className="pillar-track-tag">{TRACK_LABELS[pillar.track]}</span>
                  </button>

                  {isOpen && (
                    <div className="pillar-drawer">
                      <p className="pillar-lead">{pillar.lead}</p>
                      <div className="pillar-specs">
                        <div>
                          <span className="micro-label">Deliverables</span>
                          <p className="pillar-spec-val">{pillar.deliverables}</p>
                        </div>
                        <div>
                          <span className="micro-label">Governing Standard</span>
                          <p className="pillar-spec-val pillar-spec-val--mono">{pillar.tolerance}</p>
                        </div>
                        <div className="pillar-spec-cta">
                          <Link to="/works" className="plate-link">
                            Applied in {pillar.linkedDoc} ↗
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04. INTERACTIVE 15-CAPABILITY MATRIX LEDGER */}
      <section className="capabilities" data-section="disciplines-matrix" aria-labelledby="matrix-heading">
        <div className="container cap-body-grid">
          <div className="sticky-col" data-reveal>
            <span id="matrix-heading" className="micro-label">Capability Matrix</span>
            <p className="mono-meta cap-count-meta">
              SHOWING {String(visible.length).padStart(2, '0')} / {String(SKILLS.length).padStart(2, '0')}
            </p>
            <div className="cap-filters" role="group" aria-label="Filter disciplines">
              {CAP_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="cap-tab"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="skill-ledger" id="matrix-grid">
            {visible.map((skill, idx) => (
              <div key={skill.name} className="skill-row" data-category={skill.cat} data-reveal>
                <div className="skill-row-left">
                  <span className="skill-idx">{String(idx + 1).padStart(2, '0')}</span>
                  <strong>{skill.name}</strong>
                </div>
                <div className="skill-row-right">
                  <span className="skill-track-pill">{TRACK_LABELS[skill.cat]}</span>
                  <span className="skill-tools">{skill.tools}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FULL-BLEED STACK MARQUEE (MATCHES /about) */}
        <div className="marquee" aria-label="Core engineering stack">
          <div className="marquee-track">
            {MARQUEE_ITEMS.map((item) => (
              <span key={item}>{item}</span>
            ))}
            {MARQUEE_ITEMS.map((item) => (
              <span key={`dup-${item}`} aria-hidden="true">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 05. ALTERNATING --surface METHODOLOGY TIMELINE (MATCHES /about JOURNEY) */}
      <section className="journey" data-section="disciplines-methodology" aria-labelledby="method-heading">
        <div className="container">
          <div className="journey-head">
            <TextReveal as="h2" id="method-heading" className="editorial-display">
              METHODOLOGY
            </TextReveal>
            <span className="journey-range" data-reveal>01 — 04</span>
          </div>

          <ol className="timeline">
            {METHODOLOGY_STEPS.map((step, idx) => (
              <li key={step.num} className={`tl-item ${idx % 2 === 1 ? 'tl-item--b' : ''}`} data-reveal>
                <div className="tl-when">
                  <span className="tl-year">{step.num}</span>
                  <span className="mono-meta">{step.phase}</span>
                </div>
                <div>
                  <h3>{step.title}</h3>
                  <span className="micro-label">{step.scope}</span>
                  <p className="tl-note">{step.note}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="page-next page-next--dual" data-reveal>
            <Link to="/works" className="text-arrow-link">See capabilities applied in works →</Link>
            <Link to="/contact" className="text-arrow-link text-arrow-link--muted">Start a project →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
