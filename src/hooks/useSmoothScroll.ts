import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { isIntroDone, onIntroReady, onStageReady } from '../utils/introGate';

gsap.registerPlugin(ScrollTrigger);
// GSAP's own mobile guard: never recalculate trigger positions on address-bar height changes.
ScrollTrigger.config({ ignoreMobileResize: true });

export interface ScrollTelemetry {
  progress: number;
  velocity: number;
  scrollY: number;
  maxScroll: number;
  lenis: Lenis | null;
}

export function useSmoothScroll(pathname: string, hash: string) {
  const scrollStateRef = useRef<ScrollTelemetry>({
    progress: 0,
    velocity: 0,
    scrollY: 0,
    maxScroll: 1,
    lenis: null,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrCoarse = window.matchMedia('(pointer: coarse), (hover: none)').matches;
    const lenis = new Lenis({
      duration: 1.25,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.2,
      smoothWheel: true,
    });
    scrollStateRef.current.lenis = lenis;
    (window as Window & { __goddevScrollTo?: (y: number) => void }).__goddevScrollTo = (y: number) => {
      lenis.scrollTo(y, { immediate: true, force: true });
      window.scrollTo(0, y);
      ScrollTrigger.update();
    };

    const updateMetrics = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      scrollStateRef.current.scrollY = y;
      scrollStateRef.current.maxScroll = maxScroll;
      scrollStateRef.current.progress = Math.min(1, Math.max(0, y / maxScroll));
      scrollStateRef.current.velocity = lenis.velocity || 0;
    };

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      updateMetrics();
    });

    const rafFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafFn);
    gsap.ticker.lagSmoothing(0);

    let ctx: gsap.Context | null = null;
    let disposed = false;
    let unsubIntro: (() => void) | null = null;

    // Hard-lock Lenis & window at y=0 while initial loading screen plays; resume cleanly on intro completion
    let unsubLenisGate: (() => void) | null = null;
    if (!isIntroDone()) {
      lenis.stop();
      window.scrollTo(0, 0);
      unsubLenisGate = onIntroReady(() => {
        if (disposed) return;
        window.scrollTo(0, 0);
        lenis.scrollTo(0, { immediate: true, force: true });
        lenis.start();
        if (hash) {
          window.setTimeout(() => {
            const target = document.getElementById(hash.replace('#', ''));
            if (target) lenis.scrollTo(target, { offset: -48 });
          }, 80);
        }
        updateMetrics();
        ScrollTrigger.refresh();
      });
    } else if (hash) {
      window.setTimeout(() => {
        const target = document.getElementById(hash.replace('#', ''));
        if (target) lenis.scrollTo(target, { offset: -48 });
      }, 80);
    } else {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
    }
    updateMetrics();

    if (!prefersReduced) {
      // GPU-only initial hidden state synchronously on Hero elements so nothing flashes before fonts settle
      const fromHeroBlock = { y: 24, opacity: 0.001, willChange: 'transform, opacity' };
      const toHeroBlock = { y: 0, opacity: 1, duration: 1.15, ease: 'power3.out', clearProps: 'willChange' };

      const fromBlock = isTouchOrCoarse
        ? { y: 26, opacity: 0.001, willChange: 'transform, opacity' }
        : { y: 30, opacity: 0.001, filter: 'blur(8px)', willChange: 'transform, opacity, filter' };
      const toBlock = isTouchOrCoarse
        ? { y: 0, opacity: 1, duration: 0.78, ease: 'power3.out', clearProps: 'willChange' }
        : { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.85, ease: 'power3.out', clearProps: 'filter,willChange' };

      // Pre-hide already-mounted hero/reveal nodes synchronously to avoid flash before fonts or route curtain settle
      const preHeroBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="hero"]'));
      preHeroBlocks.forEach((el) => gsap.set(el, fromHeroBlock));
      const prePortraitEl = document.getElementById('hero-portrait');
      if (prePortraitEl) gsap.set(prePortraitEl, { y: 26, opacity: 0.001, willChange: 'transform, opacity' });
      const preHeroSigEl = document.querySelector<SVGSVGElement>('.hero-signature');
      if (preHeroSigEl) {
        gsap.set(preHeroSigEl, { opacity: 0 });
        preHeroSigEl.querySelectorAll<SVGPathElement>('path').forEach((p) => {
          const len = Math.max(1, p.getTotalLength());
          p.style.strokeDasharray = `${len}`;
          gsap.set(p, { strokeDashoffset: len });
        });
      }

      document.fonts.ready.then(() => {
        if (disposed) return;
        // Wait for BOTH initial preloader AND any active green RouteTransition curtain before animating the page in!
        unsubIntro = onStageReady(() => {
          if (disposed) return;
          // Re-query live DOM synchronously right as curtain lifts (captures lazy-loaded Suspense routes with zero 1-frame flash!)
          const heroBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="hero"]'));
          const portraitEl = document.getElementById('hero-portrait');
          const heroSigEl = document.querySelector<SVGSVGElement>('.hero-signature');

          ctx = gsap.context(() => {
              if (portraitEl) {
                gsap.fromTo(
                  portraitEl,
                  { y: 26, opacity: 0.001 },
                  { y: 0, opacity: 1, duration: 1.5, delay: 0.08, ease: 'power3.out', clearProps: 'transform,willChange' }
                );
              }
              heroBlocks.forEach((el, idx) => {
                gsap.fromTo(el, fromHeroBlock, { ...toHeroBlock, duration: 1.15, delay: 0.14 + idx * 0.08 });
              });

              // Bidirectional off-screen reset for Hero blocks
              heroBlocks.forEach((el) => {
                let hasLeft = false;

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top bottom',
                  end: 'bottom top',
                  onLeave: () => {
                    hasLeft = true;
                    gsap.killTweensOf(el);
                    gsap.set(el, fromHeroBlock);
                  },
                  onLeaveBack: () => {
                    hasLeft = true;
                    gsap.killTweensOf(el);
                    gsap.set(el, fromHeroBlock);
                  },
                });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top 95%',
                  end: 'bottom 5%',
                  onEnter: () => {
                    if (!hasLeft) return;
                    hasLeft = false;
                    gsap.fromTo(el, fromHeroBlock, { ...toHeroBlock, duration: 0.9, delay: 0.05 });
                  },
                  onEnterBack: () => {
                    if (!hasLeft) return;
                    hasLeft = false;
                    gsap.fromTo(el, fromHeroBlock, { ...toHeroBlock, duration: 0.9, delay: 0.05 });
                  },
                });
              });

              // Below-fold [data-reveal] blocks with two-trigger off-screen silent reset
              document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
                if (el.dataset.reveal === 'hero') return;
                gsap.set(el, fromBlock);
                const anim = gsap.to(el, { ...toBlock, paused: true });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top 94%',
                  end: 'bottom 6%',
                  onEnter: () => anim.play(),
                  onEnterBack: () => anim.play(),
                });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top bottom',
                  end: 'bottom top',
                  onLeave: () => {
                    anim.pause(0);
                    gsap.set(el, fromBlock);
                  },
                  onLeaveBack: () => {
                    anim.pause(0);
                    gsap.set(el, fromBlock);
                  },
                });
              });

              // Bidirectional stroke drawing for calligraphic signatures
              document.querySelectorAll<SVGSVGElement>('[data-sig-draw]').forEach((sig) => {
                if (sig.closest('.about-h-track')) return;
                const paths = Array.from(sig.querySelectorAll<SVGPathElement>('path'));
                if (!paths.length) return;
                const lengths = paths.map((p) => {
                  const len = Math.max(1, p.getTotalLength());
                  p.style.strokeDasharray = `${len}`;
                  return len;
                });
                const draw = (dur = 0.78, baseDelay = 0) => {
                  gsap.set(sig, { opacity: 1 });
                  paths.forEach((p, idx) => {
                    gsap.fromTo(
                      p,
                      { strokeDashoffset: lengths[idx] },
                      { strokeDashoffset: 0, duration: dur, delay: baseDelay + idx * 0.08, ease: 'power2.out', overwrite: 'auto' }
                    );
                  });
                };
                const hide = () => {
                  gsap.set(sig, { opacity: 0 });
                  paths.forEach((p, idx) => gsap.set(p, { strokeDashoffset: lengths[idx] }));
                };
                const isHeroSig = sig.classList.contains('hero-signature');
                if (isHeroSig) {
                  let hasLeft = false;
                  draw(1.55, 0.45);
                  ScrollTrigger.create({
                    trigger: sig,
                    start: 'top bottom',
                    end: 'bottom top',
                    onLeave: () => { hasLeft = true; hide(); },
                    onLeaveBack: () => { hasLeft = true; hide(); },
                  });
                  ScrollTrigger.create({
                    trigger: sig,
                    start: 'top 95%',
                    end: 'bottom 5%',
                    onEnterBack: () => {
                      if (!hasLeft) return;
                      hasLeft = false;
                      draw(1.05, 0.08);
                    },
                  });
                } else {
                  hide();
                  ScrollTrigger.create({
                    trigger: sig,
                    start: 'top 94%',
                    end: 'bottom 6%',
                    onEnter: () => draw(0.75),
                    onEnterBack: () => draw(0.68),
                  });
                  ScrollTrigger.create({
                    trigger: sig,
                    start: 'top bottom',
                    end: 'bottom top',
                    onLeave: hide,
                    onLeaveBack: hide,
                  });
                }
              });

              // Desktop Hero scroll choreography
              if (window.matchMedia('(min-width: 1025px)').matches && portraitEl) {
                gsap.to(portraitEl, {
                  yPercent: -3,
                  ease: 'none',
                  scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
                });
                if (heroSigEl) {
                  gsap.to(heroSigEl, {
                    yPercent: -14,
                    ease: 'none',
                    scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
                  });
                }
                const midRow = document.querySelector('.hero-row--mid');
                if (midRow) {
                  gsap.to(midRow, {
                    xPercent: 3.5,
                    ease: 'none',
                    scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
                  });
                }
                const botRow = document.querySelector('.hero-row--bottom');
                if (botRow) {
                  gsap.to(botRow, {
                    xPercent: -3,
                    ease: 'none',
                    scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
                  });
                }
              }

              // Bidirectional subtle parallax + scale settle on monograph spread photos (skip HomeWorksShowcase which manages its own post-flight parallax)
              document.querySelectorAll<HTMLElement>('[data-parallax-img]').forEach((img) => {
                if (img.closest('.works--monograph')) return;
                const trigger = img.parentElement ?? img;
                gsap.fromTo(
                  img,
                  { scale: 1.13, yPercent: -4.5 },
                  {
                    scale: 1,
                    yPercent: 4.5,
                    ease: 'none',
                    scrollTrigger: {
                      trigger,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                    },
                  }
                );
              });

              // PMV directional clip-path curtain wipes on architectural photography (bidirectional)
              document.querySelectorAll<HTMLElement>('[data-curtain-reveal]').forEach((el) => {
                const dir = el.dataset.curtainReveal;
                const closedClip =
                  dir === 'left'
                    ? 'inset(0% 100% 0% 0%)'
                    : dir === 'right'
                      ? 'inset(0% 0% 0% 100%)'
                      : 'inset(18% 0% 0% 0%)';
                const closed = { clipPath: closedClip, opacity: 0.001 };
                const open = {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  duration: 1.05,
                  ease: 'expo.out',
                };
                gsap.set(el, closed);
                const anim = gsap.to(el, { ...open, paused: true });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top 90%',
                  end: 'bottom 10%',
                  onEnter: () => anim.play(),
                  onEnterBack: () => anim.play(),
                });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top bottom',
                  end: 'bottom top',
                  onLeave: () => {
                    anim.pause(0);
                    gsap.set(el, closed);
                  },
                  onLeaveBack: () => {
                    anim.pause(0);
                    gsap.set(el, closed);
                  },
                });
              });

              // Monumental index numeral parallax glide on scroll (skip HomeWorksShowcase which manages its own post-flight parallax)
              document.querySelectorAll<HTMLElement>('[data-num-parallax]').forEach((num) => {
                if (num.closest('.works--monograph')) return;
                gsap.fromTo(
                  num,
                  { x: -26, scale: 0.92 },
                  {
                    x: 16,
                    scale: 1.04,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: num.closest('.work-spread') ?? num,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                    },
                  }
                );
              });

              // Elastic PMV pop-slam on project metrics (bidirectional)
              document.querySelectorAll<HTMLElement>('[data-metric-pop]').forEach((el) => {
                const hidden = { y: 24, scale: 0.78, rotate: -4, opacity: 0.001 };
                gsap.set(el, hidden);
                const anim = gsap.to(el, {
                  y: 0,
                  scale: 1,
                  rotate: 0,
                  opacity: 1,
                  duration: 0.72,
                  ease: 'back.out(2.1)',
                  paused: true,
                });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top 92%',
                  end: 'bottom 8%',
                  onEnter: () => anim.play(),
                  onEnterBack: () => anim.play(),
                });

                ScrollTrigger.create({
                  trigger: el,
                  start: 'top bottom',
                  end: 'bottom top',
                  onLeave: () => {
                    anim.pause(0);
                    gsap.set(el, hidden);
                  },
                  onLeaveBack: () => {
                    anim.pause(0);
                    gsap.set(el, hidden);
                  },
                });
              });

              // Staggered architectural curtain wave for 5-column Disciplines strip (bidirectional)
              document.querySelectorAll<HTMLElement>('[data-stagger-cols]').forEach((strip) => {
                const cols = Array.from(strip.children) as HTMLElement[];
                if (!cols.length) return;
                const hidden = {
                  clipPath: 'inset(100% 0% 0% 0%)',
                  y: 44,
                  scale: 0.97,
                  opacity: 0.001,
                };
                gsap.set(cols, hidden);
                const tl = gsap.to(cols, {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  y: 0,
                  scale: 1,
                  opacity: 1,
                  duration: 1.05,
                  stagger: 0.1,
                  ease: 'expo.out',
                  paused: true,
                });

                ScrollTrigger.create({
                  trigger: strip,
                  start: 'top 90%',
                  end: 'bottom 10%',
                  onEnter: () => tl.play(),
                  onEnterBack: () => tl.play(),
                });

                ScrollTrigger.create({
                  trigger: strip,
                  start: 'top bottom',
                  end: 'bottom top',
                  onLeave: () => {
                    tl.pause(0);
                    gsap.set(cols, hidden);
                  },
                  onLeaveBack: () => {
                    tl.pause(0);
                    gsap.set(cols, hidden);
                  },
                });
              });

              // Spin hero star smoothly on scroll (Desktop, Tablet & Mobile)
              const heroStar = document.querySelector<SVGElement>('.meta-star');
              if (heroStar) {
                gsap.to(heroStar, {
                  rotation: 180,
                  ease: 'none',
                  scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
                });
              }

              // Scroll-velocity subtle kinetic micro-skew on project cards (desktop only)
              if (window.matchMedia('(min-width: 1025px)').matches) {
                const tiltCards = Array.from(document.querySelectorAll<HTMLElement>('[data-kinetic-tilt]'));
                if (tiltCards.length) {
                  const setters = tiltCards.map((c) => gsap.quickTo(c, 'skewY', { duration: 0.35, ease: 'power3.out' }));
                  let lastV = 0;
                  ScrollTrigger.create({
                    trigger: document.body,
                    start: 'top top',
                    end: 'bottom bottom',
                    onUpdate: (self) => {
                      const v = gsap.utils.clamp(-1.35, 1.35, self.getVelocity() / 1600);
                      if (Math.abs(v - lastV) > 0.02) {
                        lastV = v;
                        setters.forEach((fn) => fn(v));
                      }
                    },
                  });
                }
              }

            ScrollTrigger.refresh();
          });
        });
      });
    }

    // Mobile/tablet address-bar show/hide is a height-only resize.
    // Keep ScrollTrigger positions frozen for those; only real size/orientation
    // changes (width change, desktop window resize) trigger a refresh.
    const isAppleTouch =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const hasDynamicBrowserChrome =
      isTouchOrCoarse || isAppleTouch || /Android/i.test(navigator.userAgent);

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeRaf = 0;

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastW && h === lastH) return;
      if (hasDynamicBrowserChrome && w === lastW) {
        lastH = h;
        return;
      }
      lastW = w;
      lastH = h;
      window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        if (disposed) return;
        updateMetrics();
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      unsubLenisGate?.();
      unsubIntro?.();
      window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
      ctx?.revert();
      gsap.ticker.remove(rafFn);
      delete (window as Window & { __goddevScrollTo?: (y: number) => void }).__goddevScrollTo;
      lenis.destroy();
      scrollStateRef.current.lenis = null;
    };
  }, [pathname, hash]);

  return scrollStateRef;
}
