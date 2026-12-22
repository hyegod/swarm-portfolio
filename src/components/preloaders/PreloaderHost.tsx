import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isIntroDone, markIntroDone } from '../../utils/introGate';
import { PRELOADER_CONCEPTS, type PreloaderId } from './types';
import { CraneStage } from './CraneStage';
import { PlumbBobStage } from './PlumbBobStage';
import { BridgeStage } from './BridgeStage';
import { CompilerStage } from './CompilerStage';
import '../../styles/preloader.css';

const STORAGE_KEY = 'goddev_preloader_concept';

function resolveInitialConcept(): PreloaderId {
  if (typeof window === 'undefined') return 'crane';
  const params = new URLSearchParams(window.location.search);
  const q = params.get('intro')?.toLowerCase();
  if (q === '1' || q === 'crane') return 'crane';
  if (q === '2' || q === 'plumb') return 'plumb';
  if (q === '3' || q === 'bridge') return 'bridge';
  if (q === '4' || q === 'compiler' || q === 'code') return 'compiler';

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as PreloaderId | null;
    if (saved && PRELOADER_CONCEPTS.some((c) => c.id === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'crane';
}

export function PreloaderHost() {
  const [concept, setConcept] = useState<PreloaderId>(resolveInitialConcept);
  const [open, setOpen] = useState(() => !isIntroDone());
  const [runKey, setRunKey] = useState(0);
  const [percent, setPercent] = useState(0);
  const [dockVisible, setDockVisible] = useState(true);

  const hostRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const closingRef = useRef(false);

  const persistConcept = (id: PreloaderId) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  const resetProgress = useCallback(() => {
    setPercent(0);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  const launchConcept = useCallback(
    (id: PreloaderId) => {
      closingRef.current = false;
      persistConcept(id);
      setConcept(id);
      resetProgress();
      if (hostRef.current) {
        gsap.killTweensOf(hostRef.current);
        hostRef.current.style.background = '';
        gsap.set(hostRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      }
      setOpen(true);
      setRunKey((k) => k + 1);
    },
    [resetProgress]
  );

  const handleProgress = useCallback((val: number) => {
    const p = Math.min(100, Math.max(0, Math.round(val)));
    setPercent(p);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${(p / 100).toFixed(4)})`;
    }
  }, []);

  const handleIntroUnlock = useCallback(() => {
    markIntroDone();
  }, []);

  const handleComplete = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    markIntroDone();
    document.body.style.overflow = '';
    setOpen(false);
  }, []);

  const handleSkip = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    markIntroDone();

    const host = hostRef.current;
    if (!host) {
      document.body.style.overflow = '';
      setOpen(false);
      return;
    }

    gsap.killTweensOf(host);
    gsap.to(host, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.58,
      ease: 'expo.inOut',
      onComplete: () => {
        document.body.style.overflow = '';
        setOpen(false);
      },
    });
  }, []);

  // Body scroll lock & keyboard shortcuts (1-4 switch, R replay, Esc skip) while overlay is open
  useEffect(() => {
    if (!open) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      handleComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSkip();
      else if (e.key === '1') launchConcept('crane');
      else if (e.key === '2') launchConcept('plumb');
      else if (e.key === '3') launchConcept('bridge');
      else if (e.key === '4') launchConcept('compiler');
      else if (e.key === 'r' || e.key === 'R') launchConcept(concept);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, concept, handleSkip, handleComplete, launchConcept]);

  return (
    <>
      {open && (
        <div
          ref={hostRef}
          className="pre-host"
          role="status"
          aria-live="polite"
          aria-label="Loading Godlift Farrelio portfolio"
        >
          <div className="pre-grid-bg" aria-hidden="true" />

          {/* Minimal Top Bar: Interactive 4-Concept Switcher + Replay + Skip */}
          <div className="pre-topbar">
            <div className="pre-switcher" role="group" aria-label="Switch loading screen concept">
              {PRELOADER_CONCEPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pre-switch-btn ${concept === item.id ? 'is-active' : ''}`}
                  aria-pressed={concept === item.id}
                  onClick={() => launchConcept(item.id)}
                >
                  <span className="pre-switch-num">{item.num}</span>
                  <span className="pre-switch-full">{item.label}</span>
                  <span className="pre-switch-short">{item.shortLabel}</span>
                </button>
              ))}
              <button
                type="button"
                className="pre-replay-btn"
                onClick={() => launchConcept(concept)}
                title="Replay current loading screen (R)"
                aria-label="Replay current loading screen"
              >
                ↻
              </button>
            </div>

            <button
              type="button"
              className="pre-skip-btn"
              onClick={handleSkip}
              aria-label="Skip loading intro"
            >
              SKIP ↗
            </button>
          </div>

          {/* Active Concept Stage (re-mounts cleanly on concept switch or replay) */}
          {concept === 'crane' && (
            <CraneStage
              key={`crane-${runKey}`}
              onProgress={handleProgress}
              onIntroUnlock={handleIntroUnlock}
              onComplete={handleComplete}
            />
          )}
          {concept === 'plumb' && (
            <PlumbBobStage
              key={`plumb-${runKey}`}
              onProgress={handleProgress}
              onIntroUnlock={handleIntroUnlock}
              onComplete={handleComplete}
            />
          )}
          {concept === 'bridge' && (
            <BridgeStage
              key={`bridge-${runKey}`}
              onProgress={handleProgress}
              onIntroUnlock={handleIntroUnlock}
              onComplete={handleComplete}
            />
          )}
          {concept === 'compiler' && (
            <CompilerStage
              key={`compiler-${runKey}`}
              onProgress={handleProgress}
              onIntroUnlock={handleIntroUnlock}
              onComplete={handleComplete}
            />
          )}

          {/* Clean Centered Bottom Progress Bar */}
          <div className="pre-bottombar">
            <div className="pre-progress-track" aria-hidden="true">
              <span ref={progressBarRef} className="pre-progress-fill" />
            </div>
            <span className="pre-percent">{String(percent).padStart(3, '0')}%</span>
          </div>
        </div>
      )}

      {/* Discreet Post-Intro Floating Switcher Pill so you can preview & compare 01-04 anytime without refreshing */}
      {!open && dockVisible && (
        <aside className="pre-lab-dock" aria-label="Preview loading screen concepts">
          <span className="pre-lab-tag">INTRO</span>
          {PRELOADER_CONCEPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pre-lab-btn ${concept === item.id ? 'is-active' : ''}`}
              title={`Preview ${item.num} ${item.label}`}
              onClick={() => launchConcept(item.id)}
            >
              {item.num}
            </button>
          ))}
          <button
            type="button"
            className="pre-lab-close"
            onClick={() => setDockVisible(false)}
            aria-label="Hide intro switcher"
            title="Hide switcher"
          >
            ×
          </button>
        </aside>
      )}
    </>
  );
}
