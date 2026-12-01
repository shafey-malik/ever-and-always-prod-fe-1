'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { resolveImageSrc } from '@/lib/cloudinary';

const slides = [
  {
    id: 1,
    image: '/hero-diamond-1.jpg',
    chapter: 'Solitaire',
    title: ['Timeless', 'Elegance'],
    subtitle: 'Classic Solitaire Collection',
    description:
      'Discover the perfect symbol of eternal love with our exquisite collection of diamond solitaires.',
    collectionLink: '/collection/engagement-solitaire',
  },
  {
    id: 2,
    image: '/hero-diamond-2.jpg',
    chapter: 'Emerald',
    title: ['Rose Gold', 'Romance'],
    subtitle: 'Emerald Cut · Rose Gold',
    description:
      'Embrace modern luxury with our stunning emerald cut diamonds in romantic rose gold settings.',
    collectionLink: '/collection/engagement-emerald',
  },
  {
    id: 3,
    image: '/hero-diamond-3.jpg',
    chapter: 'Oval',
    title: ['Oval Cut', 'Perfection'],
    subtitle: 'Oval Diamonds · Pavé Detail',
    description:
      'Experience the brilliance of oval diamonds complemented by delicate pavé craftsmanship.',
    collectionLink: '/collection/engagement-oval',
  },
  {
    id: 4,
    image: '/hero-diamond-4.jpg',
    chapter: 'Platinum',
    title: ['Platinum', 'Prestige'],
    subtitle: 'Round Brilliant · Platinum',
    description:
      'Indulge in the finest platinum settings featuring our most brilliant round diamonds.',
    collectionLink: '/collection/engagement-round',
  },
];

const resolvedSlides = slides.map((slide) => ({
  ...slide,
  resolvedImage: resolveImageSrc(slide.image) || slide.image,
}));

const SLIDE_MS = 8000;
const luxEase = [0.22, 1, 0.36, 1] as const;

