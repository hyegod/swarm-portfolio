import { WorkItem } from '../data/portfolio';

export function BlueprintSvg({ id }: { id: WorkItem['blueprintId'] }) {
  if (id === 'struxflow') {
    return (
      <svg viewBox="0 0 640 400" fill="none" stroke="#EBE9E3" strokeWidth="1.3" aria-hidden="true">
        <line x1="28" y1="304" x2="612" y2="304" strokeWidth="2" />
        <path d="M196 304 L218 76 L240 304" strokeWidth="2" />
        <path d="M400 304 L422 76 L444 304" strokeWidth="2" />
        <g stroke="#FF6BB5" strokeWidth="1.15" strokeOpacity="0.9">
          <line x1="218" y1="88" x2="54" y2="304" /><line x1="218" y1="116" x2="96" y2="304" />
          <line x1="218" y1="146" x2="142" y2="304" /><line x1="218" y1="88" x2="320" y2="304" />
          <line x1="218" y1="120" x2="282" y2="304" /><line x1="422" y1="88" x2="320" y2="304" />
          <line x1="422" y1="120" x2="358" y2="304" /><line x1="422" y1="88" x2="586" y2="304" />
          <line x1="422" y1="116" x2="544" y2="304" /><line x1="422" y1="146" x2="498" y2="304" />
        </g>
        <path d="M60 330 Q320 364 580 330" strokeDasharray="5 5" strokeOpacity="0.45" />
      </svg>
    );
  }
  if (id === 'towercore') {
    return (
      <svg viewBox="0 0 400 460" fill="none" stroke="#EBE9E3" strokeWidth="1.3" aria-hidden="true">
        <rect x="122" y="48" width="156" height="364" strokeWidth="1.8" />
        <path d="M122 48 L278 139 L122 230 L278 321 L122 412" stroke="#FF6BB5" strokeWidth="1.3" />
        <path d="M278 48 L122 139 L278 230 L122 321 L278 412" strokeOpacity="0.7" />
        <line x1="122" y1="94" x2="278" y2="94" strokeOpacity="0.3" /><line x1="122" y1="139" x2="278" y2="139" strokeOpacity="0.3" />
        <line x1="122" y1="184" x2="278" y2="184" strokeOpacity="0.3" /><line x1="122" y1="230" x2="278" y2="230" strokeOpacity="0.3" />
        <line x1="122" y1="276" x2="278" y2="276" strokeOpacity="0.3" /><line x1="122" y1="321" x2="278" y2="321" strokeOpacity="0.3" />
        <line x1="122" y1="366" x2="278" y2="366" strokeOpacity="0.3" />
        <path d="M312 412 Q326 230 356 48" stroke="#FF6BB5" strokeDasharray="5 4" strokeWidth="1.8" />
        <circle cx="356" cy="48" r="4" fill="#FF6BB5" />
      </svg>
    );
  }
  if (id === 'terragrid') {
    return (
      <svg viewBox="0 0 420 380" fill="none" stroke="#EBE9E3" strokeWidth="1.2" aria-hidden="true">
        <path d="M24 260 Q110 150 210 205 T396 140" />
        <path d="M24 290 Q120 185 218 238 T396 172" strokeOpacity="0.7" />
        <path d="M24 230 Q100 120 202 174 T396 112" stroke="#FF6BB5" strokeWidth="1.5" />
        <path d="M24 198 Q94 90 194 146 T396 82" strokeOpacity="0.45" />
        <path d="M24 320 Q130 220 226 270 T396 208" strokeDasharray="4 4" strokeOpacity="0.45" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 640 340" fill="none" stroke="#EBE9E3" strokeWidth="1.3" aria-hidden="true">
      <path d="M74 282 C164 46, 476 46, 566 282" strokeWidth="2" />
      <path d="M126 282 C206 96, 434 96, 514 282" stroke="#FF6BB5" strokeWidth="1.5" />
      <path d="M178 282 C246 146, 394 146, 462 282" strokeOpacity="0.65" />
      <line x1="40" y1="282" x2="600" y2="282" strokeOpacity="0.6" />
    </svg>
  );
}
