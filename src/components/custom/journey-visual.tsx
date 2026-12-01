import { useId } from 'react';
import { DIAMOND_GEOMETRY, toDiamondShape } from '@/lib/diamond-shapes';
import { metalKarat, metalStops, metalTone } from '@/lib/metal';

/**
 * A picture for every option in the ring builder — so no step falls back to a
 * truncated word in a circle. Each visual is a small SVG in a -50..50 box that
 * fills its container; colour comes from theme tokens / currentColor.
 *
 * Returns null when a facet has no visual language, and the caller shows text.
 */

interface JourneyVisualProps {
  facetKey: string;
  value: string;
  /** "thumb" for the option strip, "hero" for the large showcase */
  size?: 'thumb' | 'hero';
  className?: string;
}

const ROUND = DIAMOND_GEOMETRY.round.glyph;
const norm = (s: string) => s.trim().toLowerCase();

/* ── Colour: real hues for fancy colours, a warming scale for D–Z ── */
const FANCY: Record<string, string> = {
  red: 'hsl(355 70% 52%)',
  pink: 'hsl(340 75% 74%)',
  purple: 'hsl(275 45% 55%)',
  orange: 'hsl(28 90% 58%)',
  yellow: 'hsl(48 95% 58%)',
  'yellow green': 'hsl(75 60% 52%)',
  green: 'hsl(145 50% 42%)',
  'light green': 'hsl(130 45% 68%)',
  'blue green': 'hsl(175 55% 42%)',
  'aqua blue': 'hsl(188 70% 58%)',
  'light blue': 'hsl(205 75% 75%)',
  blue: 'hsl(218 70% 52%)',
};
const GRADE_ORDER = 'DEFGHIJKLMNOPQRSTUVWXYZ';

function stoneColour(name: string): string | null {
  const v = norm(name);
  if (FANCY[v]) return FANCY[v];
  if (/^[d-z]$/.test(v)) {
    const i = GRADE_ORDER.indexOf(v.toUpperCase());
    // D: icy white → J and beyond: candlelit warmth
    const t = Math.min(1, i / 6);
    return `hsl(${210 - t * 165} ${18 + t * 52}% ${96 - t * 14}%)`;
  }
  return null;
}

/* ── Clarity: inclusions to show, by grade ── */
function inclusionCount(name: string): number | null {
  const v = norm(name);
  if (v.startsWith('fl')) return 0;
  if (v.startsWith('if')) return 0;
  if (v.startsWith('vvs')) return 1;
  if (v.startsWith('vs')) return 2;
  if (v.startsWith('si')) return 3;
  if (/^i\d?/.test(v)) return 5;
  return null;
}
const INCLUSIONS = [
  { x: 6, y: -4, r: 2.2 },
  { x: -8, y: 7, r: 1.8 },
  { x: 11, y: 10, r: 1.6 },
  { x: -12, y: -9, r: 2 },
  { x: 2, y: 14, r: 1.7 },
];

/* ── Cut quality: sparkle level ── */
function cutLevel(name: string): number | null {
  const v = norm(name);
  if (v.includes('ideal') || v.includes('excellent')) return 3;
  if (v.includes('very good')) return 2;
  if (v.includes('good')) return 1;
  if (v.includes('fair') || v.includes('poor')) return 0;
  return null;
}

const STAR = 'M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z';

function firstNumber(name: string): number | null {
  const m = name.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : null;
}

function Svg({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      {children}
    </svg>
  );
}

