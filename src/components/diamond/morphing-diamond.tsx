'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { motion, animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { DIAMOND_GEOMETRY, DIAMOND_SHAPES, type DiamondShapeId } from '@/lib/diamond-shapes';

interface MorphingDiamondProps {
  shape: DiamondShapeId;
  className?: string;
  /** One-shot ring of light on every change (off for tiny sizes) */
  ping?: boolean;
}

// Outline reshapes on a strong ease-in-out (on-screen movement)
const MORPH = { duration: 0.7, ease: [0.77, 0, 0.175, 1] as const };
// Old facets close toward the centre as the outline starts to move…
const FACETS_OUT = { duration: 0.2, ease: [0.23, 1, 0.32, 1] as const };
// …and the new ones bloom outward as it lands
const FACETS_IN = { duration: 0.5, delay: 0.38, ease: [0.23, 1, 0.32, 1] as const };
// The physical "turn": a velocity impulse into a spring, so rapid changes blend
// from the live value instead of restarting (interruptible, Apple-style)
const TURN = { type: 'spring' as const, stiffness: 120, damping: 14, mass: 0.9 };

/**
 * One stone that reshapes itself into the selected cut. Every cut's silhouette
 * shares the same 360-point structure, so the outline interpolates point-for-point;
 * each cut's facet gaps are cut out of it with a mask. At rest it matches the
 * original glyph exactly.
 */
export function MorphingDiamond({ shape, className = '', ping = true }: MorphingDiamondProps) {
  const reduce = useReducedMotion();
  const maskId = `facets-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rotate = useMotionValue(0);
  const scale = useMotionValue(1);
  const prev = useRef(shape);
  const [pings, setPings] = useState(0);

  useEffect(() => {
    if (prev.current === shape) return;
    const from = DIAMOND_SHAPES.indexOf(prev.current);
    const to = DIAMOND_SHAPES.indexOf(shape);
    prev.current = shape;
    if (reduce) return;
    // Turn in the direction the selection moved
    const dir = to >= from ? 1 : -1;
    const r = animate(rotate, 0, { ...TURN, velocity: dir * 260 });
    const s = animate(scale, 1, { ...TURN, velocity: -1.6 });
    if (ping) setPings((n) => n + 1);
    return () => {
      r.stop();
      s.stop();
    };
  }, [shape, reduce, ping, rotate, scale]);

  return (
    <div className={`relative ${className}`}>
      {/* One-shot ring of light, re-keyed per change */}
      {ping && pings > 0 && (
        <motion.span
          key={pings}
          aria-hidden
          className="pointer-events-none absolute inset-[6%] rounded-full border border-[hsl(var(--secondary))]"
          initial={{ opacity: 0.45, scale: 0.85 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 0.95, ease: [0.23, 1, 0.32, 1] }}
        />
      )}
      <motion.svg
        viewBox="-50 -50 100 100"
        className="relative w-full h-full overflow-visible"
        style={{ rotate, scale }}
        role="img"
        aria-label={`${shape} cut diamond`}
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
            <rect x="-60" y="-60" width="120" height="120" fill="white" />
            {DIAMOND_SHAPES.map((id) => {
              const on = id === shape;
              return (
                <motion.path
                  key={id}
                  d={DIAMOND_GEOMETRY[id].gaps}
                  fill="black"
                  fillRule="evenodd"
                  initial={false}
                  animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.86 }}
                  transition={reduce ? { duration: 0 } : on ? FACETS_IN : FACETS_OUT}
                  style={{ transformOrigin: '0px 0px', transformBox: 'view-box' }}
                />
              );
            })}
          </mask>
        </defs>
        <motion.path
          initial={false}
          animate={{ d: DIAMOND_GEOMETRY[shape].silhouette }}
          transition={reduce ? { duration: 0 } : MORPH}
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
      </motion.svg>
    </div>
  );
}
