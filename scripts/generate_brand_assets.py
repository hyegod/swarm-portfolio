"""Generate crisp multi-resolution GODDEV favicons and 1200x630 editorial Open Graph card."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FONT_DISPLAY = ROOT / "scripts" / "fonts" / "BebasNeue-Regular.ttf"
PORTRAIT_PATH = PUBLIC / "assets" / "me-cutout.png"

# Exact brand palette from src/styles/base.css
BG_CREAM = (235, 233, 227)
FOREST = (27, 40, 36)
FOREST_INK = (35, 51, 46)
OLIVE = (102, 102, 86)
PINK = (255, 107, 181)
PINK_INK = (184, 33, 108)


def blend_rgb(fg: tuple[int, int, int], bg: tuple[int, int, int], alpha: float) -> tuple[int, int, int]:
    return tuple(int(round(fg[i] * alpha + bg[i] * (1.0 - alpha))) for i in range(3))


def find_system_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    win_fonts = Path("C:/Windows/Fonts")
    for name in candidates:
        p = win_fonts / name
        if p.exists():
            return ImageFont.truetype(str(p), size=size)
    return ImageFont.truetype(str(FONT_DISPLAY), size=size)


def diamond_pts(cx: float, cy: float, r: float) -> list[tuple[float, float]]:
    return [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]


def draw_goddev_mark_sharp(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    outer_r: float,
    stroke_thickness: float,
    stroke_color: tuple[int, ...],
    bg_fill: tuple[int, ...],
    brace_color: tuple[int, ...],
    node_color: tuple[int, ...],
) -> None:
    """Draw razor-sharp mitered diamond frame using nested polygons (zero jagged line-cap corners)."""
    # 1. Solid outer diamond
    draw.polygon(diamond_pts(cx, cy, outer_r), fill=stroke_color)
    # 2. Inner cutout diamond creating exact uniform perpendicular stroke width (sqrt(2) * thickness)
    inner_r = max(1.0, outer_r - stroke_thickness * 1.4142)
    draw.polygon(diamond_pts(cx, cy, inner_r), fill=bg_fill)

    # 3. Precision cross-bracing ticks tucked cleanly inside the inner diamond walls (zero overlap over cream frame)
    bw = max(1.0, stroke_thickness * 0.6)
    half_bw = bw / 2.0
    gap = outer_r * 0.48
    brace_outer = inner_r - half_bw * 1.4142
    # Top, bottom, left, right braces
    draw.rectangle([cx - half_bw, cy - brace_outer, cx + half_bw, cy - gap], fill=brace_color)
    draw.rectangle([cx - half_bw, cy + gap, cx + half_bw, cy + brace_outer], fill=brace_color)
    draw.rectangle([cx - brace_outer, cy - half_bw, cx - gap, cy + half_bw], fill=brace_color)
    draw.rectangle([cx + gap, cy - half_bw, cx + brace_outer, cy + half_bw], fill=brace_color)

    # 4. Electric-pink rotated center structural node
    nr = outer_r * 0.34
    draw.polygon(diamond_pts(cx, cy, nr), fill=node_color)


ICON_BG = (24, 36, 32)
ICON_RADIUS = 0.24
GD_FONT_SCALE = 0.76
GD_GAP = 0.04


def render_icon(size: int, rounded: bool = True) -> Image.Image:
    """Bold Bebas Neue monogram: cream G + electric-pink D on deep forest squircle."""
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if rounded:
        draw.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * ICON_RADIUS), fill=ICON_BG + (255,))
    else:
        draw.rectangle([0, 0, s - 1, s - 1], fill=ICON_BG + (255,))

    font = ImageFont.truetype(str(FONT_DISPLAY), int(s * GD_FONT_SCALE))
    bb_g = draw.textbbox((0, 0), "G", font=font)
    bb_d = draw.textbbox((0, 0), "D", font=font)
    wg, hg = bb_g[2] - bb_g[0], bb_g[3] - bb_g[1]
    wd = bb_d[2] - bb_d[0]
    gap = int(s * GD_GAP)
    x0 = (s - (wg + gap + wd)) // 2
    y0 = (s - hg) // 2 - bb_g[1]
    draw.text((x0 - bb_g[0], y0), "G", font=font, fill=BG_CREAM + (255,))
    draw.text((x0 + wg + gap - bb_d[0], y0), "D", font=font, fill=PINK + (255,))
    return img.resize((size, size), Image.Resampling.LANCZOS)


def generate_favicon_svg() -> None:
    """Vector favicon using the real Bebas Neue G/D outlines (no webfont dependency)."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont

    tt = TTFont(str(FONT_DISPLAY))
    gs = tt.getGlyphSet()
    cmap = tt.getBestCmap()
    upm = tt["head"].unitsPerEm
    view = 64.0
    px = view * GD_FONT_SCALE / upm

    def bounds(ch: str) -> tuple[float, float, float, float]:
        from fontTools.pens.boundsPen import BoundsPen
        bp = BoundsPen(gs)
        gs[cmap[ord(ch)]].draw(bp)
        return bp.bounds

    g_b, d_b = bounds("G"), bounds("D")
    wg, wd = (g_b[2] - g_b[0]) * px, (d_b[2] - d_b[0]) * px
    hg = (g_b[3] - g_b[1]) * px
    gap = view * GD_GAP
    x0 = (view - (wg + gap + wd)) / 2
    top = (view - hg) / 2

    def path_for(ch: str, left: float, b: tuple[float, float, float, float]) -> str:
        pen = SVGPathPen(gs)
        # flip Y: font units are y-up
        tp = TransformPen(pen, (px, 0, 0, -px, left - b[0] * px, top + g_b[3] * px))
        gs[cmap[ord(ch)]].draw(tp)
        return pen.getCommands()

    g_path = path_for("G", x0, g_b)
    d_path = path_for("D", x0 + wg + gap, d_b)
    bg = "#%02X%02X%02X" % ICON_BG
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">\n'
        f'  <rect width="64" height="64" rx="{view * ICON_RADIUS:.2f}" fill="{bg}"/>\n'
        f'  <path fill="#EBE9E3" d="{g_path}"/>\n'
        f'  <path fill="#FF6BB5" d="{d_path}"/>\n'
        "</svg>\n"
    )
    (PUBLIC / "favicon.svg").write_text(svg, encoding="utf-8")
    print("Generated favicon.svg from Bebas Neue outlines")


