const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let introDone = prefersReducedMotion();
let routeCurtainActive = false;

const introListeners = new Set<() => void>();
const stageListeners = new Set<() => void>();

function flushStageIfReady(): void {
  if (!introDone || routeCurtainActive) return;
  const cbs = Array.from(stageListeners);
  stageListeners.clear();
  cbs.forEach((fn) => fn());
}

export function isIntroDone(): boolean {
  return introDone;
}

export function markIntroDone(): void {
  if (introDone) return;
  introDone = true;
  const cbs = Array.from(introListeners);
  introListeners.clear();
  cbs.forEach((fn) => fn());
  flushStageIfReady();
}

export function onIntroReady(cb: () => void): () => void {
  if (introDone) {
    cb();
    return () => {};
  }
  introListeners.add(cb);
  return () => {
    introListeners.delete(cb);
  };
}

export function beginRouteCurtain(): void {
  if (prefersReducedMotion()) return;
  routeCurtainActive = true;
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('is-route-curtain');
  }
}

export function endRouteCurtain(): void {
  if (!routeCurtainActive) {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('is-route-curtain');
    }
    return;
  }
  routeCurtainActive = false;
  // Run all stage entrance animations synchronously FIRST (sets inline hidden start frames)
  // BEFORE removing the CSS curtain hold so lazy-loaded pages never flash for 1 frame!
  flushStageIfReady();
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('is-route-curtain');
  }
}

export function isStageReady(): boolean {
  return introDone && !routeCurtainActive;
}

/** Fires once BOTH the initial loading screen AND any active route-transition curtain have finished opening */
export function onStageReady(cb: () => void): () => void {
  if (isStageReady()) {
    cb();
    return () => {};
  }
  stageListeners.add(cb);
  return () => {
    stageListeners.delete(cb);
  };
}