export function HeroCarousel() {
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  // Bumped on every change so the active timer restarts from zero
  const [cycle, setCycle] = useState(0);

  const goTo = useCallback((index: number) => {
    setCurrent((index + slides.length) % slides.length);
    setCycle((c) => c + 1);
  }, []);
  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  // Normally the active progress bar's CSS animation drives the advance (see
  // onAnimationEnd). Reduced motion collapses CSS animations, so fall back to a timer.
  useEffect(() => {
    if (!reduce || paused) return;
    const t = setTimeout(() => goTo(current + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [reduce, paused, current, goTo]);

  // Warm the cache so crossfades never flash
  useEffect(() => {
    resolvedSlides.forEach((s) => {
      const img = new window.Image();
      img.src = s.resolvedImage;
    });
  }, []);

  const onPanEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 50 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    if (info.offset.x < 0) next();
    else prev();
  };

  const slide = slides[current];

  return (
    <motion.section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onPanEnd={onPanEnd}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative h-[calc(100svh-4.25rem)] md:h-[calc(100vh-7rem)] min-h-[600px] overflow-hidden bg-[hsl(240_25%_8%)] touch-pan-y"
    >
      {/* ── Imagery ── */}
      {resolvedSlides.map((s, index) => {
        const active = index === current;
        return (
          <motion.div
            key={s.id}
            initial={false}
            animate={{ opacity: active ? 1 : 0 }}
            transition={{ duration: 1.2, ease: luxEase }}
            className="absolute inset-0"
            aria-hidden={!active}
          >
            {/* Slow Ken Burns settle while the slide is on screen */}
            <div
              key={active ? `on-${cycle}` : 'off'}
              className={active && !reduce ? 'absolute inset-0 animate-hero-settle' : 'absolute inset-0'}
            >
              <Image
                src={s.resolvedImage}
                alt={`${s.title.join(' ')} — ${s.subtitle}`}
                fill
                sizes="100vw"
                draggable={false}
                className="object-cover object-[62%_center] md:object-center"
                priority={index === 0}
              />
            </div>
          </motion.div>
        );
      })}

      {/* Light-touch scrims: legibility at the base and left edge only */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-black/5" />
      <div className="pointer-events-none absolute inset-0 hidden md:block bg-linear-to-r from-black/45 via-transparent to-transparent" />
      {/* Phones: the copy sits over the stone, so give it a deeper navy floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] md:hidden bg-linear-to-t from-[hsl(240_28%_6%/0.94)] via-[hsl(240_28%_6%/0.6)] to-transparent" />

      {/* ── Copy ── */}
      <div className="relative z-10 h-full container mx-auto px-6 sm:px-10 lg:px-16 flex flex-col justify-end pb-28 sm:pb-36 lg:pb-40">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            className="max-w-2xl"
            exit={{ opacity: 0, y: -12, transition: { duration: 0.35, ease: luxEase } }}
          >
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.7, ease: luxEase }}
              className="flex items-center gap-3 font-luxury-sans text-[10px] sm:text-[11px] tracking-[0.32em] uppercase text-white/75 mb-5 sm:mb-7"
            >
              <span className="text-[hsl(43_62%_72%)] tabular-nums">{String(current + 1).padStart(2, '0')}</span>
              <span className="h-px w-8 bg-white/40" />
              {slide.subtitle}
            </motion.p>

            <h1 className="font-luxury-serif font-light text-white text-[3.1rem] sm:text-7xl lg:text-8xl xl:text-[7.25rem] leading-[0.95] tracking-[-0.025em]">
              {slide.title.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    className={`block ${i === 1 ? 'italic text-[hsl(43_55%_82%)]' : ''}`}
                    initial={reduce ? { opacity: 0 } : { y: '110%' }}
                    animate={reduce ? { opacity: 1 } : { y: 0 }}
                    transition={{ delay: 0.25 + i * 0.12, duration: 1.1, ease: luxEase }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.8, ease: luxEase }}
              className="mt-6 sm:mt-8 max-w-[22rem] sm:max-w-md font-luxury-sans text-[14px] sm:text-base leading-relaxed font-light text-white/75"
            >
              {slide.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.68, duration: 0.8, ease: luxEase }}
              className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8"
            >
              <Link
                href={slide.collectionLink}
                draggable={false}
                className="group inline-flex items-center justify-center gap-3 bg-white text-[hsl(240_25%_12%)] px-8 h-13 sm:h-12 font-luxury-sans text-[11px] tracking-[0.24em] uppercase transition-colors duration-500 hover:bg-[hsl(43_55%_86%)] active:scale-[0.98]"
              >
                View Collection
                <ArrowRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/consultation"
                draggable={false}
                className="group inline-flex items-center justify-center sm:justify-start gap-3 h-12 font-luxury-sans text-[11px] tracking-[0.24em] uppercase text-white/85 hover:text-white transition-colors"
              >
                Book a Consultation
                <span className="h-px w-8 bg-[hsl(43_62%_72%)] transition-all duration-500 group-hover:w-14" />
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Chapter timers — progress and navigation in one ── */}
      <div className="absolute z-20 inset-x-0 bottom-0">
        <div className="container mx-auto px-6 sm:px-10 lg:px-16 pb-6 sm:pb-9 flex items-end gap-6">
          <div className="flex-1 grid grid-cols-4 gap-2.5 sm:gap-6" role="tablist" aria-label="Choose a slide">
            {slides.map((s, i) => {
              const active = i === current;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${i + 1}: ${s.chapter}`}
                  onClick={() => goTo(i)}
                  className="group text-left py-3 cursor-pointer"
                >
                  <span className="relative block h-[2px] bg-white/25 overflow-hidden rounded-full">
                    {active && (
                      <span
                        key={`${current}-${cycle}`}
                        className={`absolute inset-0 origin-left bg-white ${reduce ? '' : 'animate-hero-progress'}`}
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationPlayState: paused ? 'paused' : 'running',
                        }}
                        onAnimationEnd={() => {
                          if (!reduce) goTo(current + 1);
                        }}
                      />
                    )}
                    {i < current && <span className="absolute inset-0 bg-white/70" />}
                  </span>
                  <span className={`hidden sm:flex items-baseline gap-2 mt-3 font-luxury-sans text-[10px] tracking-[0.26em] uppercase transition-colors duration-500 ${active ? 'text-white' : 'text-white/45 group-hover:text-white/75'}`}>
                    <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    {s.chapter}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 pb-1.5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full border border-white/25 text-white/80 hover:bg-white hover:text-[hsl(240_25%_12%)] flex items-center justify-center transition-all duration-300 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full border border-white/25 text-white/80 hover:bg-white hover:text-[hsl(240_25%_12%)] flex items-center justify-center transition-all duration-300 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
