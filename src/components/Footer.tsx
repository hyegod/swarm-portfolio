import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SOCIALS } from '../data/portfolio';
import { TextReveal } from './TextReveal';
import { Magnet } from './reactbits/Magnet';
import { StarburstGlyph } from './SvgMarks';

const Flame = lazy(() => import('./originkit/ui/flame'));

const EMAIL = 'godliftmailbox@gmail.com';

function formatWita() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [clock, setClock] = useState(formatWita);
  const [copied, setCopied] = useState(false);
  const [flameVisible, setFlameVisible] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatWita()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Only mount Originkit Flame WebGL shader when footer approaches viewport
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      ([entry]) => setFlameVisible(entry.isIntersecting),
      { rootMargin: '450px 0px 450px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer ref={footerRef} className="site-footer" id="footer" data-section="footer">
      {/* Genuine Originkit Flame WebGL shader atmospheric core — reacts live to pointer */}
      <div className="footer-flame-layer" aria-hidden="true">
        {flameVisible ? (
          <Suspense fallback={null}>
            <Flame
              background="#192521"
              baseColor="#68123D"
              accentColor="#E83E8C"
              highlight="#FF94C8"
              speed={42}
              halftone={24}
              hover={125}
              flame={{
                flameHeight: 82,
                flameWidth: 255,
                rise: 215,
                lean: 195,
                intensity: 175,
              }}
              style={{ minWidth: 0, minHeight: 0, width: '100%', height: '100%' }}
            />
          </Suspense>
        ) : null}
        <div className="footer-flame-veil" />
      </div>

      <div className="container footer-foreground">
        {/* Tier 1: Monumental CTA band */}
        <div className="footer-cta-band">
          <div>
            <p className="mono-meta mono-meta--light footer-kicker-row">
              <StarburstGlyph className="footer-kicker-star" />
              <span>OPEN FOR ROLES &amp; COLLABORATION</span>
            </p>
            <TextReveal as="h2" className="footer-cta-title">
              LET'S ENGINEER SOMETHING SOLID.
            </TextReveal>
          </div>
          <div className="footer-cta-actions" data-reveal>
            <Magnet padding={54} magnetStrength={4} maxOffset={10}>
              <Link to="/contact" className="pill-btn pill-btn--pink">
                <span>Start a conversation</span>
                <span className="pill-arrow pill-arrow--forest" aria-hidden="true">→</span>
              </Link>
            </Magnet>
            <button type="button" className="footer-copy-btn" onClick={copyEmail}>
              <span>{EMAIL}</span>
              <span className="footer-copy-state">{copied ? 'Copied ✓' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Tier 2: 4-Column hairline architectural grid */}
        <div className="footer-columns" data-reveal>
          <div className="footer-col">
            <span className="footer-col-label">INDEX</span>
            <ul className="footer-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/works">Works (04)</Link></li>
              <li><Link to="/disciplines">Disciplines</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <span className="footer-col-label">SOCIALS</span>
            <ul className="footer-list">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">{s.label} ↗</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <span className="footer-col-label">MAKASSAR · WITA</span>
            <p className="footer-clock">{clock} WITA</p>
            <p className="mono-meta mono-meta--light">05°08&apos;S · 119°25&apos;E<br />SOUTH SULAWESI, ID</p>
          </div>

          <div className="footer-col footer-col--top">
            <Magnet padding={48} magnetStrength={4} maxOffset={8}>
              <button type="button" className="pill-btn pill-btn--light" onClick={scrollTop}>
                <span>Back to top</span>
                <span className="pill-arrow pill-arrow--pink" aria-hidden="true">↑</span>
              </button>
            </Magnet>
          </div>
        </div>

        {/* Tier 3: Edge-to-edge monumental wordmark */}
        <div className="footer-monument">
          <span className="footer-wordmark">
            GODDEV<span className="footer-yr"><span className="footer-copy-sym">©</span>26</span>
          </span>
          <div className="footer-colophon">
            <span>© 2026 GODLIFT FARRELIO · CIVIL × SOFTWARE</span>
            <span>BUILT WITH REACT · TS · WEBGL · GSAP · LENIS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
