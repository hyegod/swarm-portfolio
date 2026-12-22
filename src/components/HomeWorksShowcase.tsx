import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WORK_CAROUSEL_ITEMS } from '../data/portfolio';
import { Magnet } from './reactbits/Magnet';
import { CrosshairGlyph, StarburstGlyph } from './SvgMarks';

gsap.registerPlugin(ScrollTrigger);

const SPREAD_LAYOUTS = [
  'work-spread--split-right',
  'work-spread--split-left',
  'work-spread--centered',
  'work-spread--wide-left',
] as const;

type SyncScrollWin = Window & { __goddevScrollTo?: (y: number) => void };

interface CardSnapshot {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotDeg: number;
  borderRadius: number;
}

interface PendingFlight {
  dir: 'open' | 'close';
  preFrameTop: number;
  preLidAngle: number;
  cards: CardSnapshot[];
}

function syncToY(y: number) {
  const safeY = Math.max(0, Math.round(y));
  const fn = (window as SyncScrollWin).__goddevScrollTo;
  if (fn) {
    fn(safeY);
  } else {
    window.scrollTo({ top: safeY, behavior: 'instant' as ScrollBehavior });
  }
}

/** Read exact live visual box, unrotated dimensions, and rotation from CSS transform matrix */
function snapshotCard(el: HTMLElement): CardSnapshot {
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const ct = cs.transform;
  let scaleX = 1;
  let scaleY = 1;
  let rotDeg = 0;

  if (ct && ct !== 'none') {
    const m = new DOMMatrix(ct);
    scaleX = Math.hypot(m.a, m.b) || 1;
    scaleY = Math.hypot(m.c, m.d) || 1;
    rotDeg = Math.atan2(m.b, m.a) * (180 / Math.PI);
  }

  const w = (el.offsetWidth || rect.width) * scaleX;
  const h = (el.offsetHeight || rect.height) * scaleY;
  const borderRadius = Number.parseFloat(cs.borderRadius) || 0;

  return {
    cx: rect.left + rect.width / 2,
    cy: rect.top + rect.height / 2,
    w,
    h,
    rotDeg,
    borderRadius,
  };
}

/** Read exact live 3D rotateX angle (degrees) from .arch-folder-front transform matrix */
function readLiveRotateX(el: HTMLElement | null): number {
  if (!el) return 0;
  const ct = getComputedStyle(el).transform;
  if (!ct || ct === 'none') return 0;
  const m = new DOMMatrix(ct);
  const deg = Math.atan2(m.m23, m.m22) * (180 / Math.PI);
  return Number.isFinite(deg) ? deg : 0;
}

