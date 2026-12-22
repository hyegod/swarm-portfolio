export function SignatureSvg({ variant }: { variant: 'hero' | 'gf' | 'colophon' }) {
  if (variant === 'hero') {
    return (
      <svg className="hero-signature" data-sig-draw viewBox="0 0 680 280" fill="none" aria-hidden="true">
        <path
          d="M118 76 C68 128, 38 212, 86 226 C126 238, 174 176, 152 138 C132 104, 88 158, 146 156 C198 154, 198 124, 186 158 C176 184, 212 186, 224 148 C236 112, 266 118, 256 158 C246 196, 286 194, 304 140 C318 96, 344 58, 338 96 C332 138, 314 198, 342 184 C368 170, 368 124, 388 126 C408 128, 384 188, 412 178 C438 168, 446 122, 464 134 C478 144, 462 184, 494 166"
          stroke="#FF6BB5" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"
        />
        <path d="M524 68 C518 82, 514 94, 510 106" stroke="#FF6BB5" strokeWidth="9" strokeLinecap="round" />
        <path d="M542 94 C558 58, 608 58, 594 98 C582 134, 524 152, 520 176 L588 172" stroke="#FF6BB5" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M648 64 C612 96, 596 144, 616 172 C632 192, 666 168, 654 142 C644 120, 616 138, 614 162" stroke="#FF6BB5" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (variant === 'gf') {
    return (
      <svg className="gf-sig" data-sig-draw viewBox="0 0 180 76" fill="none" aria-hidden="true">
        <path
          d="M54 16 C28 12, 12 36, 20 56 C28 72, 58 64, 62 42 L42 42 M62 42 C72 28, 92 14, 114 14 M94 16 L84 64 M84 40 L122 36 M124 54 C140 50, 156 38, 168 32"
          stroke="#FF6BB5" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg className="mini-sig" data-sig-draw viewBox="0 0 260 66" fill="none" aria-hidden="true">
      <path
        d="M12 48 C34 10, 62 12, 48 44 C36 68, 76 18, 92 42 C104 60, 128 16, 146 38 C164 60, 186 24, 212 34 C228 40, 240 26, 248 22"
        stroke="#FF6BB5" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}
