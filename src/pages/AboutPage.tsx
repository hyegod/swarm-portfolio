import { Link } from 'react-router-dom';
import { GroundRules } from '../components/GroundRules';
import { SignatureSvg } from '../components/SignatureSvg';
import { TextReveal } from '../components/TextReveal';
import { CODES_STACK, JOURNEY, MARQUEE_ITEMS } from '../data/portfolio';

export function AboutPage() {
  return (
    <>
      <section className="page-hero" data-section="about-hero" aria-labelledby="about-heading">
        <div className="container about-head-grid">
          <div className="about-label-col" data-reveal="hero">
            <span className="micro-label">About</span>
            <svg className="about-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M32 4 L38.5 25.5 L60 32 L38.5 38.5 L32 60 L25.5 38.5 L4 32 L25.5 25.5 Z" fill="none" stroke="#23332E" strokeWidth="1.5" />
              <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-30 32 32)" stroke="#23332E" strokeWidth="1.5" />
            </svg>
            <p className="mono-meta">Based in Makassar, Indonesia.<br />05°08&apos;S 119°25&apos;E</p>
          </div>
          <TextReveal as="h1" id="about-heading" hero className="editorial-display" stagger={0.03}>
            BETWEEN LOAD PATHS &amp; SOURCE CODE.
          </TextReveal>
        </div>
      </section>

      <section className="about-story-sec" data-section="about-story" aria-label="Biography">
        <div className="container about-story-grid">
          <div data-reveal>
            <span className="micro-label">Intro</span>
          </div>
          <div className="story-col">
            <TextReveal as="p" className="story-lead" stagger={0.015}>
              Godlift Farrelio (GODDEV) works at the intersection of physical structure and digital execution — combining Civil Engineering foundations with full-stack software, computational BIM, and 3D WebGL.
            </TextReveal>
            <TextReveal as="p" className="story-body" stagger={0.01}>
              I started building software in 2021 because I loved turning blank files into fast, reliable tools people actually enjoy using. Later, studying Civil Engineering at Bosowa University pulled me into the physical side of the same obsession: load paths, seismic drift, concrete shells, and terrain shaped in real space.
            </TextReveal>
            <TextReveal as="p" className="story-body" stagger={0.01}>
              GODDEV lives right at that intersection — structure and execution. Strong systems lose clarity when physical engineering, software architecture, and interface design are built in silos.
            </TextReveal>
            <div className="story-signoff" data-reveal>
              <SignatureSvg variant="gf" />
              <span className="mono-meta">Godlift Farrelio · Makassar, Indonesia</span>
            </div>
          </div>
        </div>
      </section>

      <section className="rules-sec" id="rules" data-section="ground-rules" aria-label="Ground rules">
        <div className="container rules-wrap" data-reveal>
          <GroundRules />
        </div>
      </section>

      <section className="codes-sec" data-section="codes" aria-label="Codes and stack">
        <div className="container codes-grid" data-reveal>
          <span className="micro-label">Codes &amp; Stack</span>
          <p className="codes-list">{CODES_STACK.join('  ·  ')}</p>
        </div>
        <div className="marquee" aria-label="Affiliations and core stack">
          <div className="marquee-track">
            {MARQUEE_ITEMS.map((item) => <span key={item}>{item}</span>)}
            {MARQUEE_ITEMS.map((item) => <span key={`dup-${item}`} aria-hidden="true">{item}</span>)}
          </div>
        </div>
      </section>

      {/* Journey lives inside /about */}
      <section className="journey" id="journey" data-section="journey" aria-labelledby="journey-heading">
        <div className="container">
          <div className="journey-head">
            <TextReveal as="h2" id="journey-heading" className="editorial-display">
              JOURNEY
            </TextReveal>
            <span className="journey-range" data-reveal>2021 — 2026</span>
          </div>

          <ol className="timeline">
            {JOURNEY.map((entry, idx) => (
              <li key={entry.role} className={`tl-item ${idx % 2 === 1 ? 'tl-item--b' : ''}`} data-reveal>
                <div className="tl-when">
                  <span className="tl-year">{entry.year}</span>
                  <span className="mono-meta">{entry.track}</span>
                </div>
                <div>
                  <h3>{entry.role}</h3>
                  <span className="micro-label">{entry.org}</span>
                  <p className="tl-note">{entry.note}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="page-next" data-reveal>
            <Link to="/contact" className="text-arrow-link">Build something solid together →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
