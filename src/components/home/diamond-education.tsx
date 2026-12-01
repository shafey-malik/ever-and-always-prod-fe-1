'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionHeading, Accent } from './section-heading';

/**
 * "The Grading Room" — the 4Cs, felt.
 *
 * A face-up round brilliant (full facet layout: table, stars, kites, upper
 * girdles, pavilion arrows) rests on a jeweller's velvet tray. Every C changes
 * the stone the way it changes a real one:
 *   cut     → contrast, scintillation, fire; poor cuts go glassy with a dark window
 *   colour  → warmth tints the stone, from icy D to candlelit K
 *   clarity → a loupe magnifies the live stone so inclusions can be found
 *   carat   → true relative diameter, against a 1ct reference ring and a mm ruler
 * Pure SVG + CSS, no assets.
 */

const luxEase = [0.22, 1, 0.36, 1] as const;

type TabId = 'cut' | 'color' | 'clarity' | 'carat';

const CUT = ['Fair', 'Good', 'Very Good', 'Excellent'];
const COLOR = ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
const CLARITY = ['FL', 'IF', 'VVS', 'VS', 'SI', 'I1'];
const CARATS = [0.5, 0.75, 1, 1.5, 2, 3];

// Round-brilliant face-up diameter: ~6.5mm at 1ct, scaling with the cube root of weight
const mmFor = (ct: number) => 6.5 * Math.cbrt(ct);
// Largest stone (3ct) renders at radius 88 in the 200-unit stage
const radiusFor = (ct: number) => (88 * mmFor(ct)) / mmFor(3);
// Perceived warmth per grade — G/H stay near-invisible, as they are in life
const WARMTH = [0, 0.02, 0.04, 0.065, 0.09, 0.13, 0.18, 0.24];

/* ───────────── Brilliant geometry (viewBox centred on 0,0) ───────────── */

const R = 90; // girdle
const T = 50; // table
const S = 68; // star points

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)] as const;
};
const pts = (...p: (readonly [number, number])[]) =>
  p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
// Integer hash → [0,1): deterministic on server and client
const rnd = (i: number) => ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000;

interface Facet {
  points: string;
  light: number;
  cx: number;
  cy: number;
}

type P = readonly [number, number];
const facet = (light: number, ...p: P[]): Facet => ({
  points: pts(...p),
  light,
  cx: p.reduce((a, q) => a + q[0], 0) / p.length,
  cy: p.reduce((a, q) => a + q[1], 0) / p.length,
});

const FACETS: Facet[] = (() => {
  const f: Facet[] = [];
  const tv = (k: number) => polar(T, 22.5 + 45 * (((k % 8) + 8) % 8));
  const sp = (k: number) => polar(S, 45 * ((((k % 8) + 8) % 8) + 1));
  const gd = (deg: number) => polar(R, deg);
  for (let k = 0; k < 8; k++) {
    // Table, split into the pavilion mains seen through it
    f.push(facet(k % 2 ? 0.86 : 0.66, [0, 0], tv(k), tv(k + 1)));
  }
  for (let k = 0; k < 8; k++) {
    // Star facets
    f.push(facet(k % 2 ? 0.97 : 0.55, tv(k), tv(k + 1), sp(k)));
  }
  for (let k = 0; k < 8; k++) {
    // Bezel (kite) facets
    f.push(facet(k % 2 ? 0.22 : 0.78, tv(k), sp(k - 1), gd(22.5 + 45 * k), sp(k)));
  }
  for (let k = 0; k < 8; k++) {
    // Upper girdle facets, two per star point
    const b = 45 * (k + 1);
    f.push(facet(0.18 + rnd(k * 2) * 0.8, sp(k), gd(b), gd(b - 22.5)));
    f.push(facet(0.18 + rnd(k * 2 + 1) * 0.8, sp(k), gd(b), gd(b + 22.5)));
  }
  return f;
})();

// Hearts-&-arrows: dark pavilion reflections pointing at each table corner
const ARROWS = Array.from({ length: 8 }, (_, k) => {
  const a = 22.5 + 45 * k;
  return pts(polar(5, a - 40), polar(T * 0.9, a), polar(5, a + 40));
});

const FIRE = ['hsl(195 95% 72%)', 'hsl(320 90% 76%)', 'hsl(48 100% 70%)', 'hsl(150 80% 68%)', 'hsl(265 85% 78%)'];
const STAR = 'M0 -5 L0.9 -0.9 L5 0 L0.9 0.9 L0 5 L-0.9 0.9 L-5 0 L-0.9 -0.9 Z';

