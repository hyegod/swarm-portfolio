import { useMemo, useState } from 'react';
import { ContactStudioCard } from '../components/ContactStudioCard';
import { Magnet } from '../components/reactbits/Magnet';
import { StarburstGlyph } from '../components/SvgMarks';
import { TextReveal } from '../components/TextReveal';
import { SOCIALS } from '../data/portfolio';

const SCOPE_OPTIONS = [
  { id: 'fullstack', label: 'Full-Stack Web' },
  { id: 'webgl', label: '3D / WebGL2 Motion' },
  { id: 'bim', label: 'BIM / Revit / ETABS' },
  { id: 'mobile', label: 'Mobile (Flutter / RN)' },
  { id: 'role', label: 'Engineering Role' },
] as const;

const TIMELINE_OPTIONS = [
  { id: 'sprint', label: '2–4 Wks Sprint' },
  { id: 'quarter', label: '1–3 Mos Build' },
  { id: 'fulltime', label: 'Full-Time / Contract' },
  { id: 'chat', label: 'Quick Intro' },
] as const;

const SOCIAL_HANDLES: Record<string, { handle: string; note: string }> = {
  GitHub: { handle: '@hyegod', note: 'Open source, Revit/ETABS tools & web repos' },
  LinkedIn: { handle: 'in/godlift-farrelio', note: 'Experience, civil × SWE milestones & roles' },
  Instagram: { handle: '@godliftfarrelio', note: 'Photography, motion studies & visual journal' },
};

