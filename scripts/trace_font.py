"""Trace Bebas Neue glyphs to 1px centerline strokes and export SVG outlines + strokes JSON."""

import json
import math
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = Path(__file__).resolve().parent / "fonts"
FONT_PATH = FONT_DIR / "BebasNeue-Regular.ttf"
FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/bebasneue/BebasNeue-Regular.ttf"
OUT_PATH = ROOT / "public" / "data" / "bebas-strokes.json"

GLYPHS = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,-—&/")
RENDER_PX = 1000
PAD = 80
SPUR_MIN_LEN = 65.0
APPROX_EPS = 4.0

NEIGHBORS_8 = [
    (-1, -1), (-1, 0), (-1, 1),
    (0, 1), (1, 1), (1, 0),
    (1, -1), (0, -1),
]


def ensure_font() -> Path:
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    if not FONT_PATH.exists():
        print(f"Downloading {FONT_URL} ...")
        urllib.request.urlretrieve(FONT_URL, FONT_PATH)
    assert FONT_PATH.exists() and FONT_PATH.stat().st_size > 10_000, "Font file download failed"
    return FONT_PATH


def zhang_suen_thin(img: np.ndarray) -> np.ndarray:
    """Vectorized Zhang-Suen morphological thinning to a 1px skeleton."""
    skel = (img > 0).astype(np.uint8)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            p = np.pad(skel, 1, mode="constant")
            p2 = p[:-2, 1:-1]
            p3 = p[:-2, 2:]
            p4 = p[1:-1, 2:]
            p5 = p[2:, 2:]
            p6 = p[2:, 1:-1]
            p7 = p[2:, :-2]
            p8 = p[1:-1, :-2]
            p9 = p[:-2, :-2]

            neighbors = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9
            transitions = (
                ((p2 == 0) & (p3 == 1)).astype(np.uint8)
                + ((p3 == 0) & (p4 == 1)).astype(np.uint8)
                + ((p4 == 0) & (p5 == 1)).astype(np.uint8)
                + ((p5 == 0) & (p6 == 1)).astype(np.uint8)
                + ((p6 == 0) & (p7 == 1)).astype(np.uint8)
                + ((p7 == 0) & (p8 == 1)).astype(np.uint8)
                + ((p8 == 0) & (p9 == 1)).astype(np.uint8)
                + ((p9 == 0) & (p2 == 1)).astype(np.uint8)
            )

            if step == 0:
                c1 = (p2 * p4 * p6) == 0
                c2 = (p4 * p6 * p8) == 0
            else:
                c1 = (p2 * p4 * p8) == 0
                c2 = (p2 * p6 * p8) == 0

            remove = (skel == 1) & (neighbors >= 2) & (neighbors <= 6) & (transitions == 1) & c1 & c2
            if np.any(remove):
                skel[remove] = 0
                changed = True
    return skel


def poly_len(pts: list[tuple[float, float]]) -> float:
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def build_adj(skel: np.ndarray) -> dict[tuple[int, int], list[tuple[int, int]]]:
    ys, xs = np.nonzero(skel)
    px_set = set(zip(ys.tolist(), xs.tolist()))
    adj: dict[tuple[int, int], list[tuple[int, int]]] = {}
    for y, x in px_set:
        nbrs = [(y + dy, x + dx) for dy, dx in NEIGHBORS_8 if (y + dy, x + dx) in px_set]
        adj[(y, x)] = nbrs
    return adj


