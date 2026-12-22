import { useState } from 'react';
import { DraftingScratchpad, StudioPassCard } from '../components/ContactStudioCard';
import { Magnet } from '../components/reactbits/Magnet';
import { StarburstGlyph } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';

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

        {/* BALANCED GOLDEN-RATIO TWIN CARDS (EQUAL HEIGHT: LIGHT DISPATCH × DARK 3D STUDIO PASS) */}
        <div className="contact-bento-row" data-reveal="hero">
          <div className="contact-mail-card">
            <div className="contact-mail-card-top">
              <span className="micro-label">01 / DIRECT INQUIRIES</span>
              <span className="contact-avail-tag">RESPONSE &lt; 24H</span>
            </div>

            <div className="contact-mail-card-mid">
              <button
                type="button"
                className={`contact-mega-email ${copiedEmail ? 'is-copied' : ''}`}
                onClick={copyEmail}
                aria-label="Copy email address godliftmailbox@gmail.com"
              >
                <span className="contact-mega-email-text">godliftmailbox@gmail.com</span>
                <span className="contact-copy-pill">
                  {copiedEmail ? 'COPIED TO CLIPBOARD ✓' : 'CLICK ADDRESS TO COPY'}
                </span>
              </button>
              <p className="contact-mail-note">
                Available for civil × software engineering roles, computational BIM tooling, and
                select interactive web commissions.
              </p>
            </div>

            <div className="contact-mail-card-foot">
              <Magnet padding={36} magnetStrength={4} maxOffset={7}>
                <a href="mailto:godliftmailbox@gmail.com" className="pill-btn pill-btn--forest">
                  <span>OPEN MAIL APP</span>
                  <span className="pill-arrow pill-arrow--pink" aria-hidden="true">↗</span>
                </a>
              </Magnet>
              <span className="mono-meta">MAKASSAR · GMT+8 · CIVIL × SWE</span>
            </div>
          </div>

          <aside className="contact-right-col" aria-label="Studio status pass">
            <StudioPassCard />
          </aside>
        </div>

        {/* FULL-WIDTH INTERACTIVE STUDIO SCRATCHPAD (CLOSING CENTERPIECE ABOVE FOOTER) */}
        <div className="contact-scratchpad-band" data-reveal>
          <DraftingScratchpad />
        </div>
      </div>
    </section>
  );
}