const quad = (p0: number, p1: number, p2: number, t: number) => {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function HomeWorksShowcase() {
  const spreads = WORK_CAROUSEL_ITEMS.slice(0, 4);

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const folderChromeRef = useRef<HTMLDivElement>(null);
  const folderHeadRef = useRef<HTMLDivElement>(null);
  const folderFootRef = useRef<HTMLDivElement>(null);
  const folderFrontRef = useRef<HTMLDivElement>(null);
  const folderBackRef = useRef<HTMLDivElement>(null);
  const shock1Ref = useRef<HTMLSpanElement>(null);
  const shock2Ref = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const spreadsListRef = useRef<HTMLDivElement>(null);
  const spreadCardRefs = useRef<(HTMLElement | null)[]>([]);
  const spreadMediaRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const pendingFlightRef = useRef<PendingFlight | null>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const repackLockUntilRef = useRef(0);
  const isAnimatingRef = useRef(false);

  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);

  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const getMediaEls = () =>
    spreadMediaRefs.current.filter((el): el is HTMLAnchorElement => el !== null);

  const getSectionPinY = () => {
    const sec = sectionRef.current;
    if (!sec) return 0;
    const navH = window.innerWidth <= 860 ? 46 : 40;
    return sec.getBoundingClientRect().top + window.scrollY - navH;
  };

  // OPEN FOLDER: Capture exact live hovered lid angle, folder Y, and 4 real card matrices -> seamless uninterrupted extract & arc!
  const triggerOpen = useCallback((immediate = false) => {
    if (isOpenRef.current || isAnimatingRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || immediate) {
      pendingFlightRef.current = null;
      setIsHovered(false);
      setIsOpen(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    // Only normalize scroll when user has already entered the sticky range (0px visual shift on sticky folder!).
    // If clicked early before sticky lock, keep current scroll so the folder never jumps.
    const pinY = getSectionPinY();
    if (window.scrollY > pinY) {
      syncToY(pinY);
    }

    const mediaEls = getMediaEls();
    const frameEl = frameRef.current;
    if (mediaEls.length && frameEl) {
      pendingFlightRef.current = {
        dir: 'open',
        preFrameTop: frameEl.getBoundingClientRect().top,
        preLidAngle: readLiveRotateX(folderFrontRef.current),
        cards: mediaEls.map(snapshotCard),
      };
      isAnimatingRef.current = true;
      setIsFlipping(true);
    }

    setIsHovered(false);
    setIsOpen(true);
  }, []);

  // REPACK FOLDER: Capture exact live positions of the 4 real spreads -> arc cleanly up and tuck back inside the open 3D pocket!
  const repackFolder = useCallback(() => {
    if (!isOpenRef.current || isAnimatingRef.current) return;
    repackLockUntilRef.current = performance.now() + 1650;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      pendingFlightRef.current = null;
      setIsOpen(false);
      requestAnimationFrame(() => {
        syncToY(getSectionPinY());
        ScrollTrigger.refresh();
      });
      return;
    }

    // Align cleanly to top of Works so the folder & first spread are right in view before reverse flight
    syncToY(getSectionPinY());

    const mediaEls = getMediaEls();
    const frameEl = frameRef.current;
    if (mediaEls.length && frameEl) {
      pendingFlightRef.current = {
        dir: 'close',
        preFrameTop: frameEl.getBoundingClientRect().top,
        preLidAngle: -62,
        cards: mediaEls.map(snapshotCard),
      };
      isAnimatingRef.current = true;
      setIsFlipping(true);
    }

    setIsOpen(false);
  }, []);

  // Synchronous BEFORE-PAINT single-DOM continuous Bezier choreography (ZERO reset, ZERO pop-through, ZERO card cloning!)
  useLayoutEffect(() => {
    const flight = pendingFlightRef.current;
    if (!flight) return;
    pendingFlightRef.current = null;

    const frameEl = frameRef.current;
    const mediaEls = getMediaEls();
    if (!frameEl || !mediaEls.length) {
      isAnimatingRef.current = false;
      setIsFlipping(false);
      return;
    }

    activeTlRef.current?.kill();

    // Ensure pure CSS target layout before measuring final landing boxes (including any inner img/num parallax transforms)
    gsap.set(mediaEls, { clearProps: 'all' });
    if (spreadsListRef.current) {
      gsap.set(spreadsListRef.current.querySelectorAll('[data-parallax-img], [data-num-parallax]'), { clearProps: 'transform' });
    }
    const frameRect = frameEl.getBoundingClientRect();

    const cleanupSpreads = () => {
      gsap.set(getMediaEls(), { clearProps: 'all' });
    };

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
        cleanupSpreads();
        // Keep folder chrome strictly hidden on open until React commits isFlipping=false (eliminates post-landing flash!)
        if (flight.dir === 'open' && folderChromeRef.current) {
          folderChromeRef.current.style.visibility = 'hidden';
          folderChromeRef.current.style.display = 'none';
        }
        setIsFlipping(false);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      },
    });
    activeTlRef.current = tl;

    if (flight.dir === 'open') {
      // 1. Lock folder chrome to the EXACT same pixel on screen as before click (compensates padding-top change = 0.00px jump!)
      //    Keep z-index: auto, opacity: 1, transform: none on folderChromeRef so NO stacking context traps back(z:1) / cards(z:2..5) / lid(z:6)!
      const chromeOffsetY = flight.preFrameTop - frameRect.top;
      if (folderChromeRef.current) {
        gsap.set(folderChromeRef.current, { top: chromeOffsetY, display: 'block', visibility: 'visible' });
      }
      if (folderBackRef.current) {
        gsap.set(folderBackRef.current, { opacity: 1, y: 0, scale: 1 });
      }
      if (folderFrontRef.current) {
        // Start at EXACT live hover rotateX (e.g. -26deg) -> ZERO snap back to 0deg!
        gsap.set(folderFrontRef.current, {
          transformPerspective: 1200,
          rotateX: flight.preLidAngle,
          opacity: 1,
          y: 0,
          scale: 1,
        });
      }
      if (folderHeadRef.current) gsap.set(folderHeadRef.current, { opacity: 1, y: 0 });
      if (folderFootRef.current) gsap.set(folderFootRef.current, { opacity: 1, y: 0 });

      // 2. Measure each real spread's exact in-flow landing box in .is-unboxed BEFORE lifting them to absolute for flight
      //    (.spread-media-slot stays in-flow in CSS Grid so copy never collapses or shifts on Desktop, Tablet, or Mobile!)
      const targets = mediaEls.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          cx: r.left + r.width / 2 - frameRect.left,
          cy: r.top + r.height / 2 - frameRect.top,
          w: r.width,
          h: r.height,
        };
      });

      // 3. Lid continues opening smoothly from live hover angle -> -66deg, then folder parts softly recede underneath once cards clear the pocket!
      if (folderFrontRef.current) {
        tl.to(
          folderFrontRef.current,
          { transformPerspective: 1200, rotateX: -66, duration: 0.34, ease: 'power2.out' },
          0
        ).to(
          folderFrontRef.current,
          { opacity: 0, y: 26, scale: 0.94, duration: 0.42, ease: 'power2.in' },
          0.34
        );
      }
      if (folderBackRef.current) {
        tl.to(
          folderBackRef.current,
          { opacity: 0, y: 20, scale: 0.94, duration: 0.44, ease: 'power2.in' },
          0.32
        );
      }
      if (folderHeadRef.current) {
        tl.to(folderHeadRef.current, { y: -34, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0);
      }
      if (folderFootRef.current) {
        tl.to(folderFootRef.current, { y: 18, opacity: 0, duration: 0.24, ease: 'power2.in' }, 0);
      }
      if (folderChromeRef.current) {
        tl.set(folderChromeRef.current, { visibility: 'hidden', display: 'none' }, 0.78);
      }
      if (shock1Ref.current && shock2Ref.current) {
        tl.fromTo(shock1Ref.current, { scale: 0.72, opacity: 0.75 }, { scale: 2.3, opacity: 0, duration: 0.78, ease: 'power3.out' }, 0)
          .fromTo(shock2Ref.current, { scale: 0.56, opacity: 0.52 }, { scale: 2.8, opacity: 0, duration: 0.86, ease: 'power3.out' }, 0.06);
      }

      // 4. SEAMLESS C∞ CONTINUOUS BEZIER FLIGHT ON THE EXACT 4 REAL .spread-media DOM ELEMENTS!
      //    Frame 0 = 100% identical to live hovered pixels & behind lid (z: 2..5) -> rises straight UP out of pocket -> clears lip (z: 30+) -> arcs directly into spread slot!
      const fanLiftX = [-92, -30, 32, 92];
      const fanLiftY = [-250, -295, -280, -240];
      const fanApexRot = [-11, -4, 4.5, 11.5];
      const isCompact = window.innerWidth <= 640;
      const liftScale = isCompact ? 0.65 : 1;

      mediaEls.forEach((el, idx) => {
        const snap = flight.cards[idx];
        const target = targets[idx];
        if (!snap || !target) return;

        const p0x = snap.cx - frameRect.left;
        const p0y = snap.cy - frameRect.top;
        const p2x = target.cx;
        const p2y = target.cy;

        // Control point sits directly ABOVE the open folder mouth so tangent at t=0 pulls straight UP out of the pocket!
        const p1x = p0x + (fanLiftX[idx] ?? 0) * liftScale;
        const p1y = p0y + (fanLiftY[idx] ?? -260) * liftScale;
        const apexRot = fanApexRot[idx] ?? 0;

        // Prepare pure absolute overlay on the real element (0px difference from pre-click hovered frame!)
        el.style.position = 'absolute';
        el.style.margin = '0';
        el.style.aspectRatio = 'auto';
        el.style.maxHeight = 'none';
        el.style.transformOrigin = 'center center';
        el.style.willChange = 'left, top, width, height, transform';

        const applyProgress = (rawT: number) => {
          const t = clamp01(rawT);
          const cx = quad(p0x, p1x, p2x, t);
          const cy = quad(p0y, p1y, p2y, t);

          // Grow smoothly after initial extraction lift so the card pulls out cleanly at folder width then expands into full spread
          const sizeT = clamp01((t - 0.14) / 0.86);
          const sizeEase = sizeT * sizeT * (3 - 2 * sizeT);
          const w = lerp(snap.w, target.w, sizeEase);
          const h = lerp(snap.h, target.h, sizeEase);

          // Continuous rotation: live hover angle -> subtle apex fan -> 0deg editorial settle
          const rot = quad(snap.rotDeg, apexRot, 0, t);
          const radius = lerp(snap.borderRadius || 10, 0, sizeEase);
          const borderMix = 1 - clamp01((t - 0.25) / 0.55);

          el.style.left = `${(cx - w / 2).toFixed(2)}px`;
          el.style.top = `${(cy - h / 2).toFixed(2)}px`;
          el.style.width = `${w.toFixed(2)}px`;
          el.style.height = `${h.toFixed(2)}px`;
          el.style.transform = `rotate(${rot.toFixed(2)}deg)`;
          el.style.borderRadius = `${radius.toFixed(2)}px`;
          el.style.borderWidth = `${(1 + borderMix).toFixed(2)}px`;
          el.style.borderColor = borderMix > 0.35 ? 'var(--bg)' : 'var(--line)';
          el.style.boxShadow =
            borderMix > 0.02
              ? `0 ${(14 + borderMix * 16).toFixed(1)}px ${(26 + borderMix * 28).toFixed(1)}px rgba(24, 26, 25, ${(borderMix * 0.22).toFixed(3)})`
              : 'none';
          // Stay BEHIND the front pine lid (z:6) until cleanly lifted past the folder mouth!
          el.style.zIndex = t < 0.28 ? String(2 + idx) : String(34 - idx);
        };

        // Paint Frame 0 synchronously BEFORE browser paints -> ZERO flicker, ZERO snap!
        applyProgress(0);

        const proxy = { t: 0 };
        tl.to(
          proxy,
          {
            t: 1,
            duration: 1.12,
            ease: 'power3.inOut',
            onUpdate: () => applyProgress(proxy.t),
          },
          idx * 0.055
        );
      });

      // 5. Glide in top rail & editorial typography smoothly right as each real spread lands
      if (railRef.current) {
        tl.fromTo(
          railRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.54, ease: 'power3.out', clearProps: 'transform,opacity' },
          0.38
        );
      }

      spreadCardRefs.current.forEach((article, idx) => {
        if (!article) return;
        const copyEls = Array.from(
          article.querySelectorAll<HTMLElement>('.spread-copy, .spread-center-head, .spread-center-foot')
        );
        if (copyEls.length) {
          tl.fromTo(
            copyEls,
            { y: 34, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.62, ease: 'power3.out', clearProps: 'transform,opacity' },
            0.52 + idx * 0.075
          );
        }
      });
    } else {
      // CLOSE / REPACK: Folder appears wide-open (-62deg), all 4 real spreads arc UP over the lip and tuck smoothly BEHIND the lid, then lid snaps shut!
      if (folderChromeRef.current) {
        gsap.set(folderChromeRef.current, { top: 0, display: 'block', visibility: 'visible' });
      }
      if (folderBackRef.current) {
        tl.fromTo(folderBackRef.current, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'power2.out' }, 0);
      }
      if (folderFrontRef.current) {
        gsap.set(folderFrontRef.current, { transformPerspective: 1200, rotateX: -62 });
        tl.fromTo(folderFrontRef.current, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0);
      }
      if (folderHeadRef.current) {
        tl.fromTo(folderHeadRef.current, { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 0.14);
      }
      if (folderFootRef.current) {
        tl.fromTo(folderFootRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' }, 0.2);
      }

      // Measure each card's exact target resting slot inside the sealed folder
      const sealedTargets = mediaEls.map(snapshotCard);
      const fanLiftX = [-82, -26, 28, 82];
      const fanLiftY = [-230, -270, -255, -220];
      const fanApexRot = [-10, -4, 4, 10];
      const isCompact = window.innerWidth <= 640;
      const liftScale = isCompact ? 0.65 : 1;

      mediaEls.forEach((el, idx) => {
        const startSnap = flight.cards[idx];
        const endSnap = sealedTargets[idx];
        if (!startSnap || !endSnap) return;

        // Keep far-below-fold spreads launching from just under the viewport so all 4 visibly cascade home!
        const p0x = startSnap.cx - frameRect.left;
        const rawP0y = startSnap.cy - frameRect.top;
        const maxStartY = frameRect.height + 160 + idx * 80;
        const p0y = Math.min(rawP0y, maxStartY);

        const p2x = endSnap.cx - frameRect.left;
        const p2y = endSnap.cy - frameRect.top;

        // Control point hovers right above the wide-open folder mouth so each card dives cleanly down INTO the pocket!
        const p1x = p2x + (fanLiftX[idx] ?? 0) * liftScale;
        const p1y = p2y + (fanLiftY[idx] ?? -240) * liftScale;
        const apexRot = fanApexRot[idx] ?? 0;

        el.style.position = 'absolute';
        el.style.margin = '0';
        el.style.aspectRatio = 'auto';
        el.style.maxHeight = 'none';
        el.style.transformOrigin = 'center center';
        el.style.willChange = 'left, top, width, height, transform';

        const applyReverse = (rawT: number) => {
          const t = clamp01(rawT);
          const cx = quad(p0x, p1x, p2x, t);
          const cy = quad(p0y, p1y, p2y, t);

          const sizeEase = t * t * (3 - 2 * t);
          const w = lerp(startSnap.w, endSnap.w, sizeEase);
          const h = lerp(startSnap.h, endSnap.h, sizeEase);
          const rot = quad(startSnap.rotDeg, apexRot, endSnap.rotDeg, t);
          const radius = lerp(startSnap.borderRadius, endSnap.borderRadius || 10, sizeEase);

          el.style.left = `${(cx - w / 2).toFixed(2)}px`;
          el.style.top = `${(cy - h / 2).toFixed(2)}px`;
          el.style.width = `${w.toFixed(2)}px`;
          el.style.height = `${h.toFixed(2)}px`;
          el.style.transform = `rotate(${rot.toFixed(2)}deg)`;
          el.style.borderRadius = `${radius.toFixed(2)}px`;
          el.style.borderWidth = `${(1 + sizeEase).toFixed(2)}px`;
          el.style.borderColor = sizeEase > 0.35 ? 'var(--bg)' : 'var(--line)';
          el.style.boxShadow = `0 ${(12 + (1 - sizeEase) * 14).toFixed(1)}px ${(26 + (1 - sizeEase) * 20).toFixed(1)}px rgba(24, 26, 25, 0.22)`;
          // Drop cleanly BEHIND the front pine lid (z:6) once poised above the mouth diving into the pocket!
          el.style.zIndex = t > 0.7 ? String(2 + idx) : String(30 + idx);
        };

        applyReverse(0);

        const proxy = { t: 0 };
        const reverseOrder = mediaEls.length - 1 - idx;
        tl.to(
          proxy,
          {
            t: 1,
            duration: 0.96,
            ease: 'power3.inOut',
            onUpdate: () => applyReverse(proxy.t),
          },
          reverseOrder * 0.065
        );
      });

      // Snap 3D hinged pine lid shut right after the last photo slides down inside the pocket!
      const snapAt = 0.96;
      if (folderFrontRef.current) {
        tl.to(
          folderFrontRef.current,
          { transformPerspective: 1200, rotateX: 0, duration: 0.46, ease: 'back.out(1.75)' },
          snapAt
        );
      }
      if (shock1Ref.current) {
        tl.fromTo(shock1Ref.current, { scale: 1.7, opacity: 0 }, { scale: 0.88, opacity: 0.62, duration: 0.22, ease: 'power2.out' }, snapAt)
          .to(shock1Ref.current, { scale: 1.45, opacity: 0, duration: 0.28, ease: 'power2.out' }, snapAt + 0.22);
      }
    }

    return () => {
      tl.kill();
    };
  }, [isOpen]);

  // Clear residual folder chrome inline props ONLY AFTER React commits isFlipping=false (CSS display:none is already active on .is-unboxed -> 0% flash risk!)
  useLayoutEffect(() => {
    if (isFlipping) return;
    if (folderChromeRef.current) gsap.set(folderChromeRef.current, { clearProps: 'top,visibility,display' });
    if (folderFrontRef.current) gsap.set(folderFrontRef.current, { clearProps: 'transform,opacity,visibility' });
    if (folderBackRef.current) gsap.set(folderBackRef.current, { clearProps: 'transform,opacity,visibility' });
    if (folderHeadRef.current) gsap.set(folderHeadRef.current, { clearProps: 'transform,opacity,visibility' });
    if (folderFootRef.current) gsap.set(folderFootRef.current, { clearProps: 'transform,opacity,visibility' });
  }, [isFlipping, isOpen]);

  // Sealed state: deliberate scroll unlock + 100% guaranteed fast-scroll catch on Desktop, Tablet & Mobile
  useEffect(() => {
    if (isOpen) return;
    const sec = sectionRef.current;
    if (!sec) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isLocked = () => performance.now() < repackLockUntilRef.current;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (isLocked() || isOpenRef.current || isAnimatingRef.current) return;
          if (self.direction === 1 && self.progress >= 0.78) {
            const fast = self.progress >= 0.96 || Math.abs(self.getVelocity()) > 2600;
            triggerOpen(fast);
          }
        },
        onLeave: () => {
          if (isLocked() || isOpenRef.current || isAnimatingRef.current) return;
          triggerOpen(true);
        },
      });
    }, sec);

    const onScrollCatch = () => {
      if (isOpenRef.current || isAnimatingRef.current) return;
      const rect = sec.getBoundingClientRect();
      if (rect.bottom < 80) {
        triggerOpen(true);
      }
    };
    window.addEventListener('scroll', onScrollCatch, { passive: true });
    onScrollCatch();

    return () => {
      window.removeEventListener('scroll', onScrollCatch);
      ctx.revert();
    };
  }, [isOpen, triggerOpen]);

  // Open state: bind zero-jump scroll parallax on spreads once flight finishes (engages smoothly only when user scrolls!)
  useEffect(() => {
    if (!isOpen || isFlipping) return;
    const list = spreadsListRef.current;
    if (!list) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ScrollTrigger.refresh();
      return;
    }

    const baseScrollY = window.scrollY;
    let userScrolled = false;

    const ctx = gsap.context(() => {
      list.querySelectorAll<HTMLElement>('[data-parallax-img]').forEach((img) => {
        const trigger = img.parentElement ?? img;
        const setScale = gsap.quickTo(img, 'scale', { duration: 0.45, ease: 'power2.out' });
        const setY = gsap.quickTo(img, 'yPercent', { duration: 0.45, ease: 'power2.out' });
        ScrollTrigger.create({
          trigger,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            if (!userScrolled) {
              if (Math.abs(window.scrollY - baseScrollY) < 4) return;
              userScrolled = true;
            }
            setScale(1.08 - self.progress * 0.08);
            setY(-3.5 + self.progress * 7);
          },
        });
      });

      list.querySelectorAll<HTMLElement>('[data-num-parallax]').forEach((num) => {
        const setX = gsap.quickTo(num, 'x', { duration: 0.45, ease: 'power2.out' });
        const setScale = gsap.quickTo(num, 'scale', { duration: 0.45, ease: 'power2.out' });
        ScrollTrigger.create({
          trigger: num.closest('.work-spread') ?? num,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            if (!userScrolled) {
              if (Math.abs(window.scrollY - baseScrollY) < 4) return;
              userScrolled = true;
            }
            setX(-16 + self.progress * 30);
            setScale(0.95 + self.progress * 0.08);
          },
        });
      });

      ScrollTrigger.refresh();
    }, list);

    return () => ctx.revert();
  }, [isOpen, isFlipping]);

  useEffect(() => () => { activeTlRef.current?.kill(); }, []);

  return (
    <section
      ref={sectionRef}
      className={`works works--monograph ${isOpen ? 'is-unboxed' : 'is-sealed'} ${isHovered && !isOpen ? 'is-folder-hover' : ''} ${isFlipping ? 'is-flipping' : ''}`}
      data-section="works-preview"
      aria-label="Selected works"
    >
      <div ref={frameRef} className="works-unified-frame">
        {/* 3D Folder Chrome — NO stacking context so the 4 REAL .spread-media items sit cleanly between back (z:1) & front lid (z:6)! */}
        <div
          ref={folderChromeRef}
          className="works-folder-chrome"
          aria-hidden={isOpen}
        >
          <div ref={folderHeadRef} className="works-folder-heading">
            <h2 className="works-folder-title">
              <span>MY WORK</span>
              <span className="works-folder-q">?</span>
              <StarburstGlyph className="works-folder-star" />
            </h2>
          </div>

          <div className="works-folder-shell">
            <span ref={shock1Ref} className="folder-shock folder-shock--1" aria-hidden="true" />
            <span ref={shock2Ref} className="folder-shock folder-shock--2" aria-hidden="true" />

            {/* Back pocket sits behind the 4 real spreads (z-index: 1) */}
            <div ref={folderBackRef} className="arch-folder-back" aria-hidden="true">
              <span className="arch-folder-tab">DOSSIER · 04</span>
            </div>

            {/* Hinged 3D front cover sits cleanly in front of the 4 real spreads (z-index: 6) */}
            <div ref={folderFrontRef} className="arch-folder-front" aria-hidden="true">
              <span className="arch-folder-front-top">
                <span className="arch-folder-code">GODDEV / ARCHIVE</span>
                <span className="arch-folder-count">04 FILES</span>
              </span>
              <span className="arch-folder-front-cta">
                <span>{isFlipping ? (isOpen ? 'UNPACKING...' : 'REPACKING...') : 'OPEN FOLDER'}</span>
                <span className="arch-folder-pill-arrow">{isFlipping && !isOpen ? '↺' : '↗'}</span>
              </span>
            </div>

            {/* Full-area clickable hit target for hover fan & click open */}
            <button
              type="button"
              className="arch-folder-hit"
              onClick={() => triggerOpen(false)}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocus={() => setIsHovered(true)}
              onBlur={() => setIsHovered(false)}
              disabled={isOpen || isFlipping}
              tabIndex={isOpen ? -1 : 0}
              aria-label="Open project archive folder to reveal 4 selected works"
            />
          </div>

          <div ref={folderFootRef} className="works-folder-foot">
            <span className="mono-meta">Click folder to unpack projects · or keep scrolling</span>
          </div>
        </div>

        {/* Open-state top rail */}
        <div className="container works-open-rail-wrap">
          <div ref={railRef} className="section-rail">
            <div className="works-rail-left">
              <span className="micro-label">Selected works</span>
              <button
                type="button"
                className="works-repack-btn"
                onClick={repackFolder}
                disabled={!isOpen || isFlipping}
              >
                Repack folder ↺
              </button>
            </div>
            <Magnet padding={36} magnetStrength={4} maxOffset={6}>
              <Link to="/works" className="text-arrow-link">
                All 04 case files →
              </Link>
            </Magnet>
          </div>
        </div>

        {/* ONE SINGLE UNIFIED SPREADS CONTAINER — THE 4 REAL SPREADS LIVE INSIDE THE FOLDER & ARC DIRECTLY TO PAGE SLOTS! */}
        <div ref={spreadsListRef} className="container works-spreads">
          {spreads.map((item, idx) => {
            const layoutClass = SPREAD_LAYOUTS[idx] ?? 'work-spread--split-right';
            const num = String(idx + 1).padStart(2, '0');
            const isCentered = layoutClass === 'work-spread--centered';
            const mediaFirst =
              layoutClass === 'work-spread--split-left' || layoutClass === 'work-spread--wide-left';

            const mediaEl = (
              <div className="spread-media-slot">
                <Link
                  ref={(el) => { spreadMediaRefs.current[idx] = el; }}
                  to={item.route}
                  className={`spread-media spread-media--slot-${idx}`}
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={`Inspect ${item.title} case file`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="eager"
                    decoding="async"
                    data-parallax-img
                  />
                  <span className="spread-media-hud" aria-hidden="true">
                    <CrosshairGlyph className="spread-corner-cross" />
                    <span className="spread-media-tag">INSPECT {item.doc} ↗</span>
                  </span>
                </Link>
              </div>
            );

            if (isCentered) {
              return (
                <article
                  key={item.doc}
                  ref={(el) => { spreadCardRefs.current[idx] = el; }}
                  className={`work-spread ${layoutClass} work-spread--idx-${idx}`}
                >
                  <header className="spread-center-head">
                    <div className="spread-kicker spread-kicker--center">
                      <span className="spread-num" data-num-parallax>{num}</span>
                      <span className="mono-meta">
                        {item.doc} · {item.subtitle}
                      </span>
                    </div>
                    <h3 className="spread-title">{item.title}</h3>
                  </header>

                  {mediaEl}

                  <div className="spread-center-foot">
                    <span className="spread-metric">{item.metric}</span>
                    <p className="spread-summary">{item.summary}</p>
                    <p className="spread-stack">{item.stack}</p>
                    <div className="spread-cta">
                      <Magnet padding={36} magnetStrength={4} maxOffset={6}>
                        <Link to={item.route} className="text-arrow-link">
                          Inspect case file ↗
                        </Link>
                      </Magnet>
                    </div>
                  </div>
                </article>
              );
            }

            const copyEl = (
              <div className="spread-copy">
                <div className="spread-kicker">
                  <span className="spread-num" data-num-parallax>{num}</span>
                  <div className="spread-kicker-meta">
                    <span className="mono-meta">{item.doc}</span>
                    <span className="mono-meta">{item.subtitle}</span>
                  </div>
                </div>

                <h3 className="spread-title">{item.title}</h3>

                <div className="spread-details">
                  <span className="spread-metric">{item.metric}</span>
                  <p className="spread-summary">{item.summary}</p>
                  <p className="spread-stack">{item.stack}</p>
                  <div className="spread-cta">
                    <Magnet padding={36} magnetStrength={4} maxOffset={6}>
                      <Link to={item.route} className="text-arrow-link">
                        Inspect case file ↗
                      </Link>
                    </Magnet>
                  </div>
                </div>
              </div>
            );

            return (
              <article
                key={item.doc}
                ref={(el) => { spreadCardRefs.current[idx] = el; }}
                className={`work-spread ${layoutClass} work-spread--idx-${idx}`}
              >
                {mediaFirst ? (
                  <>
                    {mediaEl}
                    {copyEl}
                  </>
                ) : (
                  <>
                    {copyEl}
                    {mediaEl}
                  </>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
