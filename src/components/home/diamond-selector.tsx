'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { resolveImageSrc } from '@/lib/cloudinary';
import { SectionHeading, Accent } from './section-heading';

/**
 * "Jewel dial" — six cuts orbit a porcelain centre like the bezel of a fine
 * watch. A gold hand springs to the chosen cut along the shortest arc.
 *
 * Thumbnail positions sit on a hexagonal circle at 46% orbit radius,
 * starting at 12 o'clock and stepping +60° clockwise:
 *
 *   i  angle   left     top
 *   0  -90°    50%      4%
 *   1  -30°    89.8%    27%
 *   2   30°    89.8%    73%
 *   3   90°    50%      96%
 *   4  150°    10.2%    73%
 *   5  210°    10.2%    27%
 *
 * translate(-50%, -50%) centres each button on its coordinate.
 */
const diamondTypes = [
  { id: 'round', name: 'Round', img: '/round.png', position: { top: '4%', left: '50%' } },
  { id: 'princess', name: 'Princess', img: '/princess.png', position: { top: '27%', left: '89.8%' } },
  { id: 'emerald', name: 'Emerald', img: '/emerald.png', position: { top: '73%', left: '89.8%' } },
  { id: 'oval', name: 'Oval', img: '/oval.png', position: { top: '96%', left: '50%' } },
  { id: 'cushion', name: 'Cushion', img: '/cushion.png', position: { top: '73%', left: '10.2%' } },
  { id: 'pear', name: 'Pear', img: '/pear.png', position: { top: '27%', left: '10.2%' } },
];

const diamondDescriptions: Record<string, { body: string; traits: string[] }> = {
  round: {
    body: 'The most popular diamond cut, known for its exceptional brilliance and fire. The round brilliant cut maximizes light return through its 58 facets.',
    traits: ['Maximum brilliance and sparkle', 'Timeless and classic appeal', 'Excellent for all ring styles'],
  },
  princess: {
    body: 'A modern square cut that combines the brilliance of a round with a contemporary geometric shape. Perfect for those who love clean lines.',
    traits: ['Modern and sophisticated', 'Brilliant sparkle', 'Great value proposition'],
  },
  emerald: {
    body: "A step-cut diamond featuring long, lean lines that create a hall-of-mirrors effect. Emphasizes clarity and showcases the diamond's natural beauty.",
    traits: ['Elegant hall-of-mirrors effect', 'Vintage-inspired glamour', 'Emphasizes diamond clarity'],
  },
  oval: {
    body: 'An elongated version of the round brilliant cut that offers similar sparkle while creating the illusion of greater size and elegant finger coverage.',
    traits: ['Elongated elegant appearance', 'Creates illusion of larger size', 'Flattering on all hand types'],
  },
  cushion: {
    body: 'A romantic cut with rounded corners and larger facets that create a soft, romantic glow. Perfect blend of old-world charm and modern brilliance.',
    traits: ['Romantic vintage appeal', 'Soft, pillow-like appearance', 'Excellent fire and brilliance'],
  },
  pear: {
    body: "A unique combination of round and marquise cuts, creating an elegant teardrop shape that's both classic and distinctive.",
    traits: ['Unique teardrop silhouette', 'Elongates the finger', 'Distinctive and eye-catching'],
  },
};

const getCollectionLink = (diamondId: string): string => {
  const collectionMap: Record<string, string> = {
    round: 'round-cut-diamond-rings',
    princess: 'princess-cut-diamond-rings',
    emerald: 'emerald-cut-diamond-rings',
    oval: 'oval-cut-diamond-rings',
    cushion: 'cushion-cut-diamond-rings',
    pear: 'pear-shaped-diamond-rings',
  };
  return `/collection/${collectionMap[diamondId] || 'round-cut-diamond-rings'}`;
};

const luxEase = [0.22, 1, 0.36, 1] as const;