def generate_favicons() -> None:
    generate_favicon_svg()
    render_icon(512, rounded=True).save(PUBLIC / "icon-512.png", optimize=True)
    render_icon(32, rounded=True).save(PUBLIC / "favicon-32x32.png", optimize=True)
    # Full-bleed dark forest square for iOS home screen squircle mask
    render_icon(180, rounded=False).convert("RGB").save(PUBLIC / "apple-touch-icon.png", optimize=True)
    render_icon(48, rounded=True).save(
        PUBLIC / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print("Generated crisp favicons: icon-512.png, favicon-32x32.png, apple-touch-icon.png, favicon.ico")


def generate_og_image() -> None:
    W, H = 1200, 630
    canvas = Image.new("RGBA", (W, H), BG_CREAM + (255,))
    draw = ImageDraw.Draw(canvas)

    # Pre-blended subtle editorial hairline colors (clean studio paper aesthetic — NO dark grid!)
    hairline = blend_rgb(FOREST_INK, BG_CREAM, 0.16) + (255,)
    hairline_soft = blend_rgb(FOREST_INK, BG_CREAM, 0.08) + (255,)
    pink_axis = blend_rgb(PINK_INK, BG_CREAM, 0.22) + (255,)
    ghost_olive = blend_rgb(OLIVE, BG_CREAM, 0.12) + (255,)
    reticle_pink = blend_rgb(PINK, BG_CREAM, 0.72) + (255,)
    reticle_dark = blend_rgb(FOREST_INK, BG_CREAM, 0.22) + (255,)

    # Top electric-pink hairline accent bar (matches ElevationScrollBar)
    draw.rectangle([0, 0, 420, 5], fill=PINK + (255,))

    # Subtle single architectural drafting axes & top rail
    draw.line([(0, 80), (W, 80)], fill=hairline, width=1)
    draw.line([(680, 80), (680, H)], fill=hairline_soft, width=1)
    draw.line([(924, 80), (924, H)], fill=pink_axis, width=1)
    draw.line([(0, 355), (W, 355)], fill=hairline_soft, width=1)

    # Fonts
    font_bebas_xxl = ImageFont.truetype(str(FONT_DISPLAY), size=176)
    font_bebas_sm = ImageFont.truetype(str(FONT_DISPLAY), size=34)
    font_bebas_tag = ImageFont.truetype(str(FONT_DISPLAY), size=44)
    font_mono_bold = find_system_font(["consolab.ttf", "lucon.ttf", "courbd.ttf"], size=15)
    font_mono = find_system_font(["consola.ttf", "lucon.ttf", "cour.ttf"], size=14)
    font_body = find_system_font(["segoeui.ttf", "arial.ttf"], size=22)

    # Top editorial rail (matches GODDEV navbar)
    draw_goddev_mark_sharp(
        draw=draw,
        cx=72,
        cy=42,
        outer_r=15,
        stroke_thickness=2.5,
        stroke_color=FOREST_INK + (255,),
        bg_fill=BG_CREAM + (255,),
        brace_color=blend_rgb(FOREST_INK, BG_CREAM, 0.5) + (255,),
        node_color=PINK + (255,),
    )
    draw.text((98, 25), "GODDEV", font=font_bebas_sm, fill=FOREST_INK + (255,))
    draw.line([(208, 28), (208, 56)], fill=hairline, width=1)
    draw.text((228, 35), "CIVIL ENGINEERING  ×  FULL-STACK SOFTWARE", font=font_mono_bold, fill=OLIVE + (255,))
    draw.text((886, 36), "MAKASSAR · 05°08'S · 119°25'E", font=font_mono, fill=OLIVE + (255,))

    # Subtle monumental ghost word behind right portrait
    draw.text(
        (672, 114),
        "RIGOR",
        font=ImageFont.truetype(str(FONT_DISPLAY), size=248),
        fill=ghost_olive,
    )

    # Editorial drafting reticle framing Godlift's portrait on right
    rcx, rcy = 924, 348
    draw.ellipse([rcx - 216, rcy - 216, rcx + 216, rcy + 216], outline=reticle_pink, width=2)
    draw.ellipse([rcx - 192, rcy - 192, rcx + 192, rcy + 192], outline=reticle_dark, width=1)
    # Cardinal pink drafting ticks
    draw.line([(rcx, rcy - 230), (rcx, rcy - 202)], fill=PINK_INK + (255,), width=3)
    draw.line([(rcx, rcy + 202), (rcx, rcy + 230)], fill=PINK_INK + (255,), width=3)
    draw.line([(rcx - 230, rcy), (rcx - 202, rcy)], fill=PINK_INK + (255,), width=3)
    draw.line([(rcx + 202, rcy), (rcx + 230, rcy)], fill=PINK_INK + (255,), width=3)

    # Left Hero Typography (clean, airy, unmistakable at small social preview sizes)
    draw.text((58, 108), "GODLIFT", font=font_bebas_xxl, fill=FOREST + (255,))
    draw.text((58, 256), "FARRELIO", font=font_bebas_xxl, fill=OLIVE + (255,))

    # Electric-pink accent rule + crisp discipline subtitle
    draw.rectangle([62, 438, 116, 444], fill=PINK + (255,))
    draw.text((130, 419), "STRUCTURAL RIGOR  ·  BIM & CODE", font=font_bebas_tag, fill=PINK_INK + (255,))
    draw.text(
        (62, 472),
        "Seismic load paths, BIM automation & 60 FPS web/3D systems.",
        font=font_body,
        fill=FOREST_INK + (255,),
    )

    # Bottom hairline metadata strip (strictly clear of portrait on the right)
    draw.line([(62, 534), (620, 534)], fill=hairline, width=1)
    draw.text((62, 554), "SNI 1726 · ETABS · REVIT API · REACT · TS · WEBGL2", font=font_mono_bold, fill=OLIVE + (255,))

    # Godlift's custom illustrated Hero portrait anchored flush to bottom edge on right
    if PORTRAIT_PATH.exists():
        portrait = Image.open(PORTRAIT_PATH).convert("RGBA")
        target_h = 544
        ratio = target_h / portrait.height
        target_w = int(portrait.width * ratio)
        portrait = portrait.resize((target_w, target_h), Image.Resampling.LANCZOS)
        px = 924 - target_w // 2
        py = H - target_h
        canvas.alpha_composite(portrait, (px, py))

    # Crisp dark forest studio pill bottom-right
    pill_box = [1004, 558, 1164, 598]
    draw.rounded_rectangle(pill_box, radius=20, fill=FOREST + (255,))
    draw.ellipse([1022, 573, 1032, 583], fill=PINK + (255,))
    draw.text((1042, 570), "GODDEV '26", font=font_mono_bold, fill=BG_CREAM + (255,))

    # Crisp dark baseline along bottom edge
    draw.rectangle([0, H - 3, W, H], fill=FOREST + (255,))

    canvas.convert("RGB").save(PUBLIC / "og-image.png", optimize=True)
    print(f"Generated polished OG image: {PUBLIC / 'og-image.png'} ({W}x{H})")


if __name__ == "__main__":
    generate_favicons()
    generate_og_image()