def trace_segments(skel: np.ndarray) -> list[list[tuple[int, int]]]:
    adj = build_adj(skel)
    if not adj:
        return []

    # Collapse tight 3-pixel junction clusters into single representative nodes by marking deg != 2.
    nodes = {p for p, nbrs in adj.items() if len(nbrs) != 2}
    visited_edges: set[tuple[tuple[int, int], tuple[int, int]]] = set()
    segments: list[list[tuple[int, int]]] = []

    def edge_key(a: tuple[int, int], b: tuple[int, int]):
        return (a, b) if a <= b else (b, a)

    # 1. Walk from every endpoint/junction node.
    for start in sorted(nodes):
        for nxt in adj[start]:
            ek = edge_key(start, nxt)
            if ek in visited_edges:
                continue
            visited_edges.add(ek)
            path = [start, nxt]
            prev, cur = start, nxt
            while cur not in nodes:
                candidates = [n for n in adj[cur] if n != prev]
                if not candidates:
                    break
                step = candidates[0]
                ek2 = edge_key(cur, step)
                if ek2 in visited_edges:
                    break
                visited_edges.add(ek2)
                path.append(step)
                prev, cur = cur, step
            segments.append(path)

    # 2. Walk closed loops (e.g., O, 0) that have no junctions, splitting at top-center.
    for start in sorted(adj.keys()):
        for nxt in adj[start]:
            ek = edge_key(start, nxt)
            if ek in visited_edges:
                continue
            loop = [start]
            visited_edges.add(ek)
            prev, cur = start, nxt
            while True:
                loop.append(cur)
                candidates = [n for n in adj[cur] if n != prev]
                if not candidates:
                    break
                step = candidates[0]
                ek2 = edge_key(cur, step)
                if ek2 in visited_edges:
                    break
                visited_edges.add(ek2)
                prev, cur = cur, step
            if len(loop) > 4:
                # Re-anchor closed loop at its topmost point (smallest y, then x).
                top_idx = min(range(len(loop)), key=lambda i: (loop[i][0], loop[i][1]))
                loop = loop[top_idx:] + loop[:top_idx] + [loop[top_idx]]
            segments.append(loop)

    return segments


def unit_vec(p1: tuple[float, float], p2: tuple[float, float]) -> tuple[float, float]:
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    n = math.hypot(dx, dy)
    return (0.0, 0.0) if n < 1e-6 else (dx / n, dy / n)


def prune_spurs(segments: list[list[tuple[int, int]]]) -> list[list[tuple[int, int]]]:
    if len(segments) <= 1:
        return segments
    changed = True
    segs = [list(s) for s in segments]
    while changed and len(segs) > 1:
        changed = False
        deg: dict[tuple[int, int], int] = {}
        for s in segs:
            if s[0] == s[-1]:
                deg[s[0]] = deg.get(s[0], 0) + 2
            else:
                deg[s[0]] = deg.get(s[0], 0) + 1
                deg[s[-1]] = deg.get(s[-1], 0) + 1

        new_segs = []
        for s in segs:
            if s[0] != s[-1]:
                d0, d1 = deg[s[0]], deg[s[-1]]
                pts_xy = [(float(x), float(y)) for y, x in s]
                length = poly_len(pts_xy)
                # Remove short dead-end corner spurs attached to a junction.
                if length < SPUR_MIN_LEN and ((d0 == 1 and d1 >= 3) or (d1 == 1 and d0 >= 3)):
                    changed = True
                    continue
            new_segs.append(s)
        segs = new_segs if new_segs else segs
    return segs