export function ContactPage() {
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['Full-Stack Web']);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[0].label);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });

  const toggleScope = (label: string) => {
    setSelectedScopes((prev) =>
      prev.includes(label)
        ? prev.length > 1
          ? prev.filter((item) => item !== label)
          : prev
        : [...prev, label]
    );
  };

  const composedBrief = useMemo(() => {
    const scopeLine = selectedScopes.join(' + ');
    const sender = name.trim() || '[Your Name]';
    const reply = email.trim() || '[Your Email]';
    const body =
      brief.trim() ||
      'Hi Godlift, I would love to discuss a collaboration / opportunity with you.';
    return `Scope: ${scopeLine}\nTimeline: ${timeline}\nFrom: ${sender} (${reply})\n\n${body}`;
  }, [selectedScopes, timeline, name, email, brief]);

  const mailtoHref = useMemo(() => {
    const subject = `[GODDEV] ${selectedScopes.slice(0, 2).join(' × ')} — ${timeline}`;
    return `mailto:godliftmailbox@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composedBrief)}`;
  }, [selectedScopes, timeline, composedBrief]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('godliftmailbox@gmail.com');
    } catch {
      /* fallback noop */
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(`To: godliftmailbox@gmail.com\n\n${composedBrief}`);
    } catch {
      /* fallback noop */
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2200);
  };

  const handleDispatch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDispatched(true);
    window.location.href = mailtoHref;
    window.setTimeout(() => setDispatched(false), 3200);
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
        {/* TOP TELEMETRY BAR + MONUMENTAL HEADLINE */}
        <div className="contact-top-strip" data-reveal="hero">
          <span className="contact-kicker">
            <StarburstGlyph className="contact-kicker-star" />
            <span>05 / DISPATCH DESK · OPEN FOR 2026 ROLES &amp; COMMISSIONS</span>
          </span>
          <span className="contact-xy-readout" aria-hidden="true">
            DATUM X:{String(coords.x).padStart(2, '0')} · Y:{String(coords.y).padStart(2, '0')}
          </span>
        </div>

        <div className="contact-head-row">
          <TextReveal as="h1" id="contact-heading" hero className="editorial-display contact-display">
            BUILD SOMETHING SOLID.
          </TextReveal>
          <p className="contact-intro-copy" data-reveal="hero">
            Pick your scope below to compose a structured brief in seconds — launch straight into your
            mail client, copy the spec, or leave a quick sketch on the studio pad.
          </p>
        </div>

        {/* MAIN 2-COLUMN INTERACTIVE DISPATCH STUDIO */}
        <div className="contact-studio-grid">
          {/* LEFT: INTERACTIVE BRIEF COMPOSER */}
          <form className="brief-composer" onSubmit={handleDispatch} data-reveal="hero">
            <div className="brief-step">
              <div className="brief-step-head">
                <span className="mono-num">01</span>
                <span className="micro-label">SELECT SCOPE (MULTI-SELECT)</span>
              </div>
              <div className="brief-chip-grid" role="group" aria-label="Project scope">
                {SCOPE_OPTIONS.map((opt) => {
                  const active = selectedScopes.includes(opt.label);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`brief-chip ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleScope(opt.label)}
                    >
                      <span className="brief-chip-dot" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="brief-step">
              <div className="brief-step-head">
                <span className="mono-num">02</span>
                <span className="micro-label">TARGET TIMELINE</span>
              </div>
              <div className="brief-timeline-row" role="radiogroup" aria-label="Target timeline">
                {TIMELINE_OPTIONS.map((opt) => {
                  const active = timeline === opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`brief-seg-btn ${active ? 'is-active' : ''}`}
                      onClick={() => setTimeline(opt.label)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="brief-step">
              <div className="brief-step-head">
                <span className="mono-num">03</span>
                <span className="micro-label">YOUR DETAILS &amp; BRIEF</span>
              </div>
              <div className="brief-inputs-row">
                <label className="brief-field">
                  <span className="brief-field-label">NAME</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera / Studio"
                    autoComplete="name"
                  />
                </label>
                <label className="brief-field">
                  <span className="brief-field-label">EMAIL</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                  />
                </label>
              </div>
              <label className="brief-field brief-field--full">
                <span className="brief-field-label">LOAD SPEC / MESSAGE</span>
                <textarea
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Tell me what we are building — product goals, structural tools, or engineering role..."
                />
              </label>
            </div>

            {/* LIVE STRUCTURED PACKET PREVIEW */}
            <div className="brief-preview" aria-live="polite">
              <div className="brief-preview-bar">
                <span className="brief-preview-dot" aria-hidden="true" />
                <span>LIVE DISPATCH PACKET · {selectedScopes.length} MODULE{selectedScopes.length > 1 ? 'S' : ''}</span>
              </div>
              <pre className="brief-preview-code">{composedBrief}</pre>
            </div>

            <div className="brief-actions">
              <Magnet padding={38} magnetStrength={4} maxOffset={8}>
                <button type="submit" className={`pill-btn pill-btn--forest brief-submit ${dispatched ? 'is-sent' : ''}`}>
                  <span>{dispatched ? 'MAIL CLIENT LAUNCHED' : 'DISPATCH VIA EMAIL'}</span>
                  <span className="pill-arrow pill-arrow--pink" aria-hidden="true">
                    {dispatched ? '✓' : '↗'}
                  </span>
                </button>
              </Magnet>

              <button type="button" className="brief-copy-spec" onClick={copyBrief}>
                {copiedBrief ? 'BRIEF COPIED TO CLIPBOARD ✓' : 'COPY FULL BRIEF'}
              </button>
            </div>
          </form>

          {/* RIGHT: 3D STUDIO PASS + INTERACTIVE DRAFTING PAD */}
          <ContactStudioCard copied={copiedEmail} onCopyEmail={copyEmail} />
        </div>

        {/* FULL-WIDTH HOVER-WIPE SOCIAL CHANNEL LEDGER */}
        <div className="contact-channels" data-reveal>
          <div className="contact-channels-head">
            <span className="micro-label">DIRECT CHANNELS</span>
            <span className="mono-meta">RESPONSE NORMALLY &lt; 24H · WITA (GMT+8)</span>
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
            <button type="button" className="channel-row channel-row--btn" onClick={copyEmail}>
              <span className="channel-num">04</span>
              <strong className="channel-name">DIRECT EMAIL</strong>
              <span className="channel-note">Click anywhere on this row to copy address immediately</span>
              <span className="channel-handle">
                {copiedEmail ? 'COPIED ✓' : 'godliftmailbox@gmail.com'}
              </span>
              <span className="channel-arrow" aria-hidden="true">{copiedEmail ? '✓' : '⌘'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
