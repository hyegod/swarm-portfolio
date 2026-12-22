import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TextReveal } from '../components/TextReveal';
import { SKILLS, SkillCategory } from '../data/portfolio';

const CAP_FILTERS: { id: 'all' | SkillCategory; label: string }[] = [
  { id: 'all', label: 'All 15' },
  { id: 'civil', label: 'Civil & Structural' },
  { id: 'software', label: 'Software' },
  { id: 'computational', label: '3D & BIM' },
];

export function DisciplinesPage() {
  const [filter, setFilter] = useState<'all' | SkillCategory>('all');
  const visible = filter === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === filter);

  return (
    <section className="capabilities page-hero" data-section="disciplines-page" aria-labelledby="cap-heading">
      <div className="container">
        <div className="cap-split-title">
          <TextReveal as="h1" id="cap-heading" hero className="editorial-display cap-left">
            TECHNICAL
          </TextReveal>
          <TextReveal as="p" hero delay={0.12} ariaHidden className="editorial-display cap-right display-word--olive">
            CAPABILITIES
          </TextReveal>
        </div>

        <div className="cap-body-grid">
          <div className="sticky-col" data-reveal="hero">
            <span className="micro-label">Disciplines</span>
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
            {visible.map((skill) => (
              <div key={skill.name} className="skill-row" data-category={skill.cat} data-reveal>
                <strong>{skill.name}</strong>
                <span>{skill.tools}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="page-next" data-reveal>
          <Link to="/works" className="text-arrow-link">See them applied in case files →</Link>
        </div>
      </div>
    </section>
  );
}