def merge_plain_bends(segments: list[list[tuple[int, int]]]) -> list[list[tuple[int, int]]]:
    """Join two segments meeting at a node if no other segment shares it, or if they flow smoothly."""
    segs = [list(s) for s in segments]
    merged = True
    while merged:
        merged = False
        deg: dict[tuple[int, int], list[tuple[int, int]]] = {}
        for idx, s in enumerate(segs):
            if s[0] == s[-1]:
                continue
            deg.setdefault(s[0], []).append((idx, 0))
            deg.setdefault(s[-1], []).append((idx, 1))

        # Prefer degree-2 joins first (plain bends left by pruning spurs).
        for pt, refs in list(deg.items()):
            if len(refs) != 2:
                continue
            (i1, end1), (i2, end2) = refs
            if i1 == i2:
                continue
            s1 = segs[i1] if end1 == 1 else list(reversed(segs[i1]))
            s2 = segs[i2] if end2 == 0 else list(reversed(segs[i2]))
            combined = s1 + s2[1:]
            keep = [s for k, s in enumerate(segs) if k not in (i1, i2)]
            keep.append(combined)
            segs = keep
            merged = True
            break

        if merged:
            continue

        # Also join nearly collinear pairs across multi-way junctions (e.g. stems/crossbars).
        best = None
        best_dot = 0.88  # ~28 degrees tolerance
        for pt, refs in deg.items():
            if len(refs) < 3:
                continue
            for a_i in range(len(refs)):
                for b_i in range(a_i + 1, len(refs)):
                    (i1, e1), (i2, e2) = refs[a_i], refs[b_i]
                    if i1 == i2:
                        continue
                    s1 = segs[i1] if e1 == 1 else list(reversed(segs[i1]))
                    s2 = segs[i2] if e2 == 0 else list(reversed(segs[i2]))
                    # Measure direction using up to 18px away from junction to avoid pixel noise.
                    k1 = max(0, len(s1) - 18)
                    k2 = min(len(s2) - 1, 18)
                    v1 = unit_vec((s1[k1][1], s1[k1][0]), (s1[-1][1], s1[-1][0]))
                    v2 = unit_vec((s2[0][1], s2[0][0]), (s2[k2][1], s2[k2][0]))
                    dot = v1[0] * v2[0] + v1[1] * v2[1]
                    if dot > best_dot:
                        best_dot = dot
                        best = (i1, e1, i2, e2)

        if best is not None:
            i1, e1, i2, e2 = best
            s1 = segs[i1] if e1 == 1 else list(reversed(segs[i1]))
            s2 = segs[i2] if e2 == 0 else list(reversed(segs[i2]))
            keep = [s for k, s in enumerate(segs) if k not in (i1, i2)]
            keep.append(s1 + s2[1:])
            segs = keep
            merged = True

    return segs


def simplify_and_orient(
    seg: list[tuple[int, int]],
    origin_x: float,
    origin_y: float,
    scale_to_font: float,
) -> list[list[float]]:
    pts = np.array([[float(x), float(y)] for y, x in seg], dtype=np.float32)
    is_closed = len(seg) > 3 and seg[0] == seg[-1]
    if is_closed:
        arr = pts[:-1].reshape(-1, 1, 2)
        approx = cv2.approxPolyDP(arr, APPROX_EPS, True).reshape(-1, 2)
        poly = [(float(x), float(y)) for x, y in approx]
        poly.append(poly[0])
    else:
        arr = pts.reshape(-1, 1, 2)
        approx = cv2.approxPolyDP(arr, APPROX_EPS, False).reshape(-1, 2)
        poly = [(float(x), float(y)) for x, y in approx]

    if len(poly) < 2:
        poly = [(float(pts[0, 0]), float(pts[0, 1])), (float(pts[-1, 0]), float(pts[-1, 1]))]

    # Orient open strokes downward (|dy| >= |dx|) or left-to-right (|dx| > |dy|).
    if not is_closed:
        dx = poly[-1][0] - poly[0][0]
        dy = poly[-1][1] - poly[0][1]
        if abs(dy) >= abs(dx):
            if dy < 0:
                poly.reverse()
        else:
            if dx < 0:
                poly.reverse()

    # Convert pixel coordinates to font units (y-down, baseline at y = ascent).
    return [
        [round((px - origin_x) * scale_to_font, 1), round((py - origin_y) * scale_to_font, 1)]
        for px, py in poly
    ]