const INCLUSIONS = [
  { x: 22, y: 18, r: 1.6, kind: 'crystal' },
  { x: 29, y: 26, r: 1, kind: 'pin' },
  { x: 14, y: 27, r: 0.9, kind: 'pin' },
  { x: -34, y: -14, r: 1.4, kind: 'crystal' },
  { x: -10, y: 44, r: 0, kind: 'cloud' },
] as const;
const CLARITY_SET = [
  { show: [] as number[], feather: false, op: 0, size: 1 },
  { show: [], feather: false, op: 0, size: 1 },
  { show: [0], feather: false, op: 0.4, size: 0.6 },
  { show: [0, 1], feather: false, op: 0.62, size: 0.85 },
  { show: [0, 1, 2, 3], feather: true, op: 0.82, size: 1.05 },
  { show: [0, 1, 2, 3, 4], feather: true, op: 0.95, size: 1.5 },
];
const LOUPE_TARGET = { x: 22, y: 20 };

/* ───────────── Grading copy ───────────── */

const TABS: { id: TabId; label: string; essence: string }[] = [
  { id: 'cut', label: 'Cut', essence: 'the sparkle' },
  { id: 'color', label: 'Colour', essence: 'the warmth' },
  { id: 'clarity', label: 'Clarity', essence: 'the purity' },
  { id: 'carat', label: 'Carat', essence: 'the presence' },
];

const COPY: Record<TabId, { body: string; tip: string }> = {
  cut: {
    body: 'Cut is how expertly a diamond is faceted — and it matters most. A precise cut sends light back to your eye as fire and brilliance; a poor one lets it leak away, leaving the stone dull regardless of its other qualities.',
    tip: 'Never compromise here. Prioritise Excellent or Very Good cut above all else.',
  },
  color: {
    body: 'Colour grades how little of it a diamond has — from D (icy colourless) toward K (a faint warmth). The differences are subtle, and once set in a band, most are invisible to the naked eye.',
    tip: 'G–H reads as colourless against the skin for a fraction of a D–F price.',
  },
  clarity: {
    body: "Clarity measures the tiny birthmarks — inclusions — formed as the diamond grew. Most are microscopic. A stone is 'eye-clean' when none are visible without magnification.",
    tip: 'VS1–VS2 is eye-clean to virtually everyone, without paying for flawless.',
  },
  carat: {
    body: 'Carat is weight, not size alone — and price climbs steeply at the round numbers. A well-cut stone can also wear larger than its weight suggests.',
    tip: 'Choose just under a milestone (1.9ct, not 2.0) for a near-identical look and a real saving.',
  },
};

const CUT_VERDICT = [
  'Light escapes through the base — the stone looks glassy and dull.',
  'Respectable sparkle, but some light is lost.',
  'Bright and lively — near-ideal light return.',
  'Every facet working — maximum fire and brilliance.',
];
// Matches the grade families bracketed under the colour rail
const colorBand = (i: number) => (i <= 2 ? 'Colourless' : i <= 6 ? 'Near colourless' : 'Faint');
const colorVerdict = (i: number) =>
  i <= 2
    ? 'Icy colourless — the rarest whites.'
    : i <= 4
      ? 'Colourless to the eye once set — our sweet spot.'
      : i <= 6
        ? 'A whisper of warmth, lovely in yellow or rose gold.'
        : 'Noticeable warmth — a vintage, candlelit tone.';
const CLARITY_VERDICT = [
  'Flawless — nothing visible, even at 10×.',
  'No inclusions at 10×, only minute surface traces.',
  'Inclusions so small experts struggle to find them at 10×.',
  'Minor inclusions at 10× — invisible to the naked eye.',
  'Noticeable at 10×, sometimes visible to the eye.',
  'Inclusions visible to the naked eye.',
];
const LIGHT_RETURN = ['Weak', 'Moderate', 'Strong', 'Exceptional'];

/* ───────────── The stone ───────────── */

