import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { GoddevMarkSvg, StarburstGlyph } from './SvgMarks';
import { isIntroDone, onIntroReady } from '../utils/introGate';

const LEFT_NAV = [
  { to: '/about', label: 'ABOUT' },
  { to: '/works', label: 'WORKS (04)' },
];

const RIGHT_NAV = [
  { to: '/disciplines', label: 'DISCIPLINES' },
  { to: '/contact', label: 'CONTACT' },
];

const MODAL_NAV_ITEMS = [
  { num: '01', to: '/', label: 'GODDEV', badge: 'HOME', note: 'Editorial Overview', end: true },
  { num: '02', to: '/about', label: 'ABOUT', note: 'Story, Journey & 07 Rules' },
  { num: '03', to: '/works', label: 'WORKS (04)', note: 'Selected Case Dossiers' },
  { num: '04', to: '/disciplines', label: 'DISCIPLINES', note: '15-Skill Matrix' },
  { num: '05', to: '/contact', label: 'CONTACT', note: 'Start a Project' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const metaRef = useRef<HTMLDivElement>(null);

  // Hold Navbar hidden until initial preloader zoom + blank breath finishes, then glide in smoothly
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header || isIntroDone()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.set(header, { opacity: 0, y: -14 });
    let cancelled = false;
    const unsub = onIntroReady(() => {
      if (cancelled) return;
      gsap.to(header, { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out', clearProps: 'transform,opacity' });
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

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
    MODAL_NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ??
    MODAL_NAV_ITEMS[0];

  const activeRouteTag = activeItem.to === '/' ? 'HOME' : activeItem.label;

  return (
    <header ref={headerRef} className="masthead">
      {/* Desktop Symmetric Editorial Bar (> 860px): ABOUT · WORKS · [ICON GODDEV] · DISCIPLINES · CONTACT */}
      <nav className="masthead-nav" aria-label="Primary">
        <div className="masthead-wing masthead-wing--left">
          {LEFT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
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
        </div>

        <NavLink
          to="/"
          end
          onClick={() => handleNavClick('/')}
          className={({ isActive }) =>
            `masthead-center-brand ${isActive ? 'is-active' : ''}`
          }
          aria-label="GODDEV — Back to Home"
        >
          <GoddevMarkSvg className="brand-emblem" />
          <span className="brand-wordmark">GODDEV</span>
        </NavLink>

        <div className="masthead-wing masthead-wing--right">
          {RIGHT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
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
        </div>
      </nav>

      {/* Mobile & Tablet Compact Bar + Hamburger Modal Trigger (<= 860px) */}
      <div className="masthead-mobile">
        <Link to="/" className="masthead-brand" onClick={() => handleNavClick('/')}>
          <GoddevMarkSvg className="brand-emblem brand-emblem--sm" />
          <span className="masthead-brand-name">GODDEV</span>
          <span className="masthead-brand-sep" aria-hidden="true">/</span>
          <span className="masthead-brand-route">{activeRouteTag}</span>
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
                <Link to="/" className="nav-modal-kicker" onClick={() => handleNavClick('/')}>
                  <GoddevMarkSvg className="brand-emblem brand-emblem--modal" />
                  <span>GODDEV · NAVIGATION</span>
                </Link>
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
                {MODAL_NAV_ITEMS.map((item, idx) => (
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
                      <span className="nav-modal-title-row">
                        <span className="nav-modal-title">{item.label}</span>
                        {item.badge && <span className="nav-modal-badge">{item.badge}</span>}
                      </span>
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
