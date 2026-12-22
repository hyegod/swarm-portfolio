import { useState, MouseEvent } from 'react';
import { GROUND_RULES, GroundRule } from '../data/portfolio';

export function GroundRules() {
  const [active, setActive] = useState<GroundRule | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);

  const handleMove = (e: MouseEvent<HTMLOListElement>) => {
    const pad = 20;
    const cardW = 290;
    const cardH = 128;
    let x = e.clientX + 20;
    let y = e.clientY - cardH * 0.52;
    if (x + cardW + pad > window.innerWidth) x = e.clientX - cardW - 20;
    y = Math.max(pad, Math.min(window.innerHeight - cardH - pad, y));
    setPos({ x, y });
    setIsPointer(true);
  };

  const handleFocus = (rule: GroundRule) => {
    setActive(rule);
    setIsPointer(false);
  };

  return (
    <div className="rules-block" data-paint="band">
      <span className="micro-label rules-kicker">My ground rules</span>

      <ol
        className={`rules-spotlight ${active ? 'has-active' : ''}`}
        onMouseMove={handleMove}
        onMouseLeave={() => setActive(null)}
      >
        {GROUND_RULES.map((item) => {
          const isActive = active?.num === item.num;
          return (
            <li key={item.num}>
              <button
                type="button"
                className={`rule-btn ${isActive ? 'is-active' : ''}`}
                data-rule-num={item.num}
                onMouseEnter={() => setActive(item)}
                onFocus={() => handleFocus(item)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev?.num === item.num ? null : item))}
              >
                <span className="rule-idx">{item.num}</span>
                <span className="rule-slash">/</span>
                <span className="rule-text">{item.rule}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Floating tilted dark frosted card following cursor on hover (matches user's screenshot) */}
      {active && (
        <div
          className={`rule-float-card ${isPointer ? 'is-floating' : 'is-docked'}`}
          role="tooltip"
          style={isPointer ? { transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(-3deg)` } : undefined}
        >
          <span className="rule-card-badge">{active.num}</span>
          <div className="rule-card-body">
            <strong>{active.title}</strong>
            <p>{active.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}
