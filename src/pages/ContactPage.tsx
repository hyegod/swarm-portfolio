import { useState } from 'react';
import { DraftingScratchpad, useMakassarTelemetry } from '../components/ContactStudioCard';
import { Magnet } from '../components/reactbits/Magnet';
import { SignatureSvg } from '../components/SignatureSvg';
import { StarburstGlyph } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';

export function ContactPage() {
  const telemetry = useMakassarTelemetry();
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
        {/* TOP HAIRLINE TELEMETRY BAR */}
        <div className="contact-top-strip" data-reveal="hero">
          <span className="contact-kicker">
            <StarburstGlyph className="contact-kicker-star" />
            <span>05 / CONTACT · {telemetry.studioMode}</span>
          </span>
          <span className="contact-xy-readout" aria-hidden="true">
            DATUM X:{String(coords.x).padStart(2, '0')} · Y:{String(coords.y).padStart(2, '0')}
          </span>
        </div>

        {/* MONUMENTAL EDITORIAL HEADLINE */}
        <div className="contact-hero-head">
          <TextReveal as="h1" id="contact-heading" hero className="editorial-display contact-display">
            BUILD SOMETHING SOLID.
          </TextReveal>
          <p className="contact-sub-note" data-reveal="hero">
            Open for civil × software engineering roles, computational BIM tooling, and select
            interactive web commissions.
          </p>
        </div>

        {/* ROW 01 — FULL-WIDTH OPEN DIRECT EMAIL BAND (ZERO CARD BOXES) */}
        <div className="contact-email-band" data-reveal="hero">
          <div className="contact-email-left">
            <span className="micro-label">DIRECT INQUIRIES · CLICK ADDRESS TO COPY</span>
            <button
              type="button"
              className={`contact-mega-email ${copiedEmail ? 'is-copied' : ''}`}
              onClick={copyEmail}
              aria-label="Copy email address godliftmailbox@gmail.com"
            >
              <span className="contact-mega-email-text">godliftmailbox@gmail.com</span>
              <span className="contact-copy-pill">
                {copiedEmail ? 'COPIED ✓' : 'COPY'}
              </span>
            </button>
          </div>

          <div className="contact-email-cta">
            <Magnet padding={36} magnetStrength={4} maxOffset={7}>
              <a href="mailto:godliftmailbox@gmail.com" className="pill-btn pill-btn--forest">
                <span>OPEN MAIL APP</span>
                <span className="pill-arrow pill-arrow--pink" aria-hidden="true">↗</span>
              </a>
            </Magnet>
          </div>
        </div>

        {/* ROW 02 — BALANCED 3-COLUMN OPEN SWISS HAIRLINE LEDGER */}
        <div className="contact-ledger-row" data-reveal="hero">
          <div className="contact-ledger-col">
            <span className="micro-label">LOCAL STUDIO TIME</span>
            <div className="contact-clock-value" aria-live="off">
              <span>{telemetry.time}</span>
              <span className="contact-clock-tz">WITA</span>
            </div>
            <span className="mono-meta">{telemetry.diffLabel}</span>
          </div>

          <div className="contact-ledger-col">
            <span className="micro-label">BASE &amp; RESPONSE</span>
            <p className="contact-ledger-main">Makassar, Indonesia</p>
            <span className="mono-meta">05°08&apos;S · 119°25&apos;E · REPLY &lt; 24H</span>
          </div>

          <div className="contact-ledger-col contact-ledger-col--sig">
            <SignatureSvg variant="colophon" />
            <div className="machine-links">
              <a href="https://portfolio-goddev-final.vercel.app/" target="_blank" rel="noreferrer">
                LIVE SITE ↗
              </a>
              <a href="https://portfolio-goddev-final.vercel.app/llms.txt" target="_blank" rel="noreferrer">
                LLMS.TXT
              </a>
              <a href="https://portfolio-goddev-final.vercel.app/llms-full.txt" target="_blank" rel="noreferrer">
                LLMS-FULL
              </a>
              <a href="https://portfolio-goddev-final.vercel.app/index.md" target="_blank" rel="noreferrer">
                INDEX.MD
              </a>
            </div>
          </div>
        </div>

        {/* ROW 03 — OPEN EDGE-TO-EDGE INTERACTIVE DRAFTING SHEET (NO CARD BOX) */}
        <div className="contact-scratchpad-band" data-reveal>
          <DraftingScratchpad />
        </div>
      </div>
    </section>
  );
}
