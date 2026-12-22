import { Fragment, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onStageReady } from '../utils/introGate';

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface TextRevealProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  mode?: 'words' | 'chars';
  className?: string;
  id?: string;
  stagger?: number;
  duration?: number;
  delay?: number;
  hero?: boolean;
  ariaHidden?: boolean;
}

/**
 * Editorial masked split-text reveal modeled after hyegod/portfolio-goddev-final:
 * - Hero words use GPU-only transform + opacity (zero blur) after fonts settle for 60 FPS entrance
 * - Scroll-triggered headings below the fold use masked slide + tilt + blur(12px) on desktop
 * - Two-trigger off-screen silent bidirectional reset (replays cleanly on both scroll-down & scroll-up)
 */
export function TextReveal({
  children,
  as = 'p',
  mode = 'words',
  className = '',
  id,
  stagger,
  duration = 1.05,
  delay = 0,
  hero = false,
  ariaHidden,
}: TextRevealProps) {
  const rootRef = useRef<HTMLElement>(null);
  const words = children.split(/\s+/).filter(Boolean);
  const effectiveStagger = stagger ?? (mode === 'chars' ? 0.032 : 0.065);

  useIsoLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const units = el.querySelectorAll<HTMLElement>('.tr-word');
    if (!units.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(units, { yPercent: 0, rotateZ: 0, opacity: 1, filter: 'none' });
      return;
    }

    const isTouchOrCoarse = window.matchMedia('(pointer: coarse), (hover: none)').matches;
    const gpuOnly = hero || isTouchOrCoarse;

    const fromVars = gpuOnly
      ? {
          yPercent: 108,
          rotateZ: mode === 'chars' ? 2.4 : 1.4,
          opacity: 0.001,
          willChange: 'transform, opacity',
        }
      : {
          yPercent: 108,
          rotateZ: mode === 'chars' ? 3.2 : 1.8,
          opacity: 0.001,
          filter: 'blur(12px)',
          willChange: 'transform, opacity, filter',
        };
    const toVars = gpuOnly
      ? {
          yPercent: 0,
          rotateZ: 0,
          opacity: 1,
          duration,
          delay,
          stagger: effectiveStagger,
          ease: 'power3.out',
          clearProps: 'willChange',
        }
      : {
          yPercent: 0,
          rotateZ: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration,
          delay,
          stagger: effectiveStagger,
          ease: 'power3.out',
          clearProps: 'filter,willChange',
        };

    let cancelled = false;
    let unsubStage: (() => void) | null = null;
    let scrollCtx: gsap.Context | null = null;

    // Keep text hidden synchronously so neither font load nor closed route curtain ever causes a premature reveal
    gsap.set(units, fromVars);

    const mountAnimations = () => {
      if (cancelled) return;
      scrollCtx = gsap.context(() => {
        if (hero) {
          let hasLeft = false;
          gsap.fromTo(units, fromVars, toVars);

          ScrollTrigger.create({
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            onLeave: () => {
              hasLeft = true;
              gsap.killTweensOf(units);
              gsap.set(units, fromVars);
            },
            onLeaveBack: () => {
              hasLeft = true;
              gsap.killTweensOf(units);
              gsap.set(units, fromVars);
            },
          });

          ScrollTrigger.create({
            trigger: el,
            start: 'top 95%',
            end: 'bottom 5%',
            onEnter: () => {
              if (!hasLeft) return;
              hasLeft = false;
              gsap.fromTo(units, fromVars, { ...toVars, delay: 0.05 });
            },
            onEnterBack: () => {
              if (!hasLeft) return;
              hasLeft = false;
              gsap.fromTo(units, fromVars, { ...toVars, delay: 0.05 });
            },
          });
          return;
        }

        gsap.set(units, fromVars);
        const anim = gsap.to(units, { ...toVars, paused: true });

        ScrollTrigger.create({
          trigger: el,
          start: 'top 95%',
          end: 'bottom 5%',
          onEnter: () => anim.play(),
          onEnterBack: () => anim.play(),
        });

        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          onLeave: () => {
            anim.pause(0);
            gsap.set(units, fromVars);
          },
          onLeaveBack: () => {
            anim.pause(0);
            gsap.set(units, fromVars);
          },
        });
      }, el);
    };

    document.fonts.ready.then(() => {
      if (cancelled) return;
      unsubStage = onStageReady(() => {
        if (cancelled) return;
        mountAnimations();
      });
    });

    return () => {
      cancelled = true;
      unsubStage?.();
      scrollCtx?.revert();
    };
  }, [children, mode, duration, delay, effectiveStagger, hero]);

  const Tag = as;

  return (
    <Tag ref={rootRef as React.RefObject<never>} id={id} className={className} aria-hidden={ariaHidden}>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          {mode === 'chars' ? (
            <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {Array.from(word).map((ch, cIdx) => (
                <span key={cIdx} className="tr-mask">
                  <span className="tr-word">{ch}</span>
                </span>
              ))}
            </span>
          ) : (
            <span className="tr-mask">
              <span className="tr-word">{word}</span>
            </span>
          )}
          {idx < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/**
 * Scroll-scrubbed reading illumination modeled after hyegod/portfolio-goddev-final:
 * Each word smoothly illuminates opacity 0.16 -> 1 tied directly to scroll wheel position.
 */
export function ScrubTextHighlight({
  children,
  as = 'p',
  className = '',
  id,
}: {
  children: string;
  as?: 'p' | 'h2' | 'div';
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const words = children.trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tokens = el.querySelectorAll<HTMLElement>('[data-scrub-word]');
    if (!tokens.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(tokens, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        tokens,
        { opacity: 0.16, y: 6 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            end: 'bottom 52%',
            scrub: 0.85,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [children]);

  const Tag = as;

  return (
    <Tag ref={ref as React.RefObject<never>} id={id} className={className}>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span data-scrub-word style={{ display: 'inline-block' }}>
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
