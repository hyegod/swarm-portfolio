import { useState } from 'react';
import { DraftingScratchpad, StudioPassCard } from '../components/ContactStudioCard';
import { Magnet } from '../components/reactbits/Magnet';
import { StarburstGlyph } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';
import { SOCIALS } from '../data/portfolio';

const SOCIAL_HANDLES: Record<string, { handle: string; note: string }> = {
  GitHub: { handle: '@hyegod', note: 'Open source, Revit/ETABS tools & web repos' },
  LinkedIn: { handle: 'in/godlift-farrelio', note: 'Experience, civil × SWE milestones & roles' },
  Instagram: { handle: '@godliftfarrelio', note: 'Photography, motion studies & visual journal' },
};

export function ContactPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('godliftmailbox@gmail.com');
    } catch {
      /* fallback noop */
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleStageMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: Math.round(((e.clientX - r.left) / r.width) * 100),
      y: Math.round(((e.clientY - r.top) / r.height) * 100),
    });
  };

  return (
    <section
      className="contact page-hero"
      data-section="contact-page"
      aria-labelledby="contact-heading"
      onPointerMove={handleStageMove}
    >
      <div className="container">
        {/* QUIET TELEMETRY BAR */}
        <div className="contact-top-strip" data-reveal="hero">
          <span className="contact-kicker">
            <StarburstGlyph className="contact-kicker-star" />
            <span>05 / CONTACT · OPEN FOR ROLES &amp; COMMISSIONS</span>
          </span>
          <span className="contact-xy-readout" aria-hidden="true">
            X:{String(coords.x).padStart(2, '0')} · Y:{String(coords.y).padStart(2, '0')}
          </span>
        </div>

        {/* MONUMENTAL HEADLINE */}
        <TextReveal as="h1" id="contact-heading" hero className="editorial-display contact-display">
          BUILD SOMETHING SOLID.
        </TextReveal>

        {/* CLEAN 2-COLUMN FOCAL STAGE: EMAIL LEFT + 3D STUDIO PASS RIGHT */}
        <div className="contact-clean-grid">
          <div className="contact-left-col" data-reveal="hero">
            <div className="contact-mail-hero">
              <span className="micro-label">DIRECT INQUIRIES</span>
              <button
                type="button"
                className={`contact-mega-email ${copiedEmail ? 'is-copied' : ''}`}
                onClick={copyEmail}
                aria-label="Copy email address godliftmailbox@gmail.com"
              >
                <span className="contact-mega-email-text">godliftmailbox@gmail.com</span>
                <span className="contact-copy-pill">
                  {copiedEmail ? 'COPIED ✓' : 'CLICK TO COPY'}
                </span>
              </button>

              <div className="contact-quick-actions">
                <Magnet padding={36} magnetStrength={4} maxOffset={7}>
                  <a href="mailto:godliftmailbox@gmail.com" className="pill-btn pill-btn--forest">
                    <span>OPEN MAIL APP</span>
                    <span className="pill-arrow pill-arrow--pink" aria-hidden="true">↗</span>
                  </a>
                </Magnet>
                <span className="mono-meta">RESPONSE &lt; 24H · MAKASSAR (GMT+8)</span>
              </div>
            </div>
          </div>

          <aside className="contact-right-col" data-reveal="hero" aria-label="Studio status pass">
            <StudioPassCard />
          </aside>
        </div>

        {/* FULL-WIDTH INTERACTIVE STUDIO SCRATCHPAD */}
        <div className="contact-scratchpad-band" data-reveal>
          <DraftingScratchpad />
        </div>

        {/* CLEAN FULL-WIDTH HOVER-WIPE CHANNELS */}
        <div className="contact-channels" data-reveal>
          <div className="contact-channels-head">
            <span className="micro-label">ELSEWHERE</span>
          </div>

          <div className="channel-ledger">
            {SOCIALS.map((s, idx) => {
              const meta = SOCIAL_HANDLES[s.label] ?? { handle: s.label, note: '' };
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="channel-row"
                >
                  <span className="channel-num">0{idx + 1}</span>
                  <strong className="channel-name">{s.label.toUpperCase()}</strong>
                  <span className="channel-note">{meta.note}</span>
                  <span className="channel-handle">{meta.handle}</span>
                  <span className="channel-arrow" aria-hidden="true">↗</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
