import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { HomeAboutHorizontal } from '../components/HomeAboutHorizontal';
import { HomeDisciplinesStage } from '../components/HomeDisciplinesStage';
import { HomeWorksShowcase } from '../components/HomeWorksShowcase';
import { KineticStatementStage } from '../components/KineticStatementStage';
import { SignatureSvg } from '../components/SignatureSvg';
import { OrbitalSealSvg } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';
import { Magnet } from '../components/reactbits/Magnet';

const WorksToDisciplinesBridge = lazy(() =>
  import('../components/WorksToDisciplinesBridge').then((m) => ({
    default: m.WorksToDisciplinesBridge,
  }))
);

const KineticManifestoTheatre = lazy(() =>
  import('../components/KineticManifestoTheatre').then((m) => ({
    default: m.KineticManifestoTheatre,
  }))
);

const KineticClosingStage = lazy(() =>
  import('../components/KineticClosingStage').then((m) => ({
    default: m.KineticClosingStage,
  }))
);

export function HomePage() {
  return (
    <>
      {/* 01. HERO — Kept intact + orbiting engineering seal */}
      <section className="hero" id="top" data-section="hero" aria-label="Introduction">
        <div className="hero-canvas">
          <div className="hero-row hero-row--top" aria-hidden="true">
            <TextReveal as="span" hero duration={1.55} delay={0.1} stagger={0.05} className="display-word display-word--olive">
              STRUCTURAL
            </TextReveal>
          </div>

          <div className="hero-row hero-row--mid" aria-hidden="true">
            <TextReveal as="span" hero duration={1.5} delay={0.28} className="display-word display-word--olive">
              RIGOR
            </TextReveal>
          </div>

          <div className="hero-row hero-row--bottom" aria-hidden="true">
            <TextReveal as="span" hero duration={1.5} delay={0.4} className="display-word display-word--olive hero-word-bim">
              BIM &amp;
            </TextReveal>
            <TextReveal as="span" hero duration={1.5} delay={0.5} className="display-word display-word--olive hero-word-code">
              CODE
            </TextReveal>
          </div>

          <div className="hero-manifesto" data-reveal="hero">
            <h1 className="visually-hidden">Godlift Farrelio — Civil Engineering &amp; Full-Stack Software Portfolio</h1>
            <p className="hero-mag-copy">
              &ldquo;THIS PORTFOLIO IS THE CULMINATION OF CIVIL ENGINEERING RIGOR AND FULL-STACK SOFTWARE CRAFT,&rdquo;
              GODLIFT FARRELIO BUILDS FROM MAKASSAR. TURNING SEISMIC LOAD PATHS, BIM MODELS, AND GEOSPATIAL DATA INTO
              FAST 60 FPS WEB, MOBILE, AND 3D SYSTEMS.
            </p>
            <div className="hero-mag-actions">
              <Magnet padding={36} magnetStrength={4} maxOffset={7}>
                <Link to="/works" className="hero-inline-cta">EXPLORE WORKS ↗</Link>
              </Magnet>
              <Magnet padding={36} magnetStrength={4} maxOffset={7}>
                <Link to="/about" className="hero-inline-cta hero-inline-cta--muted">ABOUT ↗</Link>
              </Magnet>
            </div>
          </div>

          <div className="hero-stamp hero-stamp--far" data-reveal="hero">
            <svg className="meta-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M32 4 L38.5 25.5 L60 32 L38.5 38.5 L32 60 L25.5 38.5 L4 32 L25.5 25.5 Z" fill="#23332E" />
              <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-30 32 32)" stroke="#23332E" strokeWidth="2" />
            </svg>
            <p className="mono-meta hero-stamp-ink">MKS.<br />EST. 2021</p>
          </div>

          <div className="hero-stamp hero-stamp--inner" data-reveal="hero">
            <p className="mono-meta hero-stamp-ink">MKS.<br />EST. 2021</p>
            <p className="mono-meta hero-stamp-ink">CIVIL × SWE<br />05°08&apos;S · 119°25&apos;E</p>
          </div>

          <div className="hero-stamp hero-stamp--idx" data-reveal="hero">
            <p className="mono-meta hero-index">01 / 05</p>
          </div>

          <div className="hero-stamp hero-stamp--org" data-reveal="hero">
            <p className="mono-meta hero-stamp-ink">BOSOWA UNIV.<br />EX-LINY JAYA</p>
          </div>

          <Link to="/contact" className="hero-seal-link" aria-label="Available for work — go to contact" data-reveal="hero">
            <OrbitalSealSvg />
          </Link>

          <div className="hero-portrait-wrap" id="hero-portrait">
            <img
              className="portrait-img portrait-img--color"
              src="/assets/me-cutout.png"
              alt="Illustrated portrait of Godlift Farrelio in a cream cable-knit sweater"
              width={900}
              height={900}
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <SignatureSvg variant="hero" />
        </div>
      </section>

      {/* 02. PMV KINETIC STATEMENT STAGE — Live RidgeParallax expands directly from framed aperture */}
      <KineticStatementStage />

      {/* 03. ABOUT — Horizontal storyboard whose pink button circle morphs directly into Works */}
      <HomeAboutHorizontal />

      {/* 04. SELECTED WORKS — 3D Folder Gate + 4 monumental monograph spreads */}
      <HomeWorksShowcase />

      {/* PMV Diagonal Camera Aperture Bridge (Works -> Disciplines 3D Fan Deck) */}
      <Suspense fallback={null}>
        <WorksToDisciplinesBridge />
      </Suspense>

      {/* 05. DISCIPLINES — 3D fanned card deck unfolding directly into 5 full-bleed columns */}
      <HomeDisciplinesStage />

      {/* 06. REVERSE-FLIP MANIFESTO THEATRE — Spotlight zoom, 16% dimming, SVG glyph theme-flood & 3D iso props */}
      <Suspense fallback={null}>
        <KineticManifestoTheatre />
      </Suspense>

      {/* 07. PMV KINETIC CLOSING BRIDGE — Lit EXTRAORDINARY pill morphs directly into Flame Footer */}
      <Suspense fallback={null}>
        <KineticClosingStage />
      </Suspense>
    </>
  );
}