export function JourneyVisual({ facetKey, value, size = 'thumb', className = '' }: JourneyVisualProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const key = norm(facetKey);
  const hero = size === 'hero';

  /* Shape — the glyph itself */
  if (key === 'diamond shape') {
    const shape = toDiamondShape(value);
    if (!shape) return null;
    return (
      <Svg className={className}>
        <path d={DIAMOND_GEOMETRY[shape].glyph} fill="currentColor" fillRule="evenodd" />
      </Svg>
    );
  }

  /* Metal — a polished band seen face-on, karat engraved inside */
  if (key === 'metal type') {
    const tone = metalTone(value);
    const karat = metalKarat(value);
    const grad = (id: string, t: Exclude<typeof tone, 'two-tone'>) => {
      const [a, b, c] = metalStops(t);
      return (
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="55%" stopColor={b} />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
      );
    };
    return (
      <Svg className={className}>
        <defs>
          {tone === 'two-tone' ? (
            <>
              {grad(`${uid}-a`, 'white')}
              {grad(`${uid}-b`, 'yellow')}
            </>
          ) : (
            grad(`${uid}-a`, tone)
          )}
        </defs>
        <circle r="34" fill="none" stroke={`url(#${uid}-a)`} strokeWidth="13" />
        {tone === 'two-tone' && (
          <path d="M 0 -34 A 34 34 0 0 1 0 34" fill="none" stroke={`url(#${uid}-b)`} strokeWidth="13" />
        )}
        {/* bright inner and outer edges = light catching a polished band */}
        <circle r="40.5" fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle r="27.5" fill="none" stroke="black" strokeOpacity="0.12" strokeWidth="0.8" />
        {/* Karat engraved inside — showcase only; in the strip the label below already says it */}
        {karat && hero && (
          <text
            y={5}
            textAnchor="middle"
            fontSize={14}
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            fill="currentColor"
            fillOpacity="0.85"
          >
            {karat}
          </text>
        )}
      </Svg>
    );
  }

  /* Carat — the stone drawn to true relative size (diameter ∝ cube root of weight) */
  if (key === 'carat weight') {
    const ct = firstNumber(value);
    if (ct == null) return null;
    const s = Math.max(0.36, Math.cbrt(ct) / Math.cbrt(5));
    return (
      <Svg className={className}>
        {hero && <circle r={46 * Math.cbrt(1) / Math.cbrt(5)} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="1.5 2" strokeWidth="0.6" />}
        <g transform={`scale(${s})`}>
          <path d={ROUND} fill="currentColor" fillRule="evenodd" />
        </g>
      </Svg>
    );
  }

  /* Cut quality — the same stone, with sparkle that rises with the grade */
  if (key === 'cut quality') {
    const level = cutLevel(value);
    if (level == null) return null;
    const stars = [
      { x: 33, y: -33, s: 1.15 },
      { x: -36, y: -22, s: 0.85 },
      { x: 34, y: 30, s: 0.75 },
    ].slice(0, level);
    return (
      <Svg className={className}>
        <g transform="scale(0.74)">
          <path d={ROUND} fill="currentColor" fillRule="evenodd" fillOpacity={0.55 + level * 0.15} />
        </g>
        {stars.map((p, i) => (
          <path key={i} d={STAR} transform={`translate(${p.x} ${p.y}) scale(${p.s})`} fill="hsl(var(--secondary-rich))" />
        ))}
      </Svg>
    );
  }

  /* Colour — the stone in its colour, outlined so the palest grades still read */
  if (key === 'diamond color') {
    const c = stoneColour(value);
    if (!c) return null;
    return (
      <Svg className={className}>
        <path
          d={ROUND}
          fill={c}
          fillRule="evenodd"
          stroke="currentColor"
          strokeOpacity="0.42"
          strokeWidth="1"
          style={{ vectorEffect: 'non-scaling-stroke' }}
        />
      </Svg>
    );
  }

  /* Clarity — a clear stone, with the inclusions its grade allows */
  if (key === 'diamond clarity') {
    const count = inclusionCount(value);
    if (count == null) return null;
    return (
      <Svg className={className}>
        <path d={ROUND} fill="currentColor" fillOpacity="0.16" fillRule="evenodd" />
        <path d={ROUND} fill="none" fillRule="evenodd" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" style={{ vectorEffect: 'non-scaling-stroke' }} />
        {INCLUSIONS.slice(0, count).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="currentColor" />
        ))}
      </Svg>
    );
  }

  /* Setting — a length of band showing how the stones are held */
  if (key === 'setting style') {
    const v = norm(value);
    const band = <rect x="-46" y="-13" width="92" height="26" rx="13" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" style={{ vectorEffect: 'non-scaling-stroke' }} />;
    const stone = (x: number, r: number, key: string | number) => (
      <circle key={key} cx={x} r={r} fill="currentColor" />
    );
    let detail: React.ReactNode = null;
    if (v.includes('pav')) {
      detail = [-34, -22, -10, 2, 14, 26, 38].map((x, i) => (
        <g key={i}>
          {stone(x - 2, 4.4, `s${i}`)}
          <circle cx={x + 4} cy={-6.5} r="1" fill="currentColor" />
          <circle cx={x + 4} cy={6.5} r="1" fill="currentColor" />
        </g>
      ));
    } else if (v.includes('channel')) {
      detail = (
        <>
          <line x1="-40" y1="-7.5" x2="40" y2="-7.5" stroke="currentColor" strokeWidth="1.6" />
          <line x1="-40" y1="7.5" x2="40" y2="7.5" stroke="currentColor" strokeWidth="1.6" />
          {[-30, -15, 0, 15, 30].map((x) => (
            <rect key={x} x={x - 5.5} y="-5" width="11" height="10" rx="1" fill="currentColor" />
          ))}
        </>
      );
    } else if (v.includes('bezel')) {
      detail = [-26, 0, 26].map((x) => (
        <g key={x}>
          <circle cx={x} r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
          {stone(x, 5.6, x)}
        </g>
      ));
    } else if (v.includes('bar')) {
      detail = (
        <>
          {[-30, -10, 10, 30].map((x) => stone(x, 6.4, x))}
          {[-40, -20, 0, 20, 40].map((x) => (
            <rect key={`b${x}`} x={x - 1.4} y="-12" width="2.8" height="24" fill="currentColor" fillOpacity="0.8" />
          ))}
        </>
      );
    } else if (v.includes('flush')) {
      detail = [-26, 0, 26].map((x) => (
        <g key={x}>
          <circle cx={x} r="5.5" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" />
          {stone(x, 3.4, x)}
        </g>
      ));
    } else {
      return null;
    }
    return (
      <Svg className={className}>
        {/* Larger in the showcase — a band is wide and short, so it needs the extra scale to fill the disc */}
        <g transform={hero ? 'scale(1.18)' : undefined}>
          {band}
          {detail}
        </g>
      </Svg>
    );
  }

  /* Band width — the band's profile at true relative thickness */
  if (key === 'band width') {
    const mm = firstNumber(value);
    if (mm == null) return null;
    const h = Math.max(4, Math.min(30, mm * 5.4));
    return (
      <Svg className={className}>
        <rect x="-42" y={-h / 2} width="84" height={h} rx={h / 2} fill="currentColor" fillOpacity="0.85" />
        <rect x="-38" y={-h / 2 + 1.2} width="76" height={Math.max(1, h * 0.18)} rx={h * 0.09} fill="white" fillOpacity="0.35" />
      </Svg>
    );
  }

  /* Ring size — the number, set like an engraving */
  if (key === 'ring size') {
    const n = firstNumber(value);
    if (n == null) return null;
    return (
      <Svg className={className}>
        <text y={hero ? 10 : 11} textAnchor="middle" fontSize={hero ? 30 : 34} style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }} fill="currentColor">
          {n}
        </text>
      </Svg>
    );
  }

  return null;
}

/** Whether an option has a picture (otherwise the caller shows its name) */
export function hasVisual(facetKey: string, value: string): boolean {
  const key = norm(facetKey);
  const v = norm(value);
  switch (key) {
    case 'diamond shape':
      return toDiamondShape(value) != null;
    case 'metal type':
      return true;
    case 'carat weight':
    case 'band width':
    case 'ring size':
      return firstNumber(value) != null;
    case 'cut quality':
      return cutLevel(value) != null;
    case 'diamond color':
      return stoneColour(value) != null;
    case 'diamond clarity':
      return inclusionCount(value) != null;
    case 'setting style':
      return ['pav', 'channel', 'bezel', 'bar', 'flush'].some((k) => v.includes(k));
    default:
      return false;
  }
}

/** Inner diameter for a US ring size — shown under the size in the showcase */
export function ringSizeMm(value: string): string | null {
  const n = firstNumber(value);
  return n == null ? null : (11.63 + 0.8128 * n).toFixed(1);
}
