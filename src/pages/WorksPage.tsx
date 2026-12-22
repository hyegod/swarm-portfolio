import { useState } from 'react';
import { BlueprintSvg } from '../components/BlueprintSvg';
import { TextReveal } from '../components/TextReveal';
import { WORKS, WorkCategory } from '../data/portfolio';

const FILTERS: { id: 'all' | WorkCategory; label: string }[] = [
  { id: 'all', label: 'All 04' },
  { id: 'structural', label: 'Structural & WebGL' },
  { id: 'gis', label: 'Software & GIS' },
  { id: 'bim', label: 'Computational BIM' },
  { id: 'parametric', label: 'Civil × Software' },
];

export function WorksPage() {
  const [filter, setFilter] = useState<'all' | WorkCategory>('all');
  const [view, setView] = useState<'visual' | 'index'>('visual');

  const visible = filter === 'all' ? WORKS : WORKS.filter((w) => w.cat === filter);

  return (
    <section className="works works--full" data-section="works-page" aria-labelledby="works-page-heading">
      <div className="container works-inner">
        <div className="works-header">
          <TextReveal as="h1" id="works-page-heading" hero className="editorial-display">
            SELECTED WORKS
          </TextReveal>
          <div className="view-switch" role="group" aria-label="Switch works layout" data-reveal="hero">
            <button type="button" className="view-btn" aria-pressed={view === 'visual'} onClick={() => setView('visual')}>
              Visual
            </button>
            <span aria-hidden="true">/</span>
            <button type="button" className="view-btn" aria-pressed={view === 'index'} onClick={() => setView('index')}>
              Index
            </button>
          </div>
        </div>

        <div className="works-filters" role="group" aria-label="Filter case studies" data-reveal="hero">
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

        {view === 'visual' ? (
          <div className="works-visual-grid">
            {visible.map((item, idx) => (
              <article key={item.doc} className={`plate ${idx % 2 === 1 ? 'plate--drop' : ''}`} data-reveal>
                <div className="plate-meta-top">
                  <span className="mono-meta">{item.doc} · {item.catLabel}</span>
                  <span className="metric-pill">{item.metric}</span>
                </div>
                <div className={`plate-frame plate-frame--${item.ratio}`}>
                  <BlueprintSvg id={item.blueprintId} />
                </div>
                <div className="plate-head">
                  <h2>{item.title}</h2>
                  <span className="mono-meta">{item.year}</span>
                </div>
                <p className="plate-desc">{item.tagline}</p>
                <details className="plate-details">
                  <summary>Case dossier</summary>
                  <div className="plate-details-body">
                    <p>{item.summary}</p>
                    <p className="mono-stack">{item.stack}</p>
                    <a href={item.liveUrl} target="_blank" rel="noreferrer" className="plate-link">
                      Open live case file ↗
                    </a>
                  </div>
                </details>
              </article>
            ))}
          </div>
        ) : (
          <div className="works-index">
            {visible.map((item) => (
              <a key={item.doc} className="index-row" href={item.liveUrl} target="_blank" rel="noreferrer">
                <span className="mono-meta">{item.doc}</span>
                <strong>{item.title}</strong>
                <span className="index-metric">{item.metric}</span>
                <span className="mono-meta">{item.year}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