function GradingStone({
  cut,
  color,
  clarity,
  caratIdx,
  focus,
}: {
  cut: number;
  color: number;
  clarity: number;
  caratIdx: number;
  focus: TabId;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ct = CARATS[caratIdx];
  const rd = radiusFor(ct);
  const s = rd / R;

  const contrast = [0.4, 0.62, 0.85, 1][cut];
  const bright = [0.7, 0.82, 0.93, 1][cut];
  const flashDensity = [0.25, 0.45, 0.7, 1][cut];
  const flashPeak = [0.3, 0.45, 0.6, 0.75][cut];
  const fireRate = [0, 0.08, 0.3, 0.55][cut];
  const windowOp = [0.85, 0.45, 0.15, 0][cut];
  const haloOp = [0.08, 0.18, 0.3, 0.42][cut] * (focus === 'cut' ? 1.5 : 1);
  // Steel-blue darks, silver-white lights — never pure black, so facets read as glass
  const fill = (l: number) => {
    const c = Math.min(1, Math.max(0, 0.5 + (l - 0.5) * contrast));
    const v = 16 + c * bright * 82;
    return `hsl(218 ${(22 - c * 14).toFixed(1)}% ${v.toFixed(1)}%)`;
  };

  const inc = CLARITY_SET[clarity];
  const loupe = { x: LOUPE_TARGET.x * s, y: LOUPE_TARGET.y * s, r: 30, k: 3 };
  const ref1 = radiusFor(1);

  return (
    <svg viewBox="-100 -100 200 200" className="w-full h-full overflow-visible" role="img" aria-label={`Round brilliant diamond: ${CUT[cut]} cut, colour ${COLOR[color]}, clarity ${CLARITY[clarity]}, ${ct} carat`}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <circle r={R} />
        </clipPath>
        <clipPath id={`${uid}-loupe`}>
          <circle cx={loupe.x} cy={loupe.y} r={loupe.r} />
        </clipPath>
        <radialGradient id={`${uid}-window`}>
          <stop offset="0%" stopColor="#05070d" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#05070d" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#05070d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0%" stopColor="#fff6e0" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#f3d99a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f3d99a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-depth`} cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="88%" stopColor="#0a0e19" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0a0e19" stopOpacity="0.45" />
        </radialGradient>
      </defs>

      {/* Light the stone throws onto the tray */}
      <circle r={rd * 1.75} fill={`url(#${uid}-halo)`} style={{ opacity: haloOp, transition: 'opacity 0.6s ease' }} />

      {/* Cut: light beams — only a well-cut stone throws them */}
      <AnimatePresence>
        {focus === 'cut' && cut >= 1 && (
          <motion.g key="beams" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {Array.from({ length: 8 }, (_, k) => {
              const a = 45 * k + 22.5;
              const [x1, y1] = polar(rd * 1.08, a);
              const [x2, y2] = polar(rd * (1.18 + cut * 0.09), a);
              return (
                <line
                  key={k}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#f6e7c1"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  className="animate-breathe"
                  style={{ ['--breathe-duration' as string]: `${2.4 + (k % 3) * 0.6}s`, animationDelay: `${k * 0.25}s` }}
                />
              );
            })}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Carat: 1ct reference ring */}
      <AnimatePresence>
        {focus === 'carat' && ct !== 1 && (
          <motion.g key="ref" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <circle r={ref1} fill="none" stroke="hsl(43 62% 68%)" strokeWidth="0.6" strokeDasharray="2 2.5" />
            <text y={-ref1 - 4} textAnchor="middle" fontSize="6" letterSpacing="0.8" fill="hsl(43 62% 68%)" style={{ fontFamily: 'var(--font-inter), sans-serif' }}>1 CT</text>
          </motion.g>
        )}
      </AnimatePresence>

      {/* ── The stone ── */}
      <g id={`${uid}-stone`} style={{ transform: `scale(${s})`, transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 0.8s cubic-bezier(0.22,1,0.36,1)' }}>
        <g>
          <circle r={R} fill={fill(0.45)} />

          <g strokeWidth="0.35" strokeLinejoin="round" style={{ stroke: 'hsl(220 25% 94% / 0.35)' }}>
            {FACETS.map((f, i) => (
              <polygon key={i} points={f.points} fill={fill(f.light)} style={{ transition: 'fill 0.6s ease' }} />
            ))}
          </g>
          {ARROWS.map((p, i) => (
            <polygon key={`a${i}`} points={p} fill="#0b0f1a" style={{ opacity: 0.35 + contrast * 0.3 }} />
          ))}

          {/* Poor cut: light leaks out of the base, leaving a dark "window" */}
          <circle r={T * 1.15} fill={`url(#${uid}-window)`} style={{ opacity: windowOp, transition: 'opacity 0.6s ease' }} />

          {/* Colour: warmth, multiplied into every facet */}
          <circle r={R} fill="hsl(42 95% 55%)" style={{ mixBlendMode: 'color', opacity: WARMTH[color], transition: 'opacity 0.6s ease' }} />
          <circle r={R} fill="hsl(44 100% 70%)" style={{ mixBlendMode: 'soft-light', opacity: WARMTH[color] * 0.5, transition: 'opacity 0.6s ease' }} />

          {/* Crystal depth — a soft highlight and a rounded edge falloff */}
          <circle r={R} fill={`url(#${uid}-depth)`} />

          {/* Scintillation + fire */}
          <g clipPath={`url(#${uid}-clip)`}>
            {FACETS.map((f, i) =>
              rnd(i * 3 + 101) < flashDensity ? (
                <polygon
                  key={`f${i}`}
                  points={f.points}
                  fill="#ffffff"
                  className="animate-scintillate"
                  style={{
                    ['--dur' as string]: `${(2.2 + rnd(i + 3) * 3.4).toFixed(2)}s`,
                    ['--flash' as string]: flashPeak,
                    animationDelay: `${(rnd(i + 11) * 4).toFixed(2)}s`,
                  }}
                />
              ) : null,
            )}
            {/* Fire — small spectral pin-flashes, as dispersion really looks */}
            {FACETS.map((f, i) =>
              rnd(i * 5 + 17) < fireRate ? (
                <g key={`fire${i}`} transform={`translate(${f.cx.toFixed(2)} ${f.cy.toFixed(2)}) scale(${(0.7 + rnd(i + 29) * 0.6).toFixed(2)})`}>
                  <path
                    d={STAR}
                    fill={FIRE[i % FIRE.length]}
                    className="animate-scintillate"
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      ['--dur' as string]: `${(2.8 + rnd(i + 41) * 3).toFixed(2)}s`,
                      ['--flash' as string]: 1,
                      animationDelay: `${(rnd(i + 53) * 4).toFixed(2)}s`,
                    }}
                  />
                </g>
              ) : null,
            )}
          </g>

          {/* Clarity: inclusions */}
          <g style={{ opacity: inc.op, transition: 'opacity 0.5s ease' }}>
            {INCLUSIONS.map((p, i) => {
              if (!inc.show.includes(i)) return null;
              if (p.kind === 'cloud') {
                return (
                  <g key={i} fill="rgba(255,255,255,0.7)">
                    {[[0, 0], [2.4, 1], [1.2, 2.6], [-1.8, 1.8], [3.6, 3]].map(([dx, dy], j) => (
                      <circle key={j} cx={p.x + dx} cy={p.y + dy} r={0.55 * inc.size} />
                    ))}
                  </g>
                );
              }
              return <circle key={i} cx={p.x} cy={p.y} r={p.r * inc.size} fill="#0b0f1a" stroke="rgba(255,255,255,0.45)" strokeWidth="0.3" />;
            })}
            {inc.feather && (
              <g fill="none" strokeLinecap="round">
                <path d="M31 4 C 36 9, 38 14, 45 20" stroke="rgba(255,255,255,0.8)" strokeWidth={0.8 * inc.size} />
                <path d="M32 5.5 C 36.5 10, 38.5 14.5, 44 19.6" stroke="rgba(10,14,24,0.6)" strokeWidth="0.4" />
              </g>
            )}
          </g>

          {/* Girdle */}
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
          <circle r={R + 0.9} fill="none" stroke="rgba(8,10,18,0.35)" strokeWidth="0.6" />
        </g>
      </g>

      {/* Carat: the diameter, measured straight across the stone */}
      <AnimatePresence>
        {focus === 'carat' && (
          <motion.g key="ruler" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <g stroke="#f1dca6" strokeWidth="0.7" strokeLinecap="round">
              <motion.line initial={false} animate={{ x1: -rd, x2: rd }} y1={0} y2={0} transition={{ duration: 0.8, ease: luxEase }} />
              <motion.line initial={false} animate={{ x1: -rd, x2: -rd }} y1={-4} y2={4} transition={{ duration: 0.8, ease: luxEase }} />
              <motion.line initial={false} animate={{ x1: rd, x2: rd }} y1={-4} y2={4} transition={{ duration: 0.8, ease: luxEase }} />
            </g>
            <rect x="-19" y="-15" width="38" height="11" rx="5.5" fill="rgba(8,11,20,0.82)" stroke="#f1dca6" strokeOpacity="0.5" strokeWidth="0.4" />
            <text y="-7.4" textAnchor="middle" fontSize="6" letterSpacing="0.5" fill="#f1dca6" style={{ fontFamily: 'var(--font-inter), sans-serif' }}>
              {`${mmFor(ct).toFixed(1)} MM`}
            </text>
          </motion.g>
        )}
      </AnimatePresence>

      {/* Clarity: a loupe over the live stone */}
      <AnimatePresence>
        {focus === 'clarity' && (
          <motion.g
            key="loupe"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.55, ease: luxEase }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <line
              x1={loupe.x + loupe.r * 0.72} y1={loupe.y + loupe.r * 0.72}
              x2={loupe.x + loupe.r * 1.35} y2={loupe.y + loupe.r * 1.35}
              stroke="#c9a85c" strokeWidth="7" strokeLinecap="round"
            />
            <line
              x1={loupe.x + loupe.r * 0.72} y1={loupe.y + loupe.r * 0.72}
              x2={loupe.x + loupe.r * 1.35} y2={loupe.y + loupe.r * 1.35}
              stroke="#1a2033" strokeWidth="5" strokeLinecap="round"
            />
            <g clipPath={`url(#${uid}-loupe)`}>
              <circle cx={loupe.x} cy={loupe.y} r={loupe.r} fill="#0d1220" />
              <use
                href={`#${uid}-stone`}
                transform={`translate(${loupe.x} ${loupe.y}) scale(${loupe.k}) translate(${-loupe.x} ${-loupe.y})`}
              />
              {/* Lens sheen */}
              <ellipse cx={loupe.x - 10} cy={loupe.y - 14} rx="16" ry="7" fill="rgba(255,255,255,0.12)" transform={`rotate(-30 ${loupe.x - 10} ${loupe.y - 14})`} />
            </g>
            <circle cx={loupe.x} cy={loupe.y} r={loupe.r} fill="none" stroke="#c9a85c" strokeWidth="2.6" />
            <circle cx={loupe.x} cy={loupe.y} r={loupe.r - 2} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" />
            <text x={loupe.x - loupe.r * 0.78} y={loupe.y - loupe.r * 0.82} fontSize="6" fill="#e9d29a" style={{ fontFamily: 'var(--font-inter), sans-serif' }} letterSpacing="0.5">10×</text>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

/* ───────────── Grade rail — one control for all four Cs ───────────── */

type RailProps = {
  label: string;
  stops: string[];
  sub?: string[];
  value: number;
  onChange: (i: number) => void;
  sweet?: [number, number];
  bands?: { from: number; to: number; label: string }[];
  track?: string;
};

/**
 * Grade scales are stored best-first where the trade lists them that way (colour D→Z,
 * clarity FL→I1). On screen every rail reads the same way — moving right is always a
 * better diamond — so those two are shown mirrored. Indices in/out stay in grading order.
 */
function GradeRail({ reversed = false, ...p }: RailProps & { reversed?: boolean }) {
  if (!reversed) return <Rail {...p} />;
  const n = p.stops.length;
  const flip = (i: number) => n - 1 - i;
  return (
    <Rail
      {...p}
      stops={[...p.stops].reverse()}
      sub={p.sub && [...p.sub].reverse()}
      value={flip(p.value)}
      onChange={(i) => p.onChange(flip(i))}
      sweet={p.sweet && [flip(p.sweet[1]), flip(p.sweet[0])]}
      bands={p.bands && [...p.bands].reverse().map((b) => ({ ...b, from: flip(b.to), to: flip(b.from) }))}
    />
  );
}

function Rail({ label, stops, sub, value, onChange, sweet, bands, track }: RailProps) {
  const n = stops.length;
  const center = (i: number) => `${((i + 0.5) / n) * 100}%`;
  const cols = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const railRef = useRef<HTMLDivElement>(null);
  const [scrubbing, setScrubbing] = useState(false);

  // Direct manipulation: press anywhere on the rail and drag — the grade follows the finger
  const indexAt = (clientX: number) => {
    const r = railRef.current?.getBoundingClientRect();
    if (!r) return value;
    return Math.min(n - 1, Math.max(0, Math.floor(((clientX - r.left) / r.width) * n)));
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setScrubbing(true);
    const i = indexAt(e.clientX);
    if (i !== value) onChange(i);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return;
    const i = indexAt(e.clientX);
    if (i !== value) onChange(i);
  };
  const endScrub = () => setScrubbing(false);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(n - 1, value + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0, value - 1));
    }
  };

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKey}>
      {/* Sweet-spot caption */}
      <div className="relative h-4">
        {sweet && (
          <span
            className="absolute -translate-x-1/2 whitespace-nowrap font-luxury-sans text-[8.5px] tracking-[0.22em] uppercase text-[hsl(var(--gold-ink))]"
            style={{ left: `${(((sweet[0] + sweet[1]) / 2 + 0.5) / n) * 100}%` }}
          >
            ◆ Best value
          </span>
        )}
      </div>

      <div
        ref={railRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endScrub}
        onPointerCancel={endScrub}
        className="relative h-12 cursor-pointer select-none"
        style={{ touchAction: 'pan-y' }}
      >
        {/* Track */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 rounded-full ${track ? 'h-[7px] border border-[hsl(var(--border))]' : 'h-[3px]'}`}
          style={{ left: center(0), right: `${(0.5 / n) * 100}%`, background: track ?? 'hsl(var(--foreground) / 0.12)' }}
        />
        {/* Sweet-spot band */}
        {sweet && (
          <div
            className="absolute top-1/2 -translate-y-1/2 h-4 rounded-full border border-[hsl(var(--secondary)/0.7)] bg-[hsl(var(--secondary)/0.18)]"
            style={{ left: `calc(${center(sweet[0])} - 12px)`, width: `calc(${((sweet[1] - sweet[0]) / n) * 100}% + 24px)` }}
          />
        )}
        <div className="absolute inset-0 grid" style={cols}>
          {stops.map((stop, i) => {
            const on = i === value;
            return (
              <button
                key={stop}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={stop}
                tabIndex={on ? 0 : -1}
                onClick={() => onChange(i)}
                className="group relative flex items-center justify-center cursor-pointer outline-none rounded-md focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
              >
                <span className="w-2 h-2 rounded-full bg-[hsl(var(--foreground)/0.3)] transition-transform duration-200 ease-out group-hover:scale-150" />
              </button>
            );
          })}
        </div>

        {/* Thumb — a single element that glides between stops on a transform. It never
            remounts, so it can't fly in from elsewhere, and it retargets mid-glide. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ width: `${100 / n}%`, transform: `translateX(${value * 100}%)` }}
        >
          <span
            className={`w-[18px] h-[18px] rotate-45 rounded-[3px] bg-linear-to-br from-[hsl(var(--secondary))] via-[hsl(45_70%_82%)] to-[hsl(var(--secondary-rich))] shadow-[0_4px_14px_-2px_hsl(var(--secondary-rich)/0.7)] ring-4 ring-[hsl(var(--secondary)/0.22)] transition-transform duration-150 ease-out ${scrubbing ? 'scale-[1.18]' : ''}`}
          />
        </div>
      </div>

      {/* Stop labels */}
      <div className="grid mt-1" style={cols}>
        {stops.map((stop, i) => (
          <button
            key={stop}
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => onChange(i)}
            className={`text-center leading-tight cursor-pointer transition-colors duration-200 font-luxury-serif text-[14px] ${i === value ? 'text-[hsl(var(--foreground))]' : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}
          >
            {stop}
            {sub && (
              <span className={`block mt-0.5 font-luxury-sans text-[9px] tracking-[0.05em] tabular-nums transition-colors duration-200 ${i === value ? 'text-[hsl(var(--gold-ink))]' : 'text-[hsl(var(--muted-foreground)/0.8)]'}`}>
                {sub[i]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Grade families, bracketed */}
      {bands && (
        <div className="grid mt-3 gap-x-1.5" style={cols}>
          {bands.map((b) => (
            <div key={b.label} className="relative pt-2 text-center" style={{ gridColumn: `${b.from + 1} / ${b.to + 2}` }}>
              <span className="absolute top-0 inset-x-1 h-1.5 border-t border-x border-[hsl(var(--secondary)/0.55)] rounded-t-[2px]" />
              <span className="font-luxury-sans text-[8.5px] sm:text-[9px] tracking-[0.18em] uppercase text-[hsl(var(--muted-foreground))]">
                {b.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────── Section ───────────── */

export function DiamondEducation() {
  const [active, setActive] = useState<TabId>('cut');
  const [cut, setCut] = useState(3);
  const [color, setColor] = useState(3);
  const [clarity, setClarity] = useState(3);
  const [caratIdx, setCaratIdx] = useState(2);

  const idx = TABS.findIndex((t) => t.id === active);
  const tab = TABS[idx];
  const ct = CARATS[caratIdx];

  const grades: Record<TabId, string> = {
    cut: CUT[cut],
    color: COLOR[color],
    clarity: CLARITY[clarity],
    carat: `${ct.toFixed(2)} ct`,
  };

  const verdict: Record<TabId, string> = {
    cut: CUT_VERDICT[cut],
    color: colorVerdict(color),
    clarity: CLARITY_VERDICT[clarity],
    carat: `About ${mmFor(ct).toFixed(1)} mm across face-up${[1, 2, 3].includes(ct) ? ' — a milestone weight, priced at a premium.' : '.'}`,
  };

  const stageCaption: Record<TabId, string> = {
    cut: `Light return · ${LIGHT_RETURN[cut]}`,
    color: `Colour · ${colorBand(color)}`,
    clarity: 'Under the 10× loupe',
    carat: `True to scale · ${mmFor(ct).toFixed(1)} mm`,
  };

  const go = (d: number) => setActive(TABS[(idx + d + TABS.length) % TABS.length].id);

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16 relative">
        <SectionHeading
          index="02"
          eyebrow="The Grading Room"
          title={<>Understand the <Accent>Four Cs</Accent></>}
          description="Every diamond is graded on four qualities. Change each one and watch this stone respond — face up, exactly as you'd see it on the hand."
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-20 items-center">
          {/* ── The tray ── */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, ease: luxEase }}
            className="relative w-full max-w-[34rem] mx-auto lg:mx-0 rounded-[4px] overflow-hidden shadow-(--shadow-premium) ring-1 ring-[hsl(var(--secondary)/0.35)]"
          >
            {/* Velvet */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_28%,#252e4a_0%,#111729_48%,#070a13_100%)]" />
            {/* Spotlight cone */}
            <div className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -top-10 w-[70%] h-[70%] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,244,220,0.18),transparent_70%)] `} />
            {/* Hairline frame */}
            <div className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-[2px] border border-[hsl(43_62%_68%/0.22)]" />

            {/* Stage labels */}
            <div className="relative z-10 flex items-start justify-between gap-3 px-5 sm:px-7 pt-5 sm:pt-6 font-luxury-sans text-[9px] sm:text-[10px] tracking-[0.25em] uppercase text-white/45">
              <span>Round brilliant<span className="hidden sm:inline"> · face up</span></span>
              {/* Re-keyed fade in place — no travel */}
              <motion.span
                key={stageCaption[active]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="text-right text-[hsl(43_62%_72%)]"
              >
                {stageCaption[active]}
              </motion.span>
            </div>

            {/* Stone */}
            <div className="relative z-10 aspect-[1/0.88] sm:aspect-[1/0.82] px-[9%] py-[4%]">
              <GradingStone cut={cut} color={color} clarity={clarity} caratIdx={caratIdx} focus={active} />
            </div>

            {/* Grading report — also the tab bar */}
            <div
              role="tablist"
              aria-label="The Four Cs"
              className="relative z-10 grid grid-cols-4 border-t border-white/10 bg-black/25"
            >
              {/* Active mark — one element, slides along its own track */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 h-[2px] w-1/4 transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ transform: `translateX(${idx * 100}%)` }}
              >
                <span className="absolute inset-x-3 sm:inset-x-5 inset-y-0 rounded-full bg-[hsl(43_62%_64%)] shadow-[0_0_10px_hsl(43_62%_64%/0.8)]" />
              </span>
              {TABS.map((t) => {
                const on = t.id === active;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(t.id)}
                    className="relative py-3.5 sm:py-4 px-1 text-center cursor-pointer outline-none focus-visible:bg-white/10 active:bg-white/5 transition-colors duration-150"
                  >
                    <span className={`block font-luxury-sans text-[8.5px] sm:text-[9px] tracking-[0.25em] uppercase transition-colors duration-200 ${on ? 'text-[hsl(43_62%_72%)]' : 'text-white/40'}`}>
                      {t.label}
                    </span>
                    <span className={`block mt-1 font-luxury-serif text-[13px] sm:text-base leading-none whitespace-nowrap tabular-nums transition-colors duration-200 ${on ? 'text-white' : 'text-white/70'}`}>
                      {grades[t.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* ── Grading notes ── */}
          <div className="w-full max-w-[34rem] mx-auto lg:mx-0">
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <div className="flex items-baseline gap-2.5 font-luxury-sans tabular-nums">
                <span className="font-luxury-serif text-3xl font-light text-[hsl(var(--secondary-rich))]">0{idx + 1}</span>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[hsl(var(--muted-foreground))]">of 04</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous C"
                  className="w-11 h-11 rounded-full border border-[hsl(var(--border))] text-[hsl(var(--foreground)/0.7)] hover:border-[hsl(var(--secondary))] hover:text-[hsl(var(--gold-ink))] flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next C"
                  className="w-11 h-11 rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] hover:brightness-110 flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Re-keyed entrance only — an exit-wait here can stall behind the nested verdict animation */}
            <motion.div
                key={active}
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                <h3 className="font-luxury-serif text-[2.1rem] sm:text-5xl font-light text-[hsl(var(--foreground))] leading-none">
                  {tab.label}
                  <span className="italic text-[hsl(var(--secondary-rich))] text-[1.35rem] sm:text-3xl"> — {tab.essence}</span>
                </h3>

                <div className="mt-6 sm:mt-7">
                  {active === 'cut' && (
                    <GradeRail label="Cut grade" stops={CUT} value={cut} onChange={setCut} sweet={[2, 3]} />
                  )}
                  {active === 'color' && (
                    <GradeRail reversed label="Colour grade"
                      stops={COLOR}
                      value={color}
                      onChange={setColor}
                      sweet={[3, 4]}
                      track="linear-gradient(90deg, hsl(46 92% 66%) 0%, #f7f1dc 55%, #fbfcfe 100%)"
                      bands={[
                        { from: 0, to: 2, label: 'Colourless' },
                        { from: 3, to: 6, label: 'Near colourless' },
                        { from: 7, to: 7, label: 'Faint' },
                      ]}
                    />
                  )}
                  {active === 'clarity' && (
                    <GradeRail reversed label="Clarity grade"
                      stops={CLARITY}
                      value={clarity}
                      onChange={setClarity}
                      sweet={[3, 3]}
                      bands={[
                        { from: 0, to: 1, label: 'Flawless' },
                        { from: 2, to: 3, label: 'Eye-clean' },
                        { from: 4, to: 5, label: 'Included' },
                      ]}
                    />
                  )}
                  {active === 'carat' && (
                    <GradeRail label="Carat weight"
                      stops={CARATS.map((c) => (c < 1 ? String(c).replace(/^0/, '') : String(c)))}
                      sub={CARATS.map((c) => `${mmFor(c).toFixed(1)}mm`)}
                      value={caratIdx}
                      onChange={setCaratIdx}
                    />
                  )}
                </div>

                {/* Live verdict */}
                <div className="mt-5 min-h-[2.75rem] flex items-start gap-3">
                  <span className="mt-[7px] w-1.5 h-1.5 rotate-45 bg-[hsl(var(--secondary))] shrink-0" />
                    <motion.p
                      key={verdict[active]}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="font-luxury-serif italic text-[15px] sm:text-[17px] leading-snug text-[hsl(var(--foreground))]"
                    >
                      {verdict[active]}
                    </motion.p>
                </div>

                <p className="mt-4 text-[hsl(var(--muted-foreground))] font-luxury-sans text-[13px] sm:text-[15px] leading-relaxed font-light">
                  {COPY[active].body}
                </p>

                <div className="relative mt-5 overflow-hidden rounded-[3px] border border-[hsl(var(--secondary)/0.35)] bg-[hsl(var(--card)/0.7)] px-4 py-3.5 pl-5">
                  <span className="absolute inset-y-0 left-0 w-[3px] bg-linear-to-b from-[hsl(var(--secondary))] to-[hsl(var(--secondary-rich))]" />
                  <p className="font-luxury-sans text-[9px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))] mb-1.5">
                    Atelier advice
                  </p>
                  <p className="font-luxury-sans text-[12px] sm:text-[13px] leading-relaxed text-[hsl(var(--foreground)/0.85)]">
                    {COPY[active].tip}
                  </p>
                </div>
            </motion.div>

            <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-4">
              <Link
                href="/blog/diamond-cut-color-clarity-guide"
                className="group inline-flex items-center justify-center gap-2 font-luxury-sans text-[11px] tracking-[0.18em] uppercase text-[hsl(var(--foreground)/0.85)] border border-[hsl(var(--foreground)/0.2)] hover:border-[hsl(var(--secondary))] hover:text-[hsl(var(--gold-ink))] px-6 py-3.5 rounded-sm transition-all duration-400"
              >
                Read the Full Guide
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center justify-center gap-2 font-luxury-sans text-[11px] tracking-[0.18em] uppercase text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--gold-ink))] transition-colors duration-300 py-2"
              >
                Shop Certified Diamonds
                <span className="text-[hsl(var(--secondary-rich))]">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
