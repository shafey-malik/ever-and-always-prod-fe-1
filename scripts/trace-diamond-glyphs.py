"""
Trace the diamond cut glyphs (public/<cut>.png) into SVG path data.

The PNGs are pure black on transparent, so the alpha channel *is* the artwork.
Each one is vectorised with marching squares (sub-pixel, interpolated on the
anti-aliased edge) and simplified with Ramer-Douglas-Peucker, giving a faithful
vector copy of the original drawing. Two extra layers are derived for the morph:

  hull  - the cut's outer silhouette (every cut is convex), used to morph cut->cut
  gaps  - the facet gaps inside that silhouette, cut out of it with a mask

Output: src/lib/diamond-glyphs.ts (generated - do not edit by hand).
Run from the project root:  python scripts/trace-diamond-glyphs.py   (needs Pillow)
"""

import math
import os

from PIL import Image

# Traced from the original artwork in public/<cut>.png
PNG_CUTS = ["round", "princess", "emerald", "oval", "cushion", "pear"]
# Drawn here in the same language (solid fill, 16px facet gaps at 512) for cuts with no PNG
DRAWN_CUTS = ["radiant", "asscher", "marquise", "heart"]
CUTS = PNG_CUTS + DRAWN_CUTS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOLERANCE = 0.45  # px at 512 - invisible at any display size
VIEW = 100.0  # output viewBox is -50..50


def load_alpha(path):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    a = im.getchannel("A").load()
    return w, h, [[a[x, y] / 255.0 for x in range(w)] for y in range(h)]


# ── Drawn cuts ────────────────────────────────────────────────────────────────
# Supersampled 4x then downsampled, so the tracer sees the same anti-aliased edge as the PNGs.

SS = 4
GAP = 16  # facet gap width at 512, measured from the original glyphs


def _canvas():
    from PIL import ImageDraw
    im = Image.new("L", (512 * SS, 512 * SS), 0)
    return im, ImageDraw.Draw(im)


def _s(pts):
    return [(x * SS, y * SS) for x, y in pts]


def _gap_line(d, a, b):
    d.line(_s([a, b]), fill=0, width=GAP * SS)


def _gap_ring(d, pts):
    d.line(_s(pts + [pts[0]]), fill=0, width=GAP * SS, joint="curve")


def _extend(c, p, k=3.0):
    """Point beyond p along the ray c->p, so a gap line always cuts through the outline."""
    return (c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k)


def _octagon(cx, cy, hw, hh, cut):
    return [(cx - hw + cut, cy - hh), (cx + hw - cut, cy - hh), (cx + hw, cy - hh + cut), (cx + hw, cy + hh - cut),
            (cx + hw - cut, cy + hh), (cx - hw + cut, cy + hh), (cx - hw, cy + hh - cut), (cx - hw, cy - hh + cut)]


