/**
 * Diamond cut glyphs, in code.
 *
 * The artwork is a faithful vector trace of the original PNG glyphs
 * (scripts/trace-diamond-glyphs.py → lib/diamond-glyphs.ts). For morphing, each
 * cut's convex silhouette is resampled at the SAME 360 angles, so every cut shares
 * one path structure and can reshape point-for-point into any other; its facet
 * gaps are cut out of that silhouette with a mask.
 *
 * Resampling runs once at module load (10 cuts × 360 rays, ray-polygon tests) —
 * well under a millisecond.
 */

import { DIAMOND_GLYPHS } from './diamond-glyphs';

export const DIAMOND_SHAPES = [
  'round', 'princess', 'emerald', 'oval', 'cushion', 'pear',
  'radiant', 'asscher', 'marquise', 'heart',
] as const;
export type DiamondShapeId = (typeof DIAMOND_SHAPES)[number];

const RAYS = 360;

// Distance from the origin to a convex polygon's edge along a ray (clockwise from 12 o'clock)
function rayToHull(hull: readonly (readonly [number, number])[], angle: number) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  let best = 0;
  for (let i = 0; i < hull.length; i++) {
    const [x1, y1] = hull[i];
    const [x2, y2] = hull[(i + 1) % hull.length];
    const ex = x2 - x1;
    const ey = y2 - y1;
    const denom = dx * ey - dy * ex;
    if (Math.abs(denom) < 1e-9) continue;
    const t = (x1 * ey - y1 * ex) / denom; // distance along the ray
    const u = (x1 * dy - y1 * dx) / denom; // position along the edge
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t);
  }
  return best;
}

function silhouette(hull: readonly (readonly [number, number])[]) {
  const pts: string[] = [];
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2;
    const r = rayToHull(hull, a);
    pts.push(`${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

export interface DiamondGeometry {
  /** The original artwork, exact — fill-rule evenodd */
  glyph: string;
  /** Convex outer silhouette, 360 points in a shared structure — morphable */
  silhouette: string;
  /** Facet gaps to cut out of the silhouette */
  gaps: string;
}

export const DIAMOND_GEOMETRY: Record<DiamondShapeId, DiamondGeometry> = Object.fromEntries(
  DIAMOND_SHAPES.map((id) => {
    const g = DIAMOND_GLYPHS[id];
    return [id, { glyph: g.glyph, gaps: g.gaps, silhouette: silhouette(g.hull) }];
  }),
) as Record<DiamondShapeId, DiamondGeometry>;

/** Map a facet value / product label ("Round Brilliant", "Pear-shaped") to a cut id */
export function toDiamondShape(name?: string | null): DiamondShapeId | null {
  if (!name) return null;
  const v = name.toLowerCase();
  return DIAMOND_SHAPES.find((id) => v.includes(id)) ?? null;
}
