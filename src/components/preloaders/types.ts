export type PreloaderId = 'crane' | 'plumb' | 'bridge' | 'compiler';

export interface PreloaderMeta {
  id: PreloaderId;
  num: string;
  label: string;
  shortLabel: string;
}

export const PRELOADER_CONCEPTS: PreloaderMeta[] = [
  { id: 'crane', num: '01', label: 'SEISMIC CRANE', shortLabel: 'CRANE' },
  { id: 'plumb', num: '02', label: 'PLUMB-BOB ♦', shortLabel: 'PLUMB' },
  { id: 'bridge', num: '03', label: 'BRIDGE SPAN', shortLabel: 'BRIDGE' },
  { id: 'compiler', num: '04', label: 'CODE TRUSS', shortLabel: 'CODE' },
];

export interface PreloaderStageProps {
  onProgress: (pct: number) => void;
  onComplete: () => void;
  onIntroUnlock: () => void;
}
