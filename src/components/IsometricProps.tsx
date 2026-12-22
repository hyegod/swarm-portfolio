export type IsoPropKind = 'bolt' | 'code' | 'truss' | 'cube' | 'cursor' | 'spark3d';

export function IsometricPropSvg({ kind }: { kind: IsoPropKind }) {
  switch (kind) {
    case 'bolt':
      // Chunky 3D extruded isometric voxel lightning bolt
      return (
        <svg viewBox="0 0 120 140" fill="none" aria-hidden="true">
          {/* 3D dark extrusion shadow */}
          <path
            d="M68 12 L24 76 H58 L46 130 L102 60 H68 L80 12 Z"
            transform="translate(10 8)"
            fill="#181A19"
          />
          {/* Mid-layer bevel step */}
          <path
            d="M68 12 L24 76 H58 L46 130 L102 60 H68 L80 12 Z"
            transform="translate(5 4)"
            fill="#B8216C"
          />
          {/* Front luminous face */}
          <path
            d="M68 12 L24 76 H58 L46 130 L102 60 H68 L80 12 Z"
            fill="#FF6BB5"
            stroke="#181A19"
            strokeWidth="3.5"
            strokeLinejoin="miter"
          />
          {/* Voxel pixel facet highlights */}
          <rect x="52" y="34" width="10" height="10" fill="#EBE9E3" opacity="0.65" />
          <rect x="42" y="48" width="10" height="10" fill="#EBE9E3" opacity="0.45" />
          <rect x="62" y="72" width="10" height="10" fill="#EBE9E3" opacity="0.5" />
        </svg>
      );

    case 'code':
      // 3D extruded isometric </> voxel code brackets
      return (
        <svg viewBox="0 0 156 108" fill="none" aria-hidden="true">
          <g transform="translate(8 7)" fill="#181A19">
            <path d="M46 22 L12 54 L46 86 L58 74 L36 54 L58 34 Z" />
            <path d="M88 16 L66 92 L78 96 L100 20 Z" />
            <path d="M110 22 L144 54 L110 86 L98 74 L120 54 L98 34 Z" />
          </g>
          <g fill="#EBE9E3" stroke="#181A19" strokeWidth="3.5" strokeLinejoin="miter">
            <path d="M46 22 L12 54 L46 86 L58 74 L36 54 L58 34 Z" />
            <path d="M88 16 L66 92 L78 96 L100 20 Z" fill="#FF6BB5" />
            <path d="M110 22 L144 54 L110 86 L98 74 L120 54 L98 34 Z" />
          </g>
        </svg>
      );

    case 'truss':
      // 3D isometric steel bridge truss prism
      return (
        <svg viewBox="0 0 148 110" fill="none" aria-hidden="true">
          <g transform="translate(8 7)">
            <path d="M14 84 L44 26 L74 84 L104 26 L134 84 Z" stroke="#181A19" strokeWidth="10" strokeLinejoin="miter" />
            <line x1="14" y1="84" x2="134" y2="84" stroke="#181A19" strokeWidth="10" />
            <line x1="44" y1="26" x2="104" y2="26" stroke="#181A19" strokeWidth="10" />
          </g>
          <path d="M14 84 L44 26 L74 84 L104 26 L134 84" stroke="#EBE9E3" strokeWidth="7" strokeLinejoin="miter" />
          <line x1="14" y1="84" x2="134" y2="84" stroke="#FF6BB5" strokeWidth="7" />
          <line x1="44" y1="26" x2="104" y2="26" stroke="#FF6BB5" strokeWidth="7" />
          {[
            [14, 84],
            [44, 26],
            [74, 84],
            [104, 26],
            [134, 84],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#181A19" stroke="#EBE9E3" strokeWidth="2.5" />
          ))}
        </svg>
      );

    case 'cube':
      // Chunky 3D isometric architectural block
      return (
        <svg viewBox="0 0 124 132" fill="none" aria-hidden="true">
          {/* Top face */}
          <polygon points="62,12 110,38 62,64 14,38" fill="#EBE9E3" stroke="#181A19" strokeWidth="3.5" strokeLinejoin="miter" />
          {/* Left face */}
          <polygon points="14,38 62,64 62,118 14,92" fill="#23332E" stroke="#181A19" strokeWidth="3.5" strokeLinejoin="miter" />
          {/* Right face */}
          <polygon points="110,38 62,64 62,118 110,92" fill="#FF6BB5" stroke="#181A19" strokeWidth="3.5" strokeLinejoin="miter" />
          {/* Grid bevel ticks */}
          <path d="M38 51 V105 M86 51 V105 M14 65 L62 91 L110 65" stroke="#181A19" strokeWidth="2" opacity="0.45" />
        </svg>
      );

    case 'cursor':
      // Chunky 3D extruded pointer arrow
      return (
        <svg viewBox="0 0 112 124" fill="none" aria-hidden="true">
          <path
            d="M22 14 L94 62 L58 70 L74 106 L58 114 L42 78 L22 96 Z"
            transform="translate(9 8)"
            fill="#181A19"
          />
          <path
            d="M22 14 L94 62 L58 70 L74 106 L58 114 L42 78 L22 96 Z"
            fill="#EBE9E3"
            stroke="#181A19"
            strokeWidth="3.8"
            strokeLinejoin="miter"
          />
          <path d="M32 30 L74 58 L50 63 Z" fill="#FF6BB5" opacity="0.8" />
        </svg>
      );

    default:
      // 3D extruded 4-point diamond star prism
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <path
            d="M60 8 L74 46 L112 60 L74 74 L60 112 L46 74 L8 60 L46 46 Z"
            transform="translate(8 7)"
            fill="#181A19"
          />
          <path
            d="M60 8 L74 46 L112 60 L74 74 L60 112 L46 74 L8 60 L46 46 Z"
            fill="#FF6BB5"
            stroke="#181A19"
            strokeWidth="3.5"
            strokeLinejoin="miter"
          />
          <polygon points="60,24 68,52 96,60 68,68 60,96 52,68 24,60 52,52" fill="#EBE9E3" opacity="0.7" />
        </svg>
      );
  }
}
