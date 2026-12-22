import { lazy, Suspense } from 'react';
import { HeroInteractiveStage } from '../components/HeroInteractiveStage';
import { HomeAboutHorizontal } from '../components/HomeAboutHorizontal';
import { HomeDisciplinesStage } from '../components/HomeDisciplinesStage';
import { HomeWorksShowcase } from '../components/HomeWorksShowcase';
import { KineticManifestoTheatre } from '../components/KineticManifestoTheatre';
import { KineticStatementStage } from '../components/KineticStatementStage';
import { WorksToDisciplinesBridge } from '../components/WorksToDisciplinesBridge';

const KineticClosingStage = lazy(() =>
  import('../components/KineticClosingStage').then((m) => ({
    default: m.KineticClosingStage,
  }))
);

export function HomePage() {
  return (
    <>
      {/* 01. HERO — Identical lookbook poster layout upgraded with live Pencil-Sketch X-Ray Loupe, 4-plane parallax & magnetic letters */}
      <HeroInteractiveStage />

      {/* 02. PMV KINETIC STATEMENT STAGE — Live RidgeParallax expands directly from framed aperture */}
      <KineticStatementStage />

      {/* 03. ABOUT — Introduce the engineer first: continuous horizontal storyboard whose Starburst blooms into Manifesto */}
      <HomeAboutHorizontal />

      {/* 04. REVERSE-FLIP MANIFESTO THEATRE — Spotlight zoom, 16% dimming, SVG glyph theme-flood & 3D iso props */}
      <KineticManifestoTheatre />

      {/* 05. SELECTED WORKS — Proof after story: 3D Folder Gate + 4 monumental monograph spreads */}
      <HomeWorksShowcase />

      {/* 06. PMV Diagonal Camera Aperture Bridge (Works -> Disciplines 3D Fan Deck) */}
      <WorksToDisciplinesBridge />

      {/* 07. DISCIPLINES — How it's engineered: 3D fanned card deck unfolding into 5 full-bleed columns */}
      <HomeDisciplinesStage />

      {/* 08. PMV KINETIC CLOSING BRIDGE — Lit EXTRAORDINARY pill morphs directly into Flame Footer */}
      <Suspense fallback={null}>
        <KineticClosingStage />
      </Suspense>
    </>
  );
}
