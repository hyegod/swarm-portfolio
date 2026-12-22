import { useEffect, useState } from 'react';
import { SignatureSvg } from '../components/SignatureSvg';
import { TextReveal } from '../components/TextReveal';
import { SOCIALS } from '../data/portfolio';

export function ContactPage() {
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState('--:--');

  useEffect(() => {
    const tick = () => {
      setClock(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Makassar',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('godliftmailbox@gmail.com');
    } catch {
      /* fallback noop */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="contact page-hero" data-section="contact-page" aria-labelledby="contact-heading">
      <div className="container">
        <TextReveal as="h1" id="contact-heading" hero className="editorial-display">
          BUILD SOMETHING SOLID.
        </TextReveal>

        <div className="contact-spread">
          <div className="contact-main">
            <div className="contact-block" data-reveal="hero">
              <span className="micro-label">New inquiries</span>
              <div className="email-copy-row">
                <a href="mailto:godliftmailbox@gmail.com" className="email-big">
                  godliftmailbox@gmail.com
                </a>
                <button type="button" className="copy-btn" onClick={copyEmail}>
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="contact-block" data-reveal>
              <span className="micro-label">Social</span>
              <div className="social-links">
                {SOCIALS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="contact-block" data-reveal>
              <span className="micro-label">Location &amp; local time</span>
              <p className="contact-loc">Makassar, Indonesia · {clock} WITA</p>
              <p className="mono-meta">Open for engineering &amp; software roles.</p>
            </div>
          </div>

          <aside className="contact-colophon" data-reveal aria-label="Colophon">
            <SignatureSvg variant="colophon" />
            <div className="machine-links">
              <a href="https://portfolio-goddev-final.vercel.app/" target="_blank" rel="noreferrer">Live Site ↗</a>
              <a href="https://portfolio-goddev-final.vercel.app/llms.txt" target="_blank" rel="noreferrer">LLMS.TXT</a>
              <a href="https://portfolio-goddev-final.vercel.app/llms-full.txt" target="_blank" rel="noreferrer">LLMS-FULL.TXT</a>
              <a href="https://portfolio-goddev-final.vercel.app/index.md" target="_blank" rel="noreferrer">INDEX.MD</a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
