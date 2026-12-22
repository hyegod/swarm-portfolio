import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { StarburstGlyph } from './SvgMarks';

const NAV_ITEMS = [
  { num: '01', to: '/', label: 'HOME', note: 'Editorial Overview', end: true },
  { num: '02', to: '/about', label: 'ABOUT', note: 'Story, Journey & 07 Rules' },
  { num: '03', to: '/works', label: 'WORKS (04)', note: 'Selected Case Dossiers' },
  { num: '04', to: '/disciplines', label: 'DISCIPLINES', note: '15-Skill Matrix' },
  { num: '05', to: '/contact', label: 'CONTACT', note: 'Start a Project' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const metaRef = useRef<HTMLDivElement>(null);

  // Close mobile/tablet drawer whenever route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape key & scroll lock while modal drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // GSAP curtain reveal + staggered monumental link entrance when modal opens
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal || !menuOpen) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(modal, { clipPath: 'inset(0% 0% 0% 0%)' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        modal,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.62, ease: 'expo.inOut' }
      );
      const links = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
      gsap.fromTo(
        links,
        { y: 42, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.56, stagger: 0.06, delay: 0.18, ease: 'power3.out' }
      );
      if (metaRef.current) {
        gsap.fromTo(
          metaRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, delay: 0.42, ease: 'power2.out' }
        );
      }
    }, modal);

    return () => ctx.revert();
  }, [menuOpen]);

  const handleNavClick = (to: string) => {
    setMenuOpen(false);
    if (to === '/' && pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeItem =
    NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ??
    NAV_ITEMS[0];

  return (
    <header className="masthead">
      {/* Desktop Horizontal Editorial Bar (> 860px) */}
      <nav className="masthead-nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => handleNavClick(item.to)}
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="nav-dot" aria-hidden="true" />}
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Mobile & Tablet Compact Bar + Hamburger Modal Trigger (<= 860px) */}
      <div className="masthead-mobile">
        <Link to="/" className="masthead-brand" onClick={() => handleNavClick('/')}>
          <span className="nav-dot" aria-hidden="true" />
          <span className="masthead-brand-name">GODDEV</span>
          <span className="masthead-brand-sep" aria-hidden="true">/</span>
          <span className="masthead-brand-route">{activeItem.label}</span>
        </Link>

        <button
          type="button"
          className={`nav-burger-btn ${menuOpen ? 'is-open' : ''}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-modal"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="nav-burger-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
          <span className="nav-burger-lines" aria-hidden="true">
            <span className="nav-burger-line" />
            <span className="nav-burger-line" />
          </span>
        </button>
      </div>

      {/* Full-Screen Architectural Modal Menu (Portal to document.body) */}
      {menuOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={modalRef}
              id="mobile-nav-modal"
              className="nav-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
            >
              <StarburstGlyph className="nav-modal-watermark" aria-hidden="true" />

              <div className="nav-modal-top">
                <span className="nav-modal-kicker">
                  <span className="nav-dot" aria-hidden="true" />
                  GODDEV · NAVIGATION
                </span>
                <button
                  type="button"
                  className="nav-modal-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <span>CLOSE</span>
                  <span className="nav-modal-close-x" aria-hidden="true">×</span>
                </button>
              </div>

              <nav className="nav-modal-links" aria-label="Mobile Primary">
                {NAV_ITEMS.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    to={item.to}
                    end={item.end}
                    onClick={() => handleNavClick(item.to)}
                    className={({ isActive }) =>
                      `nav-modal-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <span className="nav-modal-num">{item.num}</span>
                    <span className="nav-modal-text">
                      <span className="nav-modal-title">{item.label}</span>
                      <span className="nav-modal-note">{item.note}</span>
                    </span>
                    <span className="nav-modal-arrow" aria-hidden="true">↗</span>
                  </NavLink>
                ))}
              </nav>

              <div ref={metaRef} className="nav-modal-foot">
                <span>MAKASSAR · 05°08&apos;S · 119°25&apos;E</span>
                <Link to="/contact" className="nav-modal-cta" onClick={() => handleNavClick('/contact')}>
                  AVAILABLE FOR WORK ↗
                </Link>
              </div>
            </div>,
            document.body
          )
        : null}
    </header>
  );
}