// 72 bezel ticks (every 5°); every sixth one is a long gold "hour" mark
const bezelTicks = Array.from({ length: 72 }, (_, i) => i);

// Fixed sparkle points around the centre disc — deterministic for SSR
const glints = [
  { top: '20%', left: '24%', delay: '0s', size: 'w-2 h-2' },
  { top: '30%', left: '76%', delay: '1.2s', size: 'w-1.5 h-1.5' },
  { top: '74%', left: '70%', delay: '2.1s', size: 'w-2 h-2' },
  { top: '70%', left: '28%', delay: '0.6s', size: 'w-1.5 h-1.5' },
];

export function DiamondSelector() {
  const shouldReduce = useReducedMotion();
  const [selectedDiamond, setSelectedDiamond] = useState('round');
  const [hoveredDiamond, setHoveredDiamond] = useState<string | null>(null);
  const [rippling, setRippling] = useState<string | null>(null);
  // Cumulative hand angle so the hand always takes the short way round
  const [handAngle, setHandAngle] = useState(0);

  const activeDiamond = hoveredDiamond || selectedDiamond;
  const activeIndex = diamondTypes.findIndex((d) => d.id === activeDiamond);
  const activeData = diamondTypes[activeIndex];
  const activeDesc = diamondDescriptions[activeDiamond];

  const handleSelect = (id: string) => {
    if (id === selectedDiamond) return;
    const target = diamondTypes.findIndex((d) => d.id === id) * 60;
    setHandAngle((prev) => {
      const current = ((prev % 360) + 360) % 360;
      const delta = ((target - current + 540) % 360) - 180;
      return prev + delta;
    });
    setSelectedDiamond(id);
    setRippling(id);
    setTimeout(() => setRippling(null), 700);
  };

  return (
    <section className="py-20 sm:py-32 bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))] relative overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        <SectionHeading
          index="02"
          eyebrow="The Cuts"
          title={<>Select your <Accent>diamond</Accent> cut</>}
          description="Each cut bends light its own way. Tap a shape to meet its character."
        />

        {/* Main layout: dial + info */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 sm:gap-16 lg:gap-24">

          {/* ── Jewel dial ── (bottom margin leaves room for the 6 o'clock label) */}
          <div className="relative w-[min(19rem,82vw)] sm:w-[25rem] aspect-square shrink-0 mx-auto lg:mx-0 mt-4 mb-8">

            {/* Breathing halo */}
            <div
              className="pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(circle,hsl(var(--secondary)/0.35),transparent_70%)] blur-2xl animate-halo-pulse"
              style={{ ['--halo-duration' as string]: '6s' }}
            />

            {/* Bezel — ticks make its slow turn visible */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-bezel" aria-hidden>
              <circle cx="50" cy="50" r="49.2" fill="none" strokeWidth="0.25" style={{ stroke: 'hsl(var(--secondary) / 0.28)' }} />
              {bezelTicks.map((i) => {
                const major = i % 6 === 0;
                return (
                  <line
                    key={i}
                    x1="50"
                    y1={major ? 0.9 : 1.5}
                    x2="50"
                    y2={major ? 3.6 : 2.9}
                    style={{ stroke: major ? 'hsl(var(--secondary-rich))' : 'hsl(var(--secondary) / 0.45)' }}
                    strokeWidth={major ? 0.45 : 0.25}
                    transform={`rotate(${i * 5} 50 50)`}
                  />
                );
              })}
            </svg>

            {/* Orbit track + comet sweep through the stone centres */}
            <div className="absolute inset-[4%] rounded-full border border-[hsl(var(--secondary)/0.18)]" />
            <div className="absolute inset-[4%] rounded-full orbit-comet" aria-hidden />

            {/* Gold hand pointing at the selected cut */}
            <motion.div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              initial={false}
              animate={{ rotate: handAngle }}
              transition={shouldReduce ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 14, mass: 0.9 }}
            >
              <div className="absolute left-1/2 -translate-x-1/2 top-[13%] h-[37%] w-px bg-linear-to-t from-transparent via-[hsl(var(--secondary)/0.7)] to-[hsl(var(--secondary))]" />
              <div className="absolute left-1/2 top-[12.2%] w-2 h-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[hsl(var(--secondary))] shadow-[0_0_10px_hsl(var(--secondary)/0.8)]" />
            </motion.div>

            {/* Porcelain centre — always light so the black cut glyphs read */}
            <div className="absolute inset-[22%] rounded-full overflow-hidden flex items-center justify-center bg-[radial-gradient(circle_at_35%_28%,#ffffff_0%,#faf8f3_45%,#ebe5d8_100%)] shadow-[inset_0_-10px_24px_rgba(120,100,60,0.12),0_24px_50px_-18px_hsl(var(--primary)/0.45)] ring-1 ring-[hsl(var(--secondary)/0.35)]">
              <div className="absolute inset-[6%] rounded-full border border-[hsl(var(--secondary)/0.22)]" />
              <span className="pointer-events-none absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/80 to-transparent animate-glint" />

              {glints.map((g) => (
                <span
                  key={g.top + g.left}
                  className={`absolute ${g.size} rotate-45 bg-[hsl(var(--secondary))] animate-twinkle`}
                  style={{ top: g.top, left: g.left, animationDelay: g.delay }}
                />
              ))}

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDiamond}
                  initial={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -25, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                  exit={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 1.15, rotate: 20, filter: 'blur(6px)' }}
                  transition={{ duration: 0.45, ease: luxEase }}
                  className="relative z-10"
                >
                  {/* Float lives on its own layer so it never fights the entrance transform */}
                  <div className="animate-float-y">
                    <Image
                      src={resolveImageSrc(activeData.img) || activeData.img}
                      alt={`${activeData.name} cut diamond`}
                      width={160}
                      height={160}
                      className="w-20 h-20 sm:w-28 sm:h-28 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.18)]"
                      priority
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Orbital cut buttons — labels always visible (no hover on touch) */}
            <div aria-label="Diamond cut">
              {diamondTypes.map((diamond) => {
                const isSelected = selectedDiamond === diamond.id;
                const isHovered = hoveredDiamond === diamond.id;
                const isActive = isSelected || isHovered;
                const isRippling = rippling === diamond.id;

                return (
                  <button
                    key={diamond.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${diamond.name} cut`}
                    onClick={() => handleSelect(diamond.id)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setHoveredDiamond(diamond.id)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setHoveredDiamond(null)}
                    className={`group absolute w-14 h-14 sm:w-[4.5rem] sm:h-[4.5rem] rounded-full flex items-center justify-center cursor-pointer outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 ${isActive ? 'z-30' : 'z-20'}`}
                    style={{
                      top: diamond.position.top,
                      left: diamond.position.left,
                      transform: `translate(-50%, -50%) scale(${isSelected ? 1.12 : isHovered ? 1.06 : 1})`,
                      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {/* Ripple — expands outward on select */}
                    <AnimatePresence>
                      {isRippling && (
                        <motion.span
                          key="ripple"
                          className="absolute inset-0 rounded-full border-2 border-[hsl(var(--secondary))] pointer-events-none"
                          initial={{ scale: 1, opacity: 0.9 }}
                          animate={{ scale: 2.4, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.7, ease: 'easeOut' }}
                        />
                      )}
                    </AnimatePresence>

                    {/* Glow behind the selected stone */}
                    {isSelected && (
                      <motion.span
                        layoutId="dial-glow"
                        className="absolute -inset-1.5 rounded-full bg-[hsl(var(--secondary)/0.45)] blur-md"
                        transition={{ duration: 0.5, ease: luxEase }}
                      />
                    )}

                    {/* Face — porcelain at rest, gold when chosen */}
                    <span
                      className={`absolute inset-0 rounded-full transition-all duration-500 ${isSelected
                        ? 'bg-linear-to-br from-[hsl(var(--secondary))] via-[hsl(45_60%_80%)] to-[hsl(var(--secondary-rich))] shadow-[0_10px_24px_-8px_hsl(var(--secondary-rich)/0.8)]'
                        : 'bg-white shadow-[0_6px_16px_-6px_hsl(var(--primary)/0.35)] border border-[hsl(var(--secondary)/0.25)] group-hover:border-[hsl(var(--secondary)/0.7)]'
                        }`}
                    />
                    {isSelected && (
                      <span className="absolute -inset-[5px] rounded-full border border-[hsl(var(--secondary)/0.8)]" />
                    )}

                    <Image
                      src={resolveImageSrc(diamond.img) || diamond.img}
                      alt=""
                      width={48}
                      height={48}
                      className={`relative z-10 w-7 h-7 sm:w-10 sm:h-10 object-contain transition-transform duration-500 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                    />

                    {/* Name — sits just under each stone */}
                    <span
                      className={`absolute top-full mt-1.5 sm:mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-luxury-sans text-[9px] sm:text-[10px] tracking-[0.2em] uppercase transition-colors duration-300 ${isActive
                        ? 'text-[hsl(var(--gold-ink))] font-semibold'
                        : 'text-[hsl(var(--muted-foreground))]'
                        }`}
                    >
                      {diamond.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Info panel ── */}
          <div className="max-w-md w-full text-center lg:text-left px-1 sm:px-0" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDiamond}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: luxEase }}
                className="space-y-6 sm:space-y-7"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-center lg:justify-start gap-3 font-luxury-sans text-[10px] tracking-[0.3em] uppercase">
                    <span className="text-[hsl(var(--gold-ink))]">Featured Cut</span>
                    <span className="w-6 h-px bg-[hsl(var(--secondary)/0.6)]" />
                    <span className="text-[hsl(var(--muted-foreground))] tabular-nums">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(diamondTypes.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-luxury-serif text-[2.25rem] sm:text-5xl lg:text-[3.4rem] font-light text-[hsl(var(--foreground))] leading-none">
                    {activeData.name}
                    <span className="italic text-[hsl(var(--secondary-rich))]"> cut</span>
                  </h3>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: luxEase, delay: 0.1 }}
                    className="h-px w-20 bg-linear-to-r from-[hsl(var(--secondary))] to-transparent mx-auto lg:mx-0 origin-left"
                  />
                </div>

                <p className="text-[hsl(var(--muted-foreground))] font-luxury-sans text-[13px] sm:text-base leading-relaxed font-light">
                  {activeDesc.body}
                </p>

                {/* Traits — chips on mobile read faster than a bullet list */}
                <ul className="flex flex-wrap justify-center lg:justify-start gap-2">
                  {activeDesc.traits.map((trait, i) => (
                    <motion.li
                      key={trait}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: luxEase, delay: 0.12 + i * 0.07 }}
                      className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--secondary)/0.35)] bg-[hsl(var(--card)/0.7)] px-3.5 py-1.5 font-luxury-sans text-[11px] sm:text-xs text-[hsl(var(--foreground)/0.85)]"
                    >
                      <span className="w-1.5 h-1.5 rotate-45 bg-[hsl(var(--secondary))] shrink-0" />
                      {trait}
                    </motion.li>
                  ))}
                </ul>

                <Link
                  href={getCollectionLink(activeDiamond)}
                  className="group/btn relative overflow-hidden inline-flex items-center justify-center w-full sm:w-auto bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] px-8 py-4 sm:py-3.5 text-[11px] sm:text-xs tracking-[0.22em] uppercase font-light rounded-sm transition-all duration-500 hover:brightness-110 active:scale-[0.98]"
                >
                  <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-linear-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] transition-all duration-700 group-hover/btn:left-[120%]" />
                  View {activeData.name} Collection
                  <span className="ml-3 transition-transform duration-500 group-hover/btn:translate-x-1">→</span>
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
}
