import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Magnet } from './reactbits/Magnet';
import { SignatureSvg } from './SignatureSvg';
import { AxisGlyph, CrosshairGlyph, SplitDialGlyph, StarburstGlyph } from './SvgMarks';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

const LEAD_WORDS =
  "I'm Godlift Farrelio — building from Makassar. Merging physical structural rigor with fast, tactile software craft under one roof.".split(
    ' '
  );
const ROOTS_TOP_CHARS = 'FROM CODE ROOTS TO'.split('');
const ROOTS_POP_CHARS = 'REAL LOADS.'.split('');
const ROOTS_BODY_WORDS =
  'Started in Software Engineering at Telkom Vocational School — grounded in polyglot languages, web & mobile frameworks, and SQL/NoSQL systems. Now studying Civil Engineering at Bosowa University to bridge code with concrete and steel.'.split(
    ' '
  );
const CRAFT_BODY_WORDS =
  'Shipped production web platforms, backend APIs, and database-driven systems as a Full-Stack Developer — now automating Revit & ETABS workflows in Python/C# and rendering LiDAR terrain smoothly in the browser.'.split(
    ' '
  );
const FINALE_TOP_CHARS = 'QUIET INTERFACES.'.split('');
const FINALE_BOT_CHARS = 'ENGINEERED TO LAST.'.split('');

// Exact 16 vertices of StarburstGlyph (64x64 viewBox, centered at 32,32) for zero-blur full-DPI vector expansion
const STAR_VERTS: readonly [number, number][] = [
  [0, -30],
  [5.8, -10.8],
  [21.2, -21.2],
  [10.8, -5.8],
  [30, 0],
  [10.8, 5.8],
  [21.2, 21.2],
  [5.8, 10.8],
  [0, 30],
  [-5.8, 10.8],
  [-21.2, 21.2],
  [-10.8, 5.8],
  [-30, 0],
  [-10.8, -5.8],
  [-21.2, -21.2],
  [-5.8, -10.8],
];

