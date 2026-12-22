"""Cut out the flat grey background from me.jpg and create a matching pencil sketch."""

from collections import deque
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "me.jpg"
OUT_DIR = ROOT / "public" / "assets"
MAX_SIZE = 900


def flood_cutout(rgb: np.ndarray) -> np.ndarray:
    h, w, _ = rgb.shape
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)

    # Estimate flat background colour from top margin where only grey exists.
    top_strip = lab[: max(8, h // 20), :, :].reshape(-1, 3)
    bg_lab = np.median(top_strip, axis=0)
    dist = np.linalg.norm(lab - bg_lab, axis=2)

    # Slightly stricter threshold for pixels far from neutral grey chroma so cream never leaks.
    chroma_diff = np.linalg.norm(lab[:, :, 1:] - bg_lab[1:], axis=2)
    is_bg_candidate = (dist < 22.0) & (chroma_diff < 12.0)

    # Seed strictly from top edge and upper side edges so the cream sweater at the bottom is safe.
    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    def push(y: int, x: int) -> None:
        if 0 <= y < h and 0 <= x < w and not visited[y, x] and is_bg_candidate[y, x]:
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        push(0, x)
    upper_h = int(h * 0.72)
    for y in range(upper_h):
        push(y, 0)
        push(y, w - 1)

    while q:
        y, x = q.popleft()
        push(y - 1, x)
        push(y + 1, x)
        push(y, x - 1)
        push(y, x + 1)

    # Remove tiny isolated grey holes enclosed near hair strands if near exact bg colour.
    fg = (~visited).astype(np.uint8) * 255

    # Keep the largest connected foreground component (the portrait).
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    if num_labels > 1:
        largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = np.where(labels == largest, 255, 0).astype(np.uint8)

    # Soften hairline edge by 1.5px and pull back slight grey fringe.
    alpha_soft = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), sigmaX=1.1, sigmaY=1.1)
    # Slightly tighten semi-transparent outer halo so flat grey doesn't bleed onto cream.
    alpha = np.clip((alpha_soft - 28.0) / (240.0 - 28.0) * 255.0, 0, 255).astype(np.uint8)

    # Color decontamination along semi-transparent edge pixels.
    edge_band = (alpha > 0) & (alpha < 245)
    bg_rgb = np.median(rgb[: max(8, h // 20), :, :].reshape(-1, 3), axis=0)
    out_rgb = rgb.astype(np.float32).copy()
    if np.any(edge_band):
        a = np.clip(alpha[edge_band].astype(np.float32) / 255.0, 0.25, 1.0)[:, None]
        decontam = (out_rgb[edge_band] - (1.0 - a) * bg_rgb[None, :]) / a
        out_rgb[edge_band] = np.clip(decontam, 0, 255)

    return np.dstack([out_rgb.astype(np.uint8), alpha])


def make_pencil_sketch(rgba: np.ndarray) -> np.ndarray:
    rgb = rgba[:, :, :3]
    alpha = rgba[:, :, 3]

    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    # Smooth color-dodge pencil shading.
    inv = 255 - gray
    blur = cv2.GaussianBlur(inv, (21, 21), sigmaX=0)
    dodge = cv2.divide(gray, np.maximum(255 - blur, 1), scale=255)

    # Fine ink/graphite contour lines from gentle bilateral filter + Sobel gradient.
    smooth = cv2.bilateralFilter(gray, d=5, sigmaColor=35, sigmaSpace=35)
    gx = cv2.Sobel(smooth, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(smooth, cv2.CV_32F, 0, 1, ksize=3)
    mag = np.sqrt(gx * gx + gy * gy)
    mag_norm = np.clip(mag / (np.percentile(mag[alpha > 128], 96) + 1e-5), 0, 1)
    edges = (1.0 - 0.82 * (mag_norm ** 1.15))

    # Subtle diagonal paper hatching in darker regions for authentic graphite feel.
    h, w = gray.shape
    yy, xx = np.indices((h, w))
    hatch = 0.92 + 0.08 * np.sin((xx + yy) * 0.9)
    darkness = np.clip(1.0 - gray.astype(np.float32) / 235.0, 0, 1)
    hatch_layer = 1.0 - darkness * (1.0 - hatch) * 0.7

    tone = np.clip((dodge.astype(np.float32) / 255.0) * 0.85 + 0.15, 0, 1)
    sketch_val = np.clip(tone * edges * hatch_layer, 0, 1)
    # Darken slightly for crisp readability against cream print paper.
    sketch_val = np.power(sketch_val, 1.35)

    paper = np.array([250.0, 244.0, 234.0], dtype=np.float32)  # #FAF4EA
    graphite = np.array([43.0, 20.0, 22.0], dtype=np.float32)  # #2B1416
    out_rgb = graphite[None, None, :] + (paper - graphite)[None, None, :] * sketch_val[:, :, None]

    # Set pixels outside alpha to paper colour to avoid dark fringes when scaled.
    out_rgb = np.clip(out_rgb, 0, 255).astype(np.uint8)
    return np.dstack([out_rgb, alpha])


def main() -> None:
    if not SRC.exists():
        raise FileNotFoundError(f"Portrait source not found: {SRC}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    img = Image.open(SRC).convert("RGB")

    # Enforce square crop centered horizontally if source is slightly non-square.
    w, h = img.size
    if w != h:
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        img = img.crop((left, top, left + side, top + side))

    if img.width > MAX_SIZE:
        img = img.resize((MAX_SIZE, MAX_SIZE), Image.Resampling.LANCZOS)

    rgb = np.array(img)
    cutout = flood_cutout(rgb)
    sketch = make_pencil_sketch(cutout)

    cutout_path = OUT_DIR / "me-cutout.png"
    sketch_path = OUT_DIR / "me-sketch.png"
    Image.fromarray(cutout, mode="RGBA").save(cutout_path, optimize=True)
    Image.fromarray(sketch, mode="RGBA").save(sketch_path, optimize=True)

    # Self-checks
    c = np.array(Image.open(cutout_path))
    s = np.array(Image.open(sketch_path))
    assert c.ndim == 3 and c.shape[2] == 4, "cutout must be RGBA"
    assert s.ndim == 3 and s.shape[2] == 4, "sketch must be RGBA"
    assert c.shape == s.shape, "cutout and sketch dimensions must match"

    top_transparent_ratio = float(np.mean(c[:10, :, 3] < 20))
    bottom_center_opaque_ratio = float(np.mean(c[-40:, c.shape[1] // 3 : 2 * c.shape[1] // 3, 3] > 200))
    print(f"Saved {cutout_path.name} and {sketch_path.name} ({c.shape[1]}x{c.shape[0]})")
    print(f"Top border transparent ratio: {top_transparent_ratio:.3f}")
    print(f"Bottom center opaque ratio:   {bottom_center_opaque_ratio:.3f}")
    assert top_transparent_ratio > 0.90, f"Top border should be mostly transparent, got {top_transparent_ratio:.3f}"
    assert bottom_center_opaque_ratio > 0.90, (
        f"Bottom center sweater should be opaque, got {bottom_center_opaque_ratio:.3f}"
    )


if __name__ == "__main__":
    main()
