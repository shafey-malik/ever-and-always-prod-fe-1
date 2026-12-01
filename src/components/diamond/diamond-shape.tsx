import { DIAMOND_GEOMETRY, type DiamondShapeId } from '@/lib/diamond-shapes';

interface DiamondShapeProps {
  shape: DiamondShapeId;
  /** Colour comes from `currentColor` — set it with a text-* class so it follows the theme */
  className?: string;
  title?: string;
}

/**
 * A diamond cut glyph — the original artwork, drawn in code. The facet gaps are
 * real holes (evenodd), so whatever sits behind shows through, exactly as the PNG.
 * Server-safe: no hooks, no client JS, no network request.
 */
export function DiamondShape({ shape, className = '', title }: DiamondShapeProps) {
  return (
    <svg
      viewBox="-50 -50 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d={DIAMOND_GEOMETRY[shape].glyph} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