def trace_glyph(font_tt: TTFont, pil_font: ImageFont.FreeTypeFont, ch: str) -> dict:
    units_per_em = font_tt["head"].unitsPerEm
    os2 = font_tt["OS/2"]
    ascent = os2.sTypoAscender
    descent = os2.sTypoDescender
    cmap = font_tt.getBestCmap()
    glyph_set = font_tt.getGlyphSet()
    glyph_name = cmap[ord(ch)]
    advance_width = glyph_set[glyph_name].width

    # Exact SVG outline in top-down font units: y_svg = ascent - y_font.
    svg_pen = SVGPathPen(glyph_set)
    t_pen = TransformPen(svg_pen, (1, 0, 0, -1, 0, ascent))
    glyph_set[glyph_name].draw(t_pen)
    path_d = svg_pen.getCommands()

    # Render glyph at RENDER_PX onto generous canvas for centerline thinning.
    scale_px = RENDER_PX / units_per_em
    canvas_w = max(int(math.ceil(advance_width * scale_px)) + PAD * 2, 260)
    canvas_h = int(math.ceil((ascent - descent) * scale_px)) + PAD * 2
    img = Image.new("L", (canvas_w, canvas_h), 0)
    draw = ImageDraw.Draw(img)

    # Align using Pillow's anchor="ls" (left, baseline) at exact origin.
    origin_x = PAD
    baseline_y = PAD + int(round(ascent * scale_px))
    origin_y = baseline_y - ascent * scale_px
    draw.text((origin_x, baseline_y), ch, fill=255, font=pil_font, anchor="ls")

    arr = np.array(img)
    _, binary = cv2.threshold(arr, 127, 255, cv2.THRESH_BINARY)
    skel = zhang_suen_thin(binary)

    raw_segs = trace_segments(skel)
    pruned = prune_spurs(raw_segs)
    merged = merge_plain_bends(pruned)

    # Filter tiny dot remnants only when larger strokes exist.
    inv_scale = units_per_em / RENDER_PX
    strokes = [simplify_and_orient(s, origin_x, origin_y, inv_scale) for s in merged]
    if len(strokes) > 1:
        max_len = max(poly_len([(p[0], p[1]) for p in st]) for st in strokes)
        strokes = [st for st in strokes if poly_len([(p[0], p[1]) for p in st]) >= min(45.0, max_len * 0.12)]

    # Order strokes left-to-right (by starting x, breaking ties top-to-bottom).
    strokes.sort(key=lambda st: (round(st[0][0] / 35.0), st[0][1]))

    # Ensure punctuation like "." still has a usable micro-stroke.
    if not strokes:
        ys, xs = np.nonzero(binary)
        if len(xs) > 0:
            cx = (float(np.mean(xs)) - origin_x) * inv_scale
            cy_min = (float(np.min(ys)) - origin_y) * inv_scale
            cy_max = (float(np.max(ys)) - origin_y) * inv_scale
            strokes = [[[round(cx, 1), round(cy_min, 1)], [round(cx, 1), round(max(cy_max, cy_min + 12.0), 1)]]]

    return {
        "advance": round(advance_width, 1),
        "path": path_d,
        "strokes": strokes,
    }


def main() -> None:
    font_path = ensure_font()
    font_tt = TTFont(str(font_path))
    pil_font = ImageFont.truetype(str(font_path), RENDER_PX)

    units_per_em = font_tt["head"].unitsPerEm
    os2 = font_tt["OS/2"]
    glyphs_out = {}
    for ch in GLYPHS:
        glyphs_out[ch] = trace_glyph(font_tt, pil_font, ch)

    data = {
        "font": "Bebas Neue",
        "unitsPerEm": units_per_em,
        "ascent": os2.sTypoAscender,
        "descent": os2.sTypoDescender,
        "glyphs": glyphs_out,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")

    # Self-checks
    for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789":
        g = glyphs_out[ch]
        assert g["path"], f"Missing SVG path for {ch}"
        assert len(g["strokes"]) >= 1, f"No strokes traced for {ch}"
        for st in g["strokes"]:
            assert len(st) >= 2, f"Stroke too short for {ch}"

    sample = {ch: len(glyphs_out[ch]["strokes"]) for ch in "PORTFLI"}
    print(f"Exported {len(glyphs_out)} glyphs to {OUT_PATH} ({OUT_PATH.stat().st_size // 1024} KB)")
    print("Stroke counts (PORTFLI):", sample)


if __name__ == "__main__":
    main()
