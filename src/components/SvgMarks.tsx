import type { SVGProps } from 'react';

export function GoddevMarkSvg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      {/* Architectural structural diamond frame + precision cross-bracing */}
      <polygon
        points="14,2 26,14 14,26 2,14"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="miter"
      />
      <path
        d="M14 2V9M14 19V26M2 14H9M19 14H26"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.55"
      />
      {/* Precision electric-pink structural node */}
      <rect
        x="11"
        y="11"
        width="6"
        height="6"
        transform="rotate(45 14 14)"
        fill="#FF6BB5"
      />
    </svg>
  );
}

export function StarburstGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <path
        d="M32 2L37.8 21.2L53.2 10.8L42.8 26.2L62 32L42.8 37.8L53.2 53.2L37.8 42.8L32 62L26.2 42.8L10.8 53.2L21.2 37.8L2 32L21.2 26.2L10.8 10.8L26.2 21.2L32 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AxisGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="3.5" />
      <rect x="21" y="21" width="22" height="22" fill="currentColor" />
    </svg>
  );
}

export function SplitDialGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <path d="M32 4A28 28 0 0 1 60 32H36V4H32Z" fill="currentColor" />
      <path d="M4 32A28 28 0 0 1 28 4.3V28H4V32Z" fill="currentColor" opacity="0.45" />
      <path d="M60 36A28 28 0 0 1 36 59.7V36H60Z" fill="currentColor" opacity="0.45" />
      <path d="M28 60A28 28 0 0 1 4 36H28V60Z" fill="currentColor" />
    </svg>
  );
}

export function CrosshairGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 2V22M2 12H22" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function OrbitalSealSvg({ className = '' }: { className?: string }) {
  return (
    <div className={`orbital-seal ${className}`.trim()} aria-hidden="true">
      <svg className="orbital-seal-ring" viewBox="0 0 160 160" fill="none">
        <defs>
          <path
            id="goddev-seal-circle"
            d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
          />
        </defs>
        <text className="orbital-seal-text">
          <textPath href="#goddev-seal-circle" startOffset="0%">
            AVAILABLE FOR WORK • MAKASSAR GMT+8 •
          </textPath>
        </text>
      </svg>
      <span className="orbital-seal-core">
        <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
          <path
            d="M7 17L17 7M17 7H8.5M17 7V15.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
        </svg>
      </span>
    </div>
  );
}

export function DisciplineIconSvg({ num }: { num: string }) {
  switch (num) {
    case '01':
      // Structural & Seismic: Truss triangle + seismic wave
      return (
        <svg className="disc-svg-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M6 38L24 8L42 38H6Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path d="M15 23H33M24 8V38" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
          <path
            className="disc-svg-accent"
            d="M4 30H13L18 22L24 34L30 18L35 30H44"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case '02':
      // BIM & Geospatial: Concentric topographic contours + datum tick
      return (
        <svg className="disc-svg-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="19" ry="13" stroke="currentColor" strokeWidth="1.8" opacity="0.45" />
          <ellipse cx="24" cy="24" rx="13" ry="8.5" stroke="currentColor" strokeWidth="1.8" opacity="0.72" />
          <ellipse className="disc-svg-accent" cx="24" cy="24" rx="6.5" ry="4" stroke="currentColor" strokeWidth="2.2" />
          <path d="M24 5V11M24 37V43M5 24H11M37 24H43" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case '03':
      // Full-Stack Web: 3x3 precision modular node matrix
      return (
        <svg className="disc-svg-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="9" height="9" fill="currentColor" />
          <rect x="19.5" y="7" width="9" height="9" stroke="currentColor" strokeWidth="1.8" />
          <rect x="32" y="7" width="9" height="9" fill="currentColor" opacity="0.45" />
          <rect x="7" y="19.5" width="9" height="9" stroke="currentColor" strokeWidth="1.8" />
          <rect className="disc-svg-accent-fill" x="19.5" y="19.5" width="9" height="9" fill="currentColor" />
          <rect x="32" y="19.5" width="9" height="9" stroke="currentColor" strokeWidth="1.8" />
          <rect x="7" y="32" width="9" height="9" fill="currentColor" opacity="0.45" />
          <rect x="19.5" y="32" width="9" height="9" stroke="currentColor" strokeWidth="1.8" />
          <rect x="32" y="32" width="9" height="9" fill="currentColor" />
        </svg>
      );
    case '04':
      // Mobile & Cloud: Orbital telemetry rings
      return (
        <svg className="disc-svg-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(-28 24 24)" stroke="currentColor" strokeWidth="1.8" />
          <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(28 24 24)" stroke="currentColor" strokeWidth="1.8" opacity="0.6" />
          <circle className="disc-svg-accent-fill" cx="24" cy="24" r="5" fill="currentColor" />
        </svg>
      );
    default:
      // 05 Creative 3D & Media: Isometric wireframe cube
      return (
        <svg className="disc-svg-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon
            points="24,5 41,14.5 41,33.5 24,43 7,33.5 7,14.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path d="M7 14.5L24 24L41 14.5M24 24V43" stroke="currentColor" strokeWidth="1.8" />
          <circle className="disc-svg-accent-fill" cx="24" cy="24" r="3.5" fill="currentColor" />
        </svg>
      );
  }
}