export function HomeAboutHorizontal() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const progressWrapRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Continuous live-drawing panoramic spline + traveling spark nodes
  const mainSplineRef = useRef<SVGPathElement>(null);
  const ghostSplineRef = useRef<SVGPathElement>(null);
  const travelerARef = useRef<SVGGElement>(null);
  const travelerBRef = useRef<SVGGElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);

  // Kinetic text span arrays (zero static plain text!)
  const pillTagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const leadWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rootsTopCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rootsPopCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rootsBodyWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const craftLinesRef = useRef<(HTMLSpanElement | null)[]>([]);
  const craftBodyWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const craftBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const finaleTopCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const finaleBotCharRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Multi-depth sculptural & architectural SVG assets bridging every zone seamlessly
  const cloverRef = useRef<SVGSVGElement>(null);
  const torusRef = useRef<SVGSVGElement>(null);
  const diamondRef = useRef<SVGSVGElement>(null);
  const hourglassRef = useRef<SVGSVGElement>(null);
  const domeRef = useRef<HTMLDivElement>(null);
  const bridgeStar1Ref = useRef<SVGSVGElement>(null);
  const bridgeGearRef = useRef<SVGSVGElement>(null);
  const bezierCurveRef = useRef<SVGPathElement>(null);
  const handleLeftRef = useRef<SVGCircleElement>(null);
  const handleRightRef = useRef<SVGCircleElement>(null);
  const trussBridgePathRef = useRef<SVGPathElement>(null);
  const bridgeCubeRef = useRef<SVGSVGElement>(null);
  const seismicOuterRef = useRef<SVGGElement>(null);
  const seismicInnerRef = useRef<SVGGElement>(null);
  const bridgeArchRef = useRef<SVGSVGElement>(null);
  const bridgeCrossRef = useRef<SVGSVGElement>(null);
  const finaleCompassRef = useRef<SVGSVGElement>(null);
  const finaleSigWrapRef = useRef<HTMLDivElement>(null);

  // Object-morph portal anchored pixel-perfectly to the top starburst above QUIET INTERFACES.
  const starPortalSvgRef = useRef<SVGSVGElement>(null);
  const starPortalPolyRef = useRef<SVGPolygonElement>(null);
  const portalMarkRef = useRef<HTMLDivElement>(null);
  const portalStarRef = useRef<SVGSVGElement>(null);
  const creamIrisRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const rail = railRef.current;
    if (!track || !sticky || !rail) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      rail.style.transform = '';
      return;
    }

    // Pre-cache SVG stroke lengths once (zero DOM measurement in the 60 FPS scroll loop)
    const mainLen = mainSplineRef.current ? Math.max(1, mainSplineRef.current.getTotalLength()) : 1;
    const ghostLen = ghostSplineRef.current ? Math.max(1, ghostSplineRef.current.getTotalLength()) : 1;
    const trussLen = trussBridgePathRef.current ? Math.max(1, trussBridgePathRef.current.getTotalLength()) : 1;

    if (mainSplineRef.current) {
      mainSplineRef.current.style.strokeDasharray = `${mainLen}`;
    }
    if (ghostSplineRef.current) {
      ghostSplineRef.current.style.strokeDasharray = `${ghostLen}`;
    }
    if (trussBridgePathRef.current) {
      trussBridgePathRef.current.style.strokeDasharray = `${trussLen}`;
    }

    const sigPaths: { el: SVGPathElement; len: number }[] = [];
    if (finaleSigWrapRef.current) {
      const sigSvg = finaleSigWrapRef.current.querySelector<SVGSVGElement>('svg');
      if (sigSvg) {
        sigSvg.querySelectorAll<SVGPathElement>('path').forEach((p) => {
          const len = Math.max(1, p.getTotalLength());
          p.style.strokeDasharray = `${len}`;
          sigPaths.push({ el: p, len });
        });
      }
    }

    const ctx = gsap.context(() => {
      const apply = (p: number) => {
        // Phase A (0.00 -> 0.72): Seamless unbroken horizontal ribbon scroll
        const hP = clamp01(p / 0.72);
        const maxShift = Math.max(0, rail.scrollWidth - window.innerWidth);
        const shiftX = -hP * maxShift;
        rail.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;

        // Slow panoramic background watermark parallax (gives true spatial depth)
        if (watermarkRef.current) {
          watermarkRef.current.style.transform = `translate3d(${(-hP * 340).toFixed(1)}px, 0, 0)`;
        }

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, hP).toFixed(4)})`;
        }
        const activeStep = Math.min(3, Math.floor(hP * 3.99));
        dotRefs.current.forEach((dot, idx) => {
          if (!dot) return;
          dot.classList.toggle('is-active', idx === activeStep);
        });

        // Continuous full-ribbon spline draw + traveling pink/pine orbs riding the curve
        const drawT = clamp01(0.06 + hP * 0.94);
        if (mainSplineRef.current) {
          mainSplineRef.current.style.strokeDashoffset = (mainLen * (1 - drawT)).toFixed(1);
          if (travelerARef.current) {
            const pt = mainSplineRef.current.getPointAtLength(mainLen * drawT);
            travelerARef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${(hP * 540).toFixed(1)})`);
          }
        }
        if (ghostSplineRef.current) {
          const gT = clamp01(hP * 1.04);
          ghostSplineRef.current.style.strokeDashoffset = (ghostLen * (1 - gT)).toFixed(1);
          if (travelerBRef.current) {
            const pt2 = ghostSplineRef.current.getPointAtLength(ghostLen * clamp01(gT * 0.92));
            travelerBRef.current.setAttribute('transform', `translate(${pt2.x.toFixed(1)}, ${pt2.y.toFixed(1)}) rotate(${(-hP * 420).toFixed(1)})`);
          }
        }

        // Tactile pill tags: playful elastic tilt + parallax settle as each enters view
        const pillStarts = [0.0, 0.02, 0.22, 0.25, 0.52, 0.55];
        const pillRestRot = [-1.6, 1.1, -1.2, 1.4, -1.3, 1.2];
        for (let i = 0; i < pillTagRefs.current.length; i++) {
          const tag = pillTagRefs.current[i];
          if (!tag) continue;
          const local = clamp01((hP - (pillStarts[i] ?? 0) + 0.08) / 0.14);
          const sp = easeOutBack(local);
          const y = (1 - sp) * 28;
          const rot = (pillRestRot[i] ?? 0) + (1 - sp) * (i % 2 === 0 ? -9 : 9);
          const sc = 0.82 + sp * 0.18;
          tag.style.opacity = clamp01(local * 2.4).toFixed(3);
          tag.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        }

        // ZONE 1: Word-by-word kinetic reading wave (starts crisp on first words, cascades smoothly)
        const leadN = leadWordRefs.current.length;
        for (let i = 0; i < leadN; i++) {
          const w = leadWordRefs.current[i];
          if (!w) continue;
          const t = clamp01((hP + 0.09 - (i / leadN) * 0.19) / 0.075);
          const e = easeOutCubic(t);
          w.style.opacity = (0.22 + e * 0.78).toFixed(3);
          w.style.transform = `translate3d(0, ${((1 - e) * 14).toFixed(1)}px, 0)`;
        }

        // ZONE 1 & BRIDGE 1->2 sculptural SVGs (3 distinct parallax speeds!)
        if (cloverRef.current) {
          cloverRef.current.style.transform = `translate3d(${(hP * -160).toFixed(1)}px, ${(Math.sin(hP * Math.PI * 3.5) * 24).toFixed(1)}px, 0) rotate(${(hP * 380).toFixed(1)}deg)`;
        }
        if (torusRef.current) {
          torusRef.current.style.transform = `translate3d(${(hP * 130).toFixed(1)}px, ${(hP * -54).toFixed(1)}px, 0) rotate(${(-hP * 240).toFixed(1)}deg)`;
        }
        if (diamondRef.current) {
          diamondRef.current.style.transform = `translate3d(${(hP * -230).toFixed(1)}px, ${(Math.cos(hP * Math.PI * 4.5) * 26).toFixed(1)}px, 0) rotate(${(45 + hP * 480).toFixed(1)}deg)`;
        }
        if (hourglassRef.current) {
          hourglassRef.current.style.transform = `translate3d(${(hP * 90).toFixed(1)}px, ${(Math.sin(hP * Math.PI * 5) * 18).toFixed(1)}px, 0) rotate(${(hP * -310).toFixed(1)}deg)`;
        }
        if (domeRef.current) {
          domeRef.current.style.transform = `translate3d(${(hP * -72).toFixed(1)}px, 0, 0) scale(${(1 + clamp01(hP * 2.4) * 0.1).toFixed(3)})`;
        }
        if (bridgeStar1Ref.current) {
          const b1 = clamp01((hP - 0.06) / 0.36);
          bridgeStar1Ref.current.style.transform = `translate3d(${((0.5 - b1) * 110).toFixed(1)}px, ${(Math.sin(b1 * Math.PI * 2) * 30).toFixed(1)}px, 0) rotate(${(b1 * 420).toFixed(1)}deg) scale(${(0.85 + Math.sin(b1 * Math.PI) * 0.35).toFixed(3)})`;
        }
        if (bridgeGearRef.current) {
          const b1 = clamp01((hP - 0.05) / 0.42);
          bridgeGearRef.current.style.transform = `translate3d(${((b1 - 0.5) * -90).toFixed(1)}px, ${(Math.cos(b1 * Math.PI * 2) * 20).toFixed(1)}px, 0) rotate(${(-b1 * 320).toFixed(1)}deg)`;
        }

        // ZONE 2: Per-letter kinetic GSAP-style wave on "FROM CODE ROOTS TO" + elastic surge on "REAL LOADS."
        const z2TopN = rootsTopCharRefs.current.length;
        for (let i = 0; i < z2TopN; i++) {
          const span = rootsTopCharRefs.current[i];
          if (!span) continue;
          const cT = clamp01((hP - (0.14 + i * 0.0085)) / 0.12);
          const sp = easeOutBack(cT);
          const y = (1 - sp) * (i % 2 === 0 ? 48 : -36);
          const rot = (1 - sp) * (i % 2 === 0 ? -14 : 12);
          span.style.opacity = clamp01(cT * 2.5).toFixed(3);
          span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
        }
        const z2PopN = rootsPopCharRefs.current.length;
        for (let i = 0; i < z2PopN; i++) {
          const span = rootsPopCharRefs.current[i];
          if (!span) continue;
          const cT = clamp01((hP - (0.24 + i * 0.01)) / 0.13);
          const sp = easeOutBack(cT);
          const y = (1 - sp) * 64;
          const sc = 0.55 + sp * 0.48;
          const sk = (1 - sp) * -16;
          span.style.opacity = clamp01(cT * 2.6).toFixed(3);
          span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) skewX(${sk.toFixed(1)}deg)`;
        }

        // ZONE 2 body word-by-word illumination
        const z2BodyN = rootsBodyWordRefs.current.length;
        for (let i = 0; i < z2BodyN; i++) {
          const w = rootsBodyWordRefs.current[i];
          if (!w) continue;
          const t = clamp01((hP - (0.21 + (i / z2BodyN) * 0.21)) / 0.075);
          const e = easeOutCubic(t);
          w.style.opacity = (0.2 + e * 0.8).toFixed(3);
          w.style.transform = `translate3d(0, ${((1 - e) * 14).toFixed(1)}px, 0)`;
        }

        // Live bending Bezier structural arch + structural Warren truss bridging Zone 2 -> Zone 3
        const ch2 = clamp01((hP - 0.16) / 0.36);
        if (bezierCurveRef.current) {
          const bendY = 178 - Math.sin(ch2 * Math.PI) * 124;
          bezierCurveRef.current.setAttribute('d', `M 28 32 C 28 ${bendY.toFixed(1)}, 272 ${bendY.toFixed(1)}, 272 32`);
          if (handleLeftRef.current) handleLeftRef.current.setAttribute('cy', bendY.toFixed(1));
          if (handleRightRef.current) handleRightRef.current.setAttribute('cy', bendY.toFixed(1));
        }
        if (trussBridgePathRef.current) {
          const trT = easeOutCubic(clamp01((hP - 0.32) / 0.26));
          trussBridgePathRef.current.style.strokeDashoffset = (trussLen * (1 - trT)).toFixed(1);
        }
        if (bridgeCubeRef.current) {
          const b2 = clamp01((hP - 0.34) / 0.36);
          bridgeCubeRef.current.style.transform = `translate3d(${((0.5 - b2) * 120).toFixed(1)}px, ${(Math.sin(b2 * Math.PI * 2.2) * -28).toFixed(1)}px, 0) rotate(${(b2 * 240 - 20).toFixed(1)}deg)`;
        }

        // ZONE 3: Counter-sliding skewed headline lines + metric badge pops + word illumination
        for (let i = 0; i < craftLinesRef.current.length; i++) {
          const line = craftLinesRef.current[i];
          if (!line) continue;
          const lT = clamp01((hP - (0.47 + i * 0.045)) / 0.14);
          const sp = easeOutBack(lT);
          const dir = i % 2 === 0 ? -1 : 1;
          const x = (1 - sp) * 76 * dir;
          const sk = (1 - sp) * 12 * dir;
          line.style.opacity = clamp01(lT * 2.4).toFixed(3);
          line.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${sk.toFixed(1)}deg)`;
        }
        for (let i = 0; i < craftBadgeRefs.current.length; i++) {
          const b = craftBadgeRefs.current[i];
          if (!b) continue;
          const bT = clamp01((hP - (0.56 + i * 0.032)) / 0.11);
          const sp = easeOutBack(bT);
          b.style.opacity = clamp01(bT * 2.5).toFixed(3);
          b.style.transform = `translate3d(0, ${((1 - sp) * 26).toFixed(1)}px, 0) scale(${(0.74 + sp * 0.26).toFixed(3)}) rotate(${((1 - sp) * (i % 2 === 0 ? -8 : 8)).toFixed(1)}deg)`;
        }
        const z3BodyN = craftBodyWordRefs.current.length;
        for (let i = 0; i < z3BodyN; i++) {
          const w = craftBodyWordRefs.current[i];
          if (!w) continue;
          const t = clamp01((hP - (0.51 + (i / z3BodyN) * 0.2)) / 0.07);
          const e = easeOutCubic(t);
          w.style.opacity = (0.2 + e * 0.8).toFixed(3);
          w.style.transform = `translate3d(0, ${((1 - e) * 14).toFixed(1)}px, 0)`;
        }

        // Seismic concentric rings + Zone 3 -> Zone 4 bridge shapes
        const ch3 = clamp01((hP - 0.44) / 0.42);
        if (seismicOuterRef.current) {
          seismicOuterRef.current.style.transform = `rotate(${(ch3 * 240).toFixed(1)}deg)`;
        }
        if (seismicInnerRef.current) {
          seismicInnerRef.current.style.transform = `rotate(${(-ch3 * 340).toFixed(1)}deg)`;
        }
        if (bridgeArchRef.current) {
          const b3 = clamp01((hP - 0.62) / 0.36);
          bridgeArchRef.current.style.transform = `translate3d(${((0.5 - b3) * 100).toFixed(1)}px, ${(Math.cos(b3 * Math.PI * 2) * 22).toFixed(1)}px, 0) rotate(${(b3 * 190 - 15).toFixed(1)}deg)`;
        }
        if (bridgeCrossRef.current) {
          const b3 = clamp01((hP - 0.64) / 0.36);
          bridgeCrossRef.current.style.transform = `translate3d(${((b3 - 0.5) * -90).toFixed(1)}px, ${(Math.sin(b3 * Math.PI * 2) * -26).toFixed(1)}px, 0) rotate(${(b3 * 360).toFixed(1)}deg)`;
        }

        // ZONE 4 FINALE: Per-character elastic slam + spinning starburst + live GF signature draw
        if (finaleCompassRef.current) {
          finaleCompassRef.current.style.transform = `rotate(${(hP * 360).toFixed(1)}deg)`;
        }
        for (let i = 0; i < finaleTopCharRefs.current.length; i++) {
          const span = finaleTopCharRefs.current[i];
          if (!span) continue;
          const cT = clamp01((hP - (0.72 + i * 0.0075)) / 0.11);
          const sp = easeOutBack(cT);
          span.style.opacity = clamp01(cT * 2.6).toFixed(3);
          span.style.transform = `translate3d(0, ${((1 - sp) * 44).toFixed(1)}px, 0) rotate(${((1 - sp) * (i % 2 === 0 ? -12 : 12)).toFixed(1)}deg)`;
        }
        for (let i = 0; i < finaleBotCharRefs.current.length; i++) {
          const span = finaleBotCharRefs.current[i];
          if (!span) continue;
          const cT = clamp01((hP - (0.78 + i * 0.007)) / 0.11);
          const sp = easeOutBack(cT);
          span.style.opacity = clamp01(cT * 2.6).toFixed(3);
          span.style.transform = `translate3d(0, ${((1 - sp) * 48).toFixed(1)}px, 0) scale(${(0.7 + sp * 0.3).toFixed(3)})`;
        }
        if (finaleSigWrapRef.current) {
          const sigSvg = finaleSigWrapRef.current.querySelector<SVGSVGElement>('svg');
          if (sigSvg) {
            const sigT = clamp01((hP - 0.82) / 0.15);
            sigSvg.style.opacity = sigT > 0.01 ? '1' : '0';
            for (let i = 0; i < sigPaths.length; i++) {
              const item = sigPaths[i];
              item.el.style.strokeDashoffset = (item.len * (1 - sigT)).toFixed(1);
            }
          }
        }

        // Phase B (0.76 -> 1.00): REAL OBJECT MORPH — Top starburst spins & blooms as razor-sharp vector polygon -> Cream iris opens into MY WORK?
        const morphT = clamp01((p - 0.76) / 0.14);
        const creamT = easeInOutCubic(clamp01((p - 0.905) / 0.095));

        if (progressWrapRef.current) {
          progressWrapRef.current.style.opacity = (1 - clamp01(morphT * 4.5)).toFixed(3);
        }

        if (starPortalSvgRef.current && starPortalPolyRef.current && finaleCompassRef.current) {
          if (morphT <= 0.001) {
            finaleCompassRef.current.style.opacity = '1';
            starPortalSvgRef.current.style.opacity = '0';
          } else {
            finaleCompassRef.current.style.opacity = '0';
            const sRect = sticky.getBoundingClientRect();
            const fRect = finaleCompassRef.current.getBoundingClientRect();
            const w0 = Math.max(40, finaleCompassRef.current.clientWidth || fRect.width || 72);
            const cx = fRect.left - sRect.left + fRect.width / 2;
            const cy = fRect.top - sRect.top + fRect.height / 2;
            const maxR = Math.hypot(Math.max(cx, sRect.width - cx), Math.max(cy, sRect.height - cy));

            // Inner valley radius is 12.26 units -> guarantee full 4-corner coverage at morphT = 1
            const scale0 = w0 / 64;
            const maxScale = (maxR * 1.12) / 12.26;
            const eased = easeInOutCubic(morphT);
            const sc = scale0 + Math.pow(eased, 2.4) * (maxScale - scale0);
            const rad = ((360 + eased * 135) * Math.PI) / 180;
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);

            let pts = '';
            for (let i = 0; i < STAR_VERTS.length; i++) {
              const [vx, vy] = STAR_VERTS[i];
              const rx = cx + (vx * cos - vy * sin) * sc;
              const ry = cy + (vx * sin + vy * cos) * sc;
              pts += `${rx.toFixed(1)},${ry.toFixed(1)} `;
            }
            starPortalSvgRef.current.setAttribute('viewBox', `0 0 ${sRect.width.toFixed(1)} ${sRect.height.toFixed(1)}`);
            starPortalPolyRef.current.setAttribute('points', pts.trim());
            starPortalSvgRef.current.style.opacity = '1';
          }
        }

        if (portalMarkRef.current) {
          const enterOp = easeOutCubic(clamp01((p - 0.855) / 0.042));
          const exitOp = 1 - easeOutCubic(clamp01((p - 0.908) / 0.038));
          const op = Math.min(enterOp, exitOp);
          portalMarkRef.current.style.opacity = op.toFixed(3);
          portalMarkRef.current.style.transform = `scale(${(0.84 + enterOp * 0.16 + creamT * 0.14).toFixed(3)})`;
        }
        if (portalStarRef.current) {
          portalStarRef.current.style.transform = `rotate(${((p - 0.8) * 900).toFixed(1)}deg)`;
        }

        if (creamIrisRef.current) {
          creamIrisRef.current.style.clipPath = `circle(${(creamT * 86).toFixed(2)}% at 50% 50%)`;
        }
      };

      apply(0);

      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
      });
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      className="about-h-track"
      data-section="about-teaser"
      aria-labelledby="home-about-title"
    >
      <div ref={stickyRef} className="about-h-sticky">
        {/* Slow-parallax monumental architectural backdrop word */}
        <div ref={watermarkRef} className="about-bg-watermark" aria-hidden="true">
          GODLIFT FARRELIO · STRUCTURAL RIGOR × FULL-STACK SOFTWARE · MAKASSAR ·
        </div>

        <div ref={railRef} className="about-h-rail">
          {/* ==========================================================
              CONTINUOUS LIVE-DRAWING SVG THREAD WEAVING THROUGH ALL ZONES
             ========================================================== */}
          <svg
            className="about-ribbon-svg"
            viewBox="0 0 4000 720"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
              {/* Faint blueprint datum guides */}
              <line x1="0" y1="118" x2="4000" y2="118" stroke="rgba(35, 51, 46, 0.08)" strokeWidth="1" strokeDasharray="8 12" />
              <line x1="0" y1="604" x2="4000" y2="604" stroke="rgba(35, 51, 46, 0.08)" strokeWidth="1" strokeDasharray="8 12" />

              {/* Secondary dashed olive counter-curve */}
              <path
                ref={ghostSplineRef}
                d="M 40 540 C 440 610, 680 180, 1080 230 C 1480 280, 1680 570, 2120 470 C 2540 375, 2760 150, 3180 290 C 3500 396, 3720 490, 3960 360"
                stroke="rgba(90, 88, 71, 0.28)"
                strokeWidth="2"
                strokeDasharray="10 10"
              />

              {/* Primary electric-pink structural spline weaving cleanly across all 4 zones */}
              <path
                ref={mainSplineRef}
                d="M 0 380 C 340 240, 640 560, 1020 390 C 1410 215, 1660 150, 2040 380 C 2420 610, 2760 540, 3120 320 C 3420 140, 3680 340, 3920 360"
                stroke="#FF6BB5"
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* Traveling animated starburst & pine node gliding live along the spline */}
              <g ref={travelerARef}>
                <circle cx="0" cy="0" r="16" fill="#FF6BB5" opacity="0.22" />
                <circle cx="0" cy="0" r="7" fill="#23332E" stroke="#FF6BB5" strokeWidth="3" />
              </g>
              <g ref={travelerBRef}>
                <rect x="-7" y="-7" width="14" height="14" rx="2" fill="#5A5847" stroke="#EBE9E3" strokeWidth="2" />
              </g>
            </svg>

          {/* ==========================================================
              ZONE 01 — WHO I AM (Stacked kinetic pills + word-wave + sculptural art)
             ========================================================== */}
          <article className="about-zone about-zone--intro">
            <div className="about-zone-copy">
              <div className="about-pill-stack">
                <span ref={(el) => { pillTagRefs.current[0] = el; }} className="about-tag about-tag--pink">
                  Civil Engineer
                </span>
                <span ref={(el) => { pillTagRefs.current[1] = el; }} className="about-tag about-tag--forest">
                  That&apos;s right, Full-Stack too
                </span>
              </div>
              <h2 id="home-about-title" className="about-h-lead">
                {LEAD_WORDS.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="about-word-slot">
                    <span
                      ref={(el) => { leadWordRefs.current[idx] = el; }}
                      className="about-k-word"
                    >
                      {word}
                    </span>{' '}
                  </span>
                ))}
              </h2>
            </div>

            <div className="about-panel-art" aria-hidden="true">
              <svg ref={torusRef} className="about-shape about-shape--torus" viewBox="0 0 120 120" fill="none">
                <defs>
                  <linearGradient id="gd-torus" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF6BB5" />
                    <stop offset="100%" stopColor="#23332E" />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="42" stroke="url(#gd-torus)" strokeWidth="22" />
              </svg>

              <svg ref={cloverRef} className="about-shape about-shape--clover" viewBox="0 0 200 200" fill="none">
                <defs>
                  <linearGradient id="gd-clover" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF88C4" />
                    <stop offset="100%" stopColor="#B8216C" />
                  </linearGradient>
                </defs>
                <circle cx="64" cy="64" r="48" fill="url(#gd-clover)" />
                <circle cx="136" cy="64" r="48" fill="url(#gd-clover)" />
                <circle cx="64" cy="136" r="48" fill="url(#gd-clover)" />
                <circle cx="136" cy="136" r="48" fill="url(#gd-clover)" />
              </svg>

              <svg ref={hourglassRef} className="about-shape about-shape--hourglass" viewBox="0 0 80 96" fill="none">
                <path d="M10 8H70L44 48L70 88H10L36 48L10 8Z" fill="#5A5847" />
              </svg>

              <svg ref={diamondRef} className="about-shape about-shape--diamond" viewBox="0 0 64 64" fill="none">
                <rect x="10" y="10" width="44" height="44" rx="10" fill="#FF6BB5" />
              </svg>

              <div ref={domeRef} className="about-shape-dome" />
            </div>
          </article>

          {/* SEAM BRIDGE 01 -> 02: Floating kinetic SVG cluster connecting Intro straight into Roots */}
          <div className="about-seam-cluster about-seam-cluster--1" aria-hidden="true">
            <StarburstGlyph ref={bridgeStar1Ref} className="about-seam-star" />
            <AxisGlyph ref={bridgeGearRef} className="about-seam-axis" />
            <span className="about-seam-chip">05°08&apos;S · MAKASSAR</span>
          </div>

          {/* ==========================================================
              ZONE 02 — FOUNDATION & EDUCATION (Kinetic per-letter wave + Bezier arch)
             ========================================================== */}
          <article className="about-zone about-zone--roots">
            <div className="about-roots-top">
              <div className="about-pill-stack about-pill-stack--inline">
                <span ref={(el) => { pillTagRefs.current[2] = el; }} className="about-tag about-tag--olive">
                  Telkom School (RPL)
                </span>
                <span ref={(el) => { pillTagRefs.current[3] = el; }} className="about-tag about-tag--pink">
                  Bosowa University
                </span>
              </div>
              <div className="about-giant-flow" aria-label="From code roots to real loads.">
                <span className="about-char-group" aria-hidden="true">
                  {ROOTS_TOP_CHARS.map((ch, i) => (
                    <span
                      key={`rt-${i}`}
                      ref={(el) => { rootsTopCharRefs.current[i] = el; }}
                      className="about-k-char"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
                <span className="about-char-group about-giant-pop" aria-hidden="true">
                  {ROOTS_POP_CHARS.map((ch, i) => (
                    <span
                      key={`rp-${i}`}
                      ref={(el) => { rootsPopCharRefs.current[i] = el; }}
                      className="about-k-char"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              </div>
            </div>

            <div className="about-roots-bottom">
              <p className="about-panel-body">
                {ROOTS_BODY_WORDS.map((word, idx) => (
                  <span key={`rb-${idx}`} className="about-word-slot">
                    <span
                      ref={(el) => { rootsBodyWordRefs.current[idx] = el; }}
                      className="about-k-word"
                    >
                      {word}
                    </span>{' '}
                  </span>
                ))}
              </p>

              {/* Live Bending Structural Bezier Arch */}
              <svg className="about-bezier-svg" viewBox="0 0 300 200" fill="none" aria-hidden="true">
                <line x1="28" y1="32" x2="28" y2="165" stroke="rgba(35, 51, 46, 0.35)" strokeWidth="1.6" strokeDasharray="5 5" />
                <line x1="272" y1="32" x2="272" y2="165" stroke="rgba(35, 51, 46, 0.35)" strokeWidth="1.6" strokeDasharray="5 5" />
                <path
                  ref={bezierCurveRef}
                  d="M 28 32 C 28 165, 272 165, 272 32"
                  stroke="#23332E"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect x="18" y="22" width="20" height="20" rx="3" fill="#FF6BB5" />
                <rect x="262" y="22" width="20" height="20" rx="3" fill="#FF6BB5" />
                <circle ref={handleLeftRef} cx="28" cy="165" r="8" fill="#23332E" stroke="#FF6BB5" strokeWidth="3" />
                <circle ref={handleRightRef} cx="272" cy="165" r="8" fill="#23332E" stroke="#FF6BB5" strokeWidth="3" />
              </svg>
            </div>
          </article>

          {/* SEAM BRIDGE 02 -> 03: Live-drawing Steel Warren Truss + Floating Isometric Wireframe Cube */}
          <div className="about-seam-cluster about-seam-cluster--2" aria-hidden="true">
            <svg className="about-truss-bridge" viewBox="0 0 280 120" fill="none">
              <path
                ref={trussBridgePathRef}
                d="M 8 92 H 272 M 8 28 H 272 M 8 92 L 52 28 L 96 92 L 140 28 L 184 92 L 228 28 L 272 92"
                stroke="#23332E"
                strokeWidth="2.4"
                strokeLinejoin="miter"
              />
              <circle cx="52" cy="28" r="5" fill="#FF6BB5" />
              <circle cx="140" cy="28" r="5" fill="#FF6BB5" />
              <circle cx="228" cy="28" r="5" fill="#FF6BB5" />
            </svg>
            <svg ref={bridgeCubeRef} className="about-seam-cube" viewBox="0 0 100 100" fill="none">
              <polygon points="50,8 88,28 88,72 50,92 12,72 12,28" stroke="#23332E" strokeWidth="2.6" fill="rgba(255, 107, 181, 0.14)" />
              <path d="M12 28 L50 48 L88 28 M50 48 V92" stroke="#23332E" strokeWidth="2.2" />
              <circle cx="50" cy="48" r="6" fill="#FF6BB5" />
            </svg>
          </div>

          {/* ==========================================================
              ZONE 03 — PRODUCTION & DUAL TOLERANCE (Counter-sliding headline + seismic dial)
             ========================================================== */}
          <article className="about-zone about-zone--craft">
            <div className="about-zone-copy">
              <div className="about-pill-stack">
                <span ref={(el) => { pillTagRefs.current[4] = el; }} className="about-tag about-tag--forest">
                  Ex PT. Liny Jaya Informatika
                </span>
                <span ref={(el) => { pillTagRefs.current[5] = el; }} className="about-tag about-tag--olive">
                  Millimeters × Milliseconds
                </span>
              </div>
              <h3 className="about-craft-title">
                <span ref={(el) => { craftLinesRef.current[0] = el; }} className="about-craft-line">
                  SEISMIC LOAD PATHS IN ETABS.
                </span>
                <span ref={(el) => { craftLinesRef.current[1] = el; }} className="about-craft-line about-txt-pink">
                  60 FPS TWINS <SplitDialGlyph className="about-inline-dial" /> IN WEBGL2.
                </span>
              </h3>
              <p className="about-panel-body">
                {CRAFT_BODY_WORDS.map((word, idx) => (
                  <span key={`cb-${idx}`} className="about-word-slot">
                    <span
                      ref={(el) => { craftBodyWordRefs.current[idx] = el; }}
                      className="about-k-word"
                    >
                      {word}
                    </span>{' '}
                  </span>
                ))}
              </p>
              <div className="about-craft-badges">
                <span ref={(el) => { craftBadgeRefs.current[0] = el; }} className="about-metric-pill">
                  SNI 1726 · ACI 318
                </span>
                <span ref={(el) => { craftBadgeRefs.current[1] = el; }} className="about-metric-pill about-metric-pill--pink">
                  REVIT × PYTHON × C#
                </span>
                <span ref={(el) => { craftBadgeRefs.current[2] = el; }} className="about-metric-pill">
                  WEBGL2 · LIDAR
                </span>
              </div>
            </div>

            <div className="about-craft-visual" aria-hidden="true">
              <svg className="about-seismic-svg" viewBox="0 0 320 320" fill="none">
                <g ref={seismicOuterRef} style={{ transformOrigin: '160px 160px' }}>
                  <circle cx="160" cy="160" r="136" stroke="#23332E" strokeWidth="1.8" strokeDasharray="10 10" />
                  <rect x="152" y="14" width="16" height="16" fill="#FF6BB5" />
                  <rect x="152" y="290" width="16" height="16" fill="#23332E" />
                </g>
                <g ref={seismicInnerRef} style={{ transformOrigin: '160px 160px' }}>
                  <polygon points="160,54 252,160 160,266 68,160" stroke="#5A5847" strokeWidth="2.4" />
                  <circle cx="160" cy="160" r="56" stroke="#B8216C" strokeWidth="2.5" strokeDasharray="24 12" />
                </g>
                <circle cx="160" cy="160" r="18" fill="#23332E" />
                <circle cx="160" cy="160" r="7" fill="#FF6BB5" />
              </svg>
            </div>
          </article>

          {/* SEAM BRIDGE 03 -> 04: Floating Architectural Half-Moon + Spinning Crosshairs */}
          <div className="about-seam-cluster about-seam-cluster--3" aria-hidden="true">
            <svg ref={bridgeArchRef} className="about-seam-arch" viewBox="0 0 120 120" fill="none">
              <path d="M16 96 A 44 44 0 0 1 104 96 Z" fill="#23332E" />
              <circle cx="60" cy="40" r="14" fill="#FF6BB5" />
            </svg>
            <CrosshairGlyph ref={bridgeCrossRef} className="about-seam-cross" />
          </div>

          {/* ==========================================================
              ZONE 04 — SIGN-OFF & PINK-DOT PORTAL LAUNCHPAD
             ========================================================== */}
          <article className="about-zone about-zone--finale">
            <div className="about-finale-inner">
              <StarburstGlyph ref={finaleCompassRef} className="about-finale-star" />
              <h3 className="about-finale-title" aria-label="Quiet interfaces. Engineered to last.">
                <span className="about-finale-row" aria-hidden="true">
                  {FINALE_TOP_CHARS.map((ch, i) => (
                    <span
                      key={`ft-${i}`}
                      ref={(el) => { finaleTopCharRefs.current[i] = el; }}
                      className="about-k-char"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
                <span className="about-finale-row about-txt-pink" aria-hidden="true">
                  {FINALE_BOT_CHARS.map((ch, i) => (
                    <span
                      key={`fb-${i}`}
                      ref={(el) => { finaleBotCharRefs.current[i] = el; }}
                      className="about-k-char"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              </h3>
              <div ref={finaleSigWrapRef} className="about-finale-signoff">
                <SignatureSvg variant="gf" />
                <span className="mono-meta">Godlift Farrelio · 05°08&apos;S · 119°25&apos;E</span>
              </div>
              <div className="about-finale-ctas">
                <Magnet padding={40} magnetStrength={4} maxOffset={8}>
                  <Link to="/about" className="pill-btn pill-btn--forest">
                    <span>Full story &amp; journey</span>
                    <span className="pill-arrow pill-arrow--pink" aria-hidden="true">→</span>
                  </Link>
                </Magnet>
                <Magnet padding={36} magnetStrength={4} maxOffset={6}>
                  <Link to="/about#rules" className="text-arrow-link">
                    Read 07 ground rules →
                  </Link>
                </Magnet>
              </div>
            </div>
          </article>
        </div>

        {/* Bottom horizontal progress hairline & 4 chapter dots + Top Starburst Vector Portal (All viewports!) */}
        <div ref={progressWrapRef} className="about-h-progress" aria-hidden="true">
          <div className="about-h-dots">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                ref={(el) => { dotRefs.current[idx] = el; }}
                className={`about-h-dot ${idx === 0 ? 'is-active' : ''}`}
              />
            ))}
          </div>
          <div className="about-h-bar">
            <span ref={progressBarRef} className="about-h-bar-fill" />
          </div>
        </div>

        {/* Object-morph portal expanding razor-sharp directly from the top StarburstGlyph */}
        <div className="about-portal-layer" aria-hidden="true">
          <svg ref={starPortalSvgRef} className="about-portal-star-svg" fill="none">
            <polygon ref={starPortalPolyRef} fill="#B8216C" />
          </svg>
          <div ref={portalMarkRef} className="about-portal-mark">
            <StarburstGlyph ref={portalStarRef} className="about-portal-star" />
            <span className="about-portal-word">SELECTED</span>
            <span className="about-portal-word about-portal-word--light">ARCHIVE</span>
          </div>
          <div ref={creamIrisRef} className="about-portal-cream" />
        </div>
      </div>
    </section>
  );
}