def draw_cut(cut):
    im, d = _canvas()
    c = (256, 256)
    if cut == "radiant":
        # Octagonal rectangle; inset table + four corner gaps (the cushion's construction, squared off)
        outer = _octagon(256, 256, 180, 232, 58)
        d.polygon(_s(outer), fill=255)
        table = _octagon(256, 256, 112, 162, 36)
        _gap_ring(d, table)
        # Gap from the middle of each cut corner of the table, straight out through the outline's corner
        for a, b in ((7, 0), (1, 2), (3, 4), (5, 6)):
            mid = ((table[a][0] + table[b][0]) / 2, (table[a][1] + table[b][1]) / 2)
            _gap_line(d, mid, _extend(c, mid, 3.0))
    elif cut == "asscher":
        # Square step cut: two concentric step rings + corner diagonals (the princess's construction)
        outer = _octagon(256, 256, 226, 226, 78)
        d.polygon(_s(outer), fill=255)
        _gap_ring(d, _octagon(256, 256, 160, 160, 56))
        _gap_ring(d, _octagon(256, 256, 98, 98, 34))
        # Corner diagonals start exactly on the inner ring's cut corner (98 - 34/2 along each axis)
        for k in range(4):
            a = math.radians(45 + 90 * k)
            r0 = (98 - 17) * math.sqrt(2)
            _gap_line(d, (256 + r0 * math.cos(a), 256 + r0 * math.sin(a)), (256 + 400 * math.cos(a), 256 + 400 * math.sin(a)))
    elif cut == "marquise":
        # Lens of two arcs, pointed top and bottom; small table + radial gaps (the pear's construction)
        hw, hh = 138, 238
        r = (hw * hw + hh * hh) / (2 * hw)
        pts = []
        for side in (1, -1):
            cxs = 256 - side * (r - hw)
            a0 = math.asin(hh / r)
            for i in range(121):
                t = -a0 + 2 * a0 * i / 120
                x = cxs + side * r * math.cos(t)
                y = 256 + r * math.sin(t) * side
                pts.append((x, y))
        d.polygon(_s(pts), fill=255)
        table = [(256, 256 - 70), (256 + 38, 256 - 24), (256 + 38, 256 + 24), (256, 256 + 70), (256 - 38, 256 + 24), (256 - 38, 256 - 24)]
        _gap_ring(d, table)
        for v in table:
            _gap_line(d, v, _extend(c, v, 8.0))  # long enough to cut through the pointed tips
    elif cut == "heart":
        pts = []
        for i in range(360):
            t = 2 * math.pi * i / 360
            x = 16 * math.sin(t) ** 3
            y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
            pts.append((256 + x * 14.2, 248 - y * 14.2))
        d.polygon(_s(pts), fill=255)
        tc = (256, 262)
        table = [(256, 262 - 46), (256 + 44, 262 - 14), (256 + 30, 262 + 40), (256 - 30, 262 + 40), (256 - 44, 262 - 14)]
        _gap_ring(d, table)
        for v in table:
            _gap_line(d, v, _extend(tc, v, 6.0))
    else:
        raise ValueError(cut)
    im = im.resize((512, 512), Image.LANCZOS)
    a = im.load()
    return 512, 512, [[a[x, y] / 255.0 for x in range(512)] for y in range(512)]


def marching_squares(field, w, h, level=0.5):
    """Closed contours of `field` at `level`. Grid padded with zeros so every contour closes."""
    def v(x, y):
        if 0 <= x < w and 0 <= y < h:
            return field[y][x]
        return 0.0

    def lerp(p0, p1, v0, v1):
        t = 0.5 if v1 == v0 else (level - v0) / (v1 - v0)
        return (p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t)

    adj = {}
    pos = {}

    def link(e1, e2):
        adj.setdefault(e1, []).append(e2)
        adj.setdefault(e2, []).append(e1)

    for y in range(-1, h):
        for x in range(-1, w):
            tl, tr, br, bl = v(x, y), v(x + 1, y), v(x + 1, y + 1), v(x, y + 1)
            idx = (tl >= level) << 3 | (tr >= level) << 2 | (br >= level) << 1 | (bl >= level)
            if idx in (0, 15):
                continue
            # edge keys + interpolated crossing points (pixel centres at i + 0.5)
            P = lambda px, py: (px + 0.5, py + 0.5)
            edges = {
                "t": (("h", x, y), lerp(P(x, y), P(x + 1, y), tl, tr)),
                "r": (("v", x + 1, y), lerp(P(x + 1, y), P(x + 1, y + 1), tr, br)),
                "b": (("h", x, y + 1), lerp(P(x, y + 1), P(x + 1, y + 1), bl, br)),
                "l": (("v", x, y), lerp(P(x, y), P(x, y + 1), tl, bl)),
            }
            for k, (key, p) in edges.items():
                pos[key] = p
            centre = (tl + tr + br + bl) / 4
            table = {
                1: [("l", "b")], 2: [("b", "r")], 3: [("l", "r")], 4: [("t", "r")],
                6: [("t", "b")], 7: [("l", "t")], 8: [("l", "t")], 9: [("t", "b")],
                11: [("t", "r")], 12: [("l", "r")], 13: [("b", "r")], 14: [("l", "b")],
                5: [("l", "t"), ("b", "r")] if centre >= level else [("l", "b"), ("t", "r")],
                10: [("l", "b"), ("t", "r")] if centre >= level else [("l", "t"), ("b", "r")],
            }
            for a, b in table[idx]:
                link(edges[a][0], edges[b][0])

    loops, seen = [], set()
    for start in adj:
        if start in seen:
            continue
        loop, prev, cur = [], None, start
        while True:
            seen.add(cur)
            loop.append(pos[cur])
            nxt = [n for n in adj[cur] if n != prev]
            if not nxt:
                break
            prev, cur = cur, nxt[0]
            if cur == start:
                break
        if len(loop) > 4:
            loops.append(loop)
    return loops


