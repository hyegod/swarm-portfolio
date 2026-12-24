import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { SignatureSvg } from './SignatureSvg';
import { OrbitalSealSvg } from './SvgMarks';
import { TextReveal } from './TextReveal';
import { Magnet } from './reactbits/Magnet';

export function HeroInteractiveStage() {
  const heroRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const colorImgRef = useRef<HTMLImageElement>(null);
  const sketchImgRef = useRef<HTMLImageElement>(null);
  const loupeRingRef = useRef<HTMLDivElement>(null);
  const pulseRingRef = useRef<HTMLSpanElement>(null);
  const starBtnRef = useRef<HTMLButtonElement>(null);

  const [sketchMode, setSketchMode] = useState(false);
  const [portraitHovered, setPortraitHovered] = useState(false);
  const [heroActive, setHeroActive] = useState(false);

  const sketchModeRef = useRef(false);
  const portraitHoveredRef = useRef(false);
  const isTogglingRef = useRef(false);

  // Smooth damped pointer parallax + loupe tracking (0% CPU when idle!)
  const targetParallax = useRef({ nx: 0, ny: 0, cx: 0.5, cy: 0.5 });
  const currParallax = useRef({ nx: 0, ny: 0, cx: 0.5, cy: 0.5 });
  const targetLoupe = useRef({ x: 320, y: 260, r: 0 });
  const currLoupe = useRef({ x: 320, y: 260, r: 0 });
  const rafRef = useRef(0);

  // Synchronize permanent 2-layer z-index & clipPath with ZERO src swap (0ms flicker)
  const syncPortraitLayers = useCallback((isSketch: boolean, loupeR: number, loupeX: number, loupeY: number) => {
    const colorEl = colorImgRef.current;
    const sketchEl = sketchImgRef.current;
    if (!colorEl || !sketchEl) return;

    const baseEl = isSketch ? sketchEl : colorEl;
    const topEl = isSketch ? colorEl : sketchEl;

    baseEl.style.zIndex = '1';
    baseEl.style.clipPath = 'none';

    topEl.style.zIndex = '2';
    topEl.style.clipPath =
      loupeR > 0.8
        ? `circle(${loupeR.toFixed(1)}px at ${loupeX.toFixed(1)}px ${loupeY.toFixed(1)}px)`
        : 'circle(0px at 50% 50%)';
  }, []);

  const tickLoop = useCallback(() => {
    rafRef.current = 0;
    const hero = heroRef.current;
    if (!hero) return;

    const tp = targetParallax.current;
    const cp = currParallax.current;
    cp.nx += (tp.nx - cp.nx) * 0.1;
    cp.ny += (tp.ny - cp.ny) * 0.1;
    cp.cx += (tp.cx - cp.cx) * 0.14;
    cp.cy += (tp.cy - cp.cy) * 0.14;

    hero.style.setProperty('--hero-px', cp.nx.toFixed(4));
    hero.style.setProperty('--hero-py', cp.ny.toFixed(4));
    hero.style.setProperty('--cross-x', `${(cp.cx * 100).toFixed(2)}%`);
    hero.style.setProperty('--cross-y', `${(cp.cy * 100).toFixed(2)}%`);

    const tl = targetLoupe.current;
    const cl = currLoupe.current;
    cl.x += (tl.x - cl.x) * 0.2;
    cl.y += (tl.y - cl.y) * 0.2;
    cl.r += (tl.r - cl.r) * 0.18;

    if (!isTogglingRef.current) {
      syncPortraitLayers(sketchModeRef.current, cl.r, cl.x, cl.y);
    }

    if (loupeRingRef.current) {
      const ringSize = Math.max(0, cl.r * 2);
      loupeRingRef.current.style.width = `${ringSize.toFixed(1)}px`;
      loupeRingRef.current.style.height = `${ringSize.toFixed(1)}px`;
      loupeRingRef.current.style.transform = `translate3d(${(cl.x - cl.r).toFixed(1)}px, ${(cl.y - cl.r).toFixed(1)}px, 0)`;
      loupeRingRef.current.style.opacity =
        !isTogglingRef.current && cl.r > 6 ? Math.min(1, cl.r / 60).toFixed(3) : '0';
    }

    const pDone =
      Math.abs(tp.nx - cp.nx) < 0.0008 &&
      Math.abs(tp.ny - cp.ny) < 0.0008 &&
      Math.abs(tp.cx - cp.cx) < 0.0008 &&
      Math.abs(tp.cy - cp.cy) < 0.0008;
    const lDone =
      Math.abs(tl.x - cl.x) < 0.3 &&
      Math.abs(tl.y - cl.y) < 0.3 &&
      Math.abs(tl.r - cl.r) < 0.3;

    if (!pDone || !lDone) {
      rafRef.current = requestAnimationFrame(tickLoop);
    }
  }, [syncPortraitLayers]);

  const wakeLoop = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tickLoop);
    }
  }, [tickLoop]);

  useEffect(() => {
    syncPortraitLayers(false, 0, 0, 0);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [syncPortraitLayers]);

  const replayHeroSignature = useCallback(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sig = hero.querySelector<SVGSVGElement>('.hero-signature');
    if (!sig) return;
    const paths = Array.from(sig.querySelectorAll<SVGPathElement>('path'));
    if (!paths.length) return;
    gsap.set(sig, { opacity: 1 });
    paths.forEach((p, idx) => {
      const len = Math.max(1, p.getTotalLength());
      p.style.strokeDasharray = `${len}`;
      gsap.fromTo(
        p,
        { strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.78, delay: idx * 0.06, ease: 'power2.out', overwrite: 'auto' }
      );
    });
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const canHoverLoupe = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)').matches;
    if (!canHoverLoupe || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = heroRef.current;
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    const cx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const cy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    targetParallax.current = {
      nx: (cx - 0.5) * 2,
      ny: (cy - 0.5) * 2,
      cx,
      cy,
    };
    if (!heroActive) setHeroActive(true);
    wakeLoop();
  };

  const handleHeroPointerLeave = () => {
    setHeroActive(false);
    targetParallax.current = { nx: 0, ny: 0, cx: 0.5, cy: 0.5 };
    targetLoupe.current.r = 0;
    portraitHoveredRef.current = false;
    setPortraitHovered(false);
    wakeLoop();
  };

  const handlePortraitMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const canHoverLoupe = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)').matches;
    if (!canHoverLoupe || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = portraitWrapRef.current;
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    targetLoupe.current = {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      r: Math.min(118, Math.max(82, r.width * 0.175)),
    };
    if (!portraitHoveredRef.current) {
      portraitHoveredRef.current = true;
      setPortraitHovered(true);
    }
    wakeLoop();
  };

  const handlePortraitLeave = () => {
    portraitHoveredRef.current = false;
    setPortraitHovered(false);
    targetLoupe.current.r = 0;
    wakeLoop();
  };

  const handlePortraitToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const wrap = portraitWrapRef.current;
    const nextSketch = !sketchModeRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!wrap || reduced) {
      sketchModeRef.current = nextSketch;
      syncPortraitLayers(nextSketch, 0, 0, 0);
      setSketchMode(nextSketch);
      return;
    }

    if (isTogglingRef.current) return;

    const r = wrap.getBoundingClientRect();
    const ox = e.clientX ? e.clientX - r.left : r.width * 0.5;
    const oy = e.clientY ? e.clientY - r.top : r.height * 0.45;
    const maxR = Math.hypot(Math.max(ox, r.width - ox), Math.max(oy, r.height - oy)) + 16;

    // Emit expanding tactile drafting pulse ring right from click/tap coordinate
    const pulseEl = pulseRingRef.current;
    if (pulseEl) {
      gsap.killTweensOf(pulseEl);
      gsap.set(pulseEl, { left: ox, top: oy, scale: 0.2, opacity: 0.9 });
      gsap.to(pulseEl, { scale: 2.35, opacity: 0, duration: 0.72, ease: 'power3.out' });
    }

    isTogglingRef.current = true;
    const revealingLayer = nextSketch ? sketchImgRef.current : colorImgRef.current;
    const underlyingLayer = nextSketch ? colorImgRef.current : sketchImgRef.current;

    if (revealingLayer && underlyingLayer) {
      underlyingLayer.style.zIndex = '1';
      underlyingLayer.style.clipPath = 'none';
      revealingLayer.style.zIndex = '2';

      const startR = portraitHoveredRef.current ? currLoupe.current.r : 0;
      const state = { radius: startR };
      gsap.to(state, {
        radius: maxR,
        duration: 0.66,
        ease: 'expo.inOut',
        onUpdate: () => {
          revealingLayer.style.clipPath = `circle(${state.radius.toFixed(1)}px at ${ox.toFixed(1)}px ${oy.toFixed(1)}px)`;
        },
        onComplete: () => {
          sketchModeRef.current = nextSketch;
          // Synchronously promote revealingLayer -> base (z:1, clip:none) & put previous base -> top (z:2, clip:0px)
          syncPortraitLayers(nextSketch, 0, ox, oy);
          setSketchMode(nextSketch);
          const allowHoverLoupe =
            portraitHoveredRef.current &&
            window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)').matches;
          currLoupe.current = { x: ox, y: oy, r: 0 };
          targetLoupe.current = {
            x: ox,
            y: oy,
            r: allowHoverLoupe ? Math.min(118, Math.max(82, r.width * 0.175)) : 0,
          };
          isTogglingRef.current = false;
          wakeLoop();
        },
      });
    } else {
      isTogglingRef.current = false;
      sketchModeRef.current = nextSketch;
      setSketchMode(nextSketch);
    }

    replayHeroSignature();
  };

  // Elastic ripple across any Hero display word when clicked/tapped
  const handleWordClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = e.currentTarget.querySelectorAll<HTMLElement>('.tr-word');
    if (!words.length) return;
    gsap.fromTo(
      words,
      { y: 0 },
      {
        y: -18,
        duration: 0.24,
        stagger: 0.025,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        overwrite: 'auto',
      }
    );
  };

  const handleStarClick = () => {
    const btn = starBtnRef.current;
    if (btn && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const svg = btn.querySelector('svg');
      if (svg) {
        gsap.fromTo(
          svg,
          { rotation: 0, scale: 1 },
          { rotation: 360, scale: 1.24, duration: 0.55, ease: 'back.out(2.2)', yoyo: true, repeat: 1, repeatDelay: 0 }
        );
      }
    }
    replayHeroSignature();
  };

  return (
    <section
      ref={heroRef}
      className={`hero ${heroActive ? 'is-pointer-active' : ''} ${sketchMode ? 'is-sketch-mode' : ''}`}
      id="top"
      data-section="hero"
      aria-label="Introduction"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
    >
      {/* Subtle Architectural CAD Pointer Crosshairs (desktop mouse only) */}
      <div className="hero-crosshairs" aria-hidden="true">
        <span className="hero-crosshair-x" />
        <span className="hero-crosshair-y" />
        <span className="hero-crosshair-node" />
      </div>

      <div className="hero-canvas">
        <div className="hero-row hero-row--top" aria-hidden="true">
          <div className="hero-parallax-text" onClick={handleWordClick}>
            <TextReveal
              as="span"
              hero
              mode="chars"
              duration={1.35}
              delay={0.08}
              stagger={0.024}
              className="display-word display-word--olive hero-kinetic-word"
            >
              STRUCTURAL
            </TextReveal>
          </div>
        </div>

        <div className="hero-row hero-row--mid" aria-hidden="true">
          <div className="hero-parallax-text" onClick={handleWordClick}>
            <TextReveal
              as="span"
              hero
              mode="chars"
              duration={1.3}
              delay={0.26}
              stagger={0.032}
              className="display-word display-word--olive hero-kinetic-word"
            >
              RIGOR
            </TextReveal>
          </div>
        </div>

        <div className="hero-row hero-row--bottom" aria-hidden="true">
          <div className="hero-parallax-text" onClick={handleWordClick}>
            <TextReveal
              as="span"
              hero
              mode="chars"
              duration={1.3}
              delay={0.38}
              stagger={0.032}
              className="display-word display-word--olive hero-word-bim hero-kinetic-word"
            >
              BIM &amp;
            </TextReveal>
          </div>
          <div className="hero-parallax-text" onClick={handleWordClick}>
            <TextReveal
              as="span"
              hero
              mode="chars"
              duration={1.3}
              delay={0.48}
              stagger={0.034}
              className="display-word display-word--olive hero-word-code hero-kinetic-word"
            >
              CODE
            </TextReveal>
          </div>
        </div>

        <div className="hero-manifesto" data-reveal="hero">
          <h1 className="visually-hidden">Godlift Farrelio — Civil Engineering &amp; Full-Stack Software Portfolio</h1>
          <p className="hero-mag-copy">
            &ldquo;THIS PORTFOLIO IS THE CULMINATION OF CIVIL ENGINEERING RIGOR AND FULL-STACK SOFTWARE CRAFT,&rdquo;
            GODLIFT FARRELIO BUILDS FROM MAKASSAR. TURNING SEISMIC LOAD PATHS, BIM MODELS, AND GEOSPATIAL DATA INTO
            FAST 60 FPS WEB, MOBILE, AND 3D SYSTEMS.
          </p>
          <div className="hero-mag-actions">
            <Magnet padding={36} magnetStrength={4} maxOffset={7}>
              <Link to="/works" className="hero-inline-cta">EXPLORE WORKS ↗</Link>
            </Magnet>
            <Magnet padding={36} magnetStrength={4} maxOffset={7}>
              <Link to="/about" className="hero-inline-cta hero-inline-cta--muted">ABOUT ↗</Link>
            </Magnet>
          </div>
        </div>

        <div className="hero-stamps">
          <div className="hero-stamp hero-stamp--far" data-reveal="hero">
            <button
              ref={starBtnRef}
              type="button"
              className="hero-star-btn"
              onClick={handleStarClick}
              aria-label="Replay signature animation"
            >
              <svg className="meta-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M32 4 L38.5 25.5 L60 32 L38.5 38.5 L32 60 L25.5 38.5 L4 32 L25.5 25.5 Z" fill="currentColor" />
                <ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-30 32 32)" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <p className="mono-meta hero-stamp-ink">MKS.<br />EST. 2021</p>
          </div>

          <div className="hero-stamp hero-stamp--inner" data-reveal="hero">
            <p className="mono-meta hero-stamp-ink">MKS.<br />EST. 2021</p>
            <p className="mono-meta hero-stamp-ink">CIVIL × SWE<br />05°08&apos;S · 119°25&apos;E</p>
          </div>

          <div className="hero-stamp hero-stamp--idx" data-reveal="hero">
            <p className="mono-meta hero-index">01 / 05</p>
          </div>

          <div className="hero-stamp hero-stamp--org" data-reveal="hero">
            <p className="mono-meta hero-stamp-ink">BOSOWA UNIV.<br />EX-LINY JAYA</p>
          </div>
        </div>

        <Link to="/contact" className="hero-seal-link" aria-label="Available for work — go to contact" data-reveal="hero">
          <OrbitalSealSvg />
        </Link>

        {/* Monumental Center Portrait — Blink-Free 2-Layer X-Ray Loupe + Click/Tap Iris Mode Toggle */}
        <div className="hero-figure">
          <div ref={portraitWrapRef} className={`hero-portrait-wrap ${portraitHovered ? 'is-loupe-open' : ''}`} id="hero-portrait">
            <div className="hero-portrait-parallax">
              <img
                ref={colorImgRef}
                className="portrait-img portrait-img--layer"
                src="/assets/me-cutout.png"
                alt="Illustrated portrait of Godlift Farrelio in a cream cable-knit sweater"
                width={900}
                height={900}
                fetchPriority="high"
                decoding="async"
              />
              <img
                ref={sketchImgRef}
                className="portrait-img portrait-img--layer portrait-img--sketch"
                src="/assets/me-sketch.png"
                alt=""
                aria-hidden="true"
                width={900}
                height={900}
                decoding="async"
              />

              {/* Tactile expanding click/tap pulse ring */}
              <span ref={pulseRingRef} className="hero-portrait-pulse" aria-hidden="true" />

              {/* Rotating electric-pink drafting reticle ring framing the live X-Ray loupe */}
              <div ref={loupeRingRef} className="hero-loupe-ring" aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="57" stroke="#FF6BB5" strokeWidth="1.5" strokeDasharray="6 6" />
                  <circle cx="60" cy="60" r="52" stroke="rgba(27, 40, 36, 0.32)" strokeWidth="1" />
                  <path d="M60 1V9M60 111V119M1 60H9M111 60H119" stroke="#B8216C" strokeWidth="1.8" />
                  <path d="M55 60H65M60 55V65" stroke="#FF6BB5" strokeWidth="1.2" opacity="0.72" />
                </svg>
              </div>
            </div>

            <button
              type="button"
              className="hero-portrait-hit"
              onPointerMove={handlePortraitMove}
              onPointerLeave={handlePortraitLeave}
              onClick={handlePortraitToggle}
              aria-pressed={sketchMode}
              aria-label={sketchMode ? 'Switch portrait back to full color' : 'Switch portrait to pencil sketch mode'}
            />
          </div>

          <SignatureSvg variant="hero" />
        </div>
      </div>
    </section>
  );
}