def rdp(points, eps):
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-9
    best, idx = -1.0, 0
    for i in range(1, len(points) - 1):
        px, py = points[i]
        d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm
        if d > best:
            best, idx = d, i
    if best > eps:
        return rdp(points[: idx + 1], eps)[:-1] + rdp(points[idx:], eps)
    return [points[0], points[-1]]


def simplify_loop(loop, eps):
    # split the closed loop at its two most distant points, simplify each half
    a = loop[0]
    far = max(range(len(loop)), key=lambda i: (loop[i][0] - a[0]) ** 2 + (loop[i][1] - a[1]) ** 2)
    return rdp(loop[: far + 1], eps)[:-1] + rdp(loop[far:] + [loop[0]], eps)[:-1]


def convex_hull(points):
    pts = sorted(set(points))
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def inside_convex(poly, x, y):
    n, sign = len(poly), 0
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        c = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)
        if c != 0:
            s = 1 if c > 0 else -1
            if sign == 0:
                sign = s
            elif s != sign:
                return False
    return True


def main():
    out = {}
    for cut in CUTS:
        if cut in PNG_CUTS:
            w, h, alpha = load_alpha(os.path.join(ROOT, "public", f"{cut}.png"))
        else:
            w, h, alpha = draw_cut(cut)
        # Every PNG is shown object-contain in a square box: scale by the long side, centre both axes
        side = float(max(w, h))
        cx, cy = w / 2.0, h / 2.0
        # One decimal in a 100-unit box = 0.13px even at the largest display size
        num = lambda v: (f"{v:.1f}".rstrip("0").rstrip(".") or "0").replace("-0", "-0") if abs(v) >= 0.05 else "0"
        norm = lambda p: (num((p[0] - cx) * VIEW / side), num((p[1] - cy) * VIEW / side))
        to_path = lambda loops: " ".join(
            "M" + "L".join(f"{x} {y}" for x, y in map(norm, lp)) + "Z" for lp in loops
        )

        glyph_loops = [simplify_loop(lp, TOLERANCE) for lp in marching_squares(alpha, w, h)]
        hull = convex_hull([p for lp in glyph_loops for p in lp])

        # Gaps: transparent pixels inside the silhouette, grown 3px past it so the mask
        # always cuts cleanly through the outline where a gap meets the edge
        hcx = sum(p[0] for p in hull) / len(hull)
        hcy = sum(p[1] for p in hull) / len(hull)
        grown = []
        for px, py in hull:
            d = math.hypot(px - hcx, py - hcy) or 1
            grown.append((px + (px - hcx) / d * 3, py + (py - hcy) / d * 3))
        gap_field = [
            [(1.0 - alpha[y][x]) if inside_convex(grown, x + 0.5, y + 0.5) else 0.0 for x in range(w)]
            for y in range(h)
        ]
        gap_loops = [simplify_loop(lp, TOLERANCE) for lp in marching_squares(gap_field, w, h)]

        out[cut] = {
            "glyph": to_path(glyph_loops),
            "gaps": to_path(gap_loops),
            "hull": [list(norm(p)) for p in hull],
        }
        print(f"{cut}: {len(glyph_loops)} regions, {len(gap_loops)} gaps, hull {len(hull)} pts")

    lines = [
        "// Generated by scripts/trace-diamond-glyphs.py from public/<cut>.png — do not edit by hand.",
        "// glyph: the original artwork as vector paths (fill-rule evenodd).",
        "// gaps:  facet gaps inside the silhouette; hull: convex outer silhouette (for morphing).",
        "// Coordinates are in a -50..50 viewBox.",
        "",
        "export const DIAMOND_GLYPHS = {",
    ]
    for cut in CUTS:
        d = out[cut]
        hull = ",".join(f"[{x},{y}]" for x, y in d["hull"])
        lines += [
            f"  {cut}: {{",
            f"    glyph: '{d['glyph']}',",
            f"    gaps: '{d['gaps']}',",
            f"    hull: [{hull}] as [number, number][],",
            "  },",
        ]
    lines += ["} as const;", ""]
    target = os.path.join(ROOT, "src", "lib", "diamond-glyphs.ts")
    with open(target, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("wrote", target, os.path.getsize(target), "bytes")


if __name__ == "__main__":
    main()
