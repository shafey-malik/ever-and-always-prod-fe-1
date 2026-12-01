'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { resolveImageSrc } from '@/lib/cloudinary';
import { useLoaderReady } from '@/lib/use-loader-ready';

//V0 17-06-26
const slides = [
  {
    id: 1,
    // TODO: GIF asset — replace with cinematic hero video/GIF for this slide
    image: '/hero-diamond-1.jpg',
    title: 'Timeless Elegance',
    subtitle: 'Classic Solitaire Collection',
    description:
      'Discover the perfect symbol of eternal love with our exquisite collection of diamond solitaires.',
    collectionLink: '/collection/engagement-solitaire',
  },
  {
    id: 2,
    // TODO: GIF asset — replace with cinematic hero video/GIF for this slide
    image: '/hero-diamond-2.jpg',
    title: 'Rose Gold Romance',
    subtitle: 'Emerald Cut · Rose Gold',
    description:
      'Embrace modern luxury with our stunning emerald cut diamonds in romantic rose gold settings.',
    collectionLink: '/collection/engagement-emerald',
  },
  {
    id: 3,
    // TODO: GIF asset — replace with cinematic hero video/GIF for this slide
    image: '/hero-diamond-3.jpg',
    title: 'Oval Cut Perfection',
    subtitle: 'Oval Diamonds · Pavé Detail',
    description:
      'Experience the brilliance of oval diamonds complemented by delicate pavé craftsmanship.',
    collectionLink: '/collection/engagement-oval',
  },
  {
    id: 4,
    // TODO: GIF asset — replace with cinematic hero video/GIF for this slide
    image: '/hero-diamond-4.jpg',
    title: 'Platinum Prestige',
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

// Swipe: commit past this distance, or on a quick flick regardless of distance (px/ms)
const SWIPE_DISTANCE = 56;
const SWIPE_VELOCITY = 0.11;
// The copy travels this far, fading out, once a swipe commits
const SWIPE_EXIT = 120;

// Progressive resistance past the commit point — follows the finger, then gives
function rubberband(offset: number) {
  const limit = 90;
  const sign = Math.sign(offset);
  const abs = Math.abs(offset);
  return sign * (abs <= limit ? abs : limit + (abs - limit) * 0.25);
}

type Edge = 'left' | 'right' | null;

export function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Desktop: which 25% edge zone the cursor is in; only that side's arrow shows
  const [edge, setEdge] = useState<Edge>(null);
  // True for the slide change a swipe commits, so its copy (already faded) leaves instantly
  const [swiped, setSwiped] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const swipeStart = useRef(0);
  const committing = useRef(false);
  // Play the entrance once the page is actually visible (after the first-visit loader lifts)
  const ready = useLoaderReady();
  // The first slide's entrance is pure CSS, held until the loader lifts (globals.css →
  // .hero-in): it is visible in the server HTML and never waits for hydration. Every
  // later slide change animates with Framer as usual.
  const firstSlideStill = useRef(true);
  if (currentSlide !== 0) firstSlideStill.current = false;
  const cssEntrance = firstSlideStill.current;
  const enter = (delayMs: number) =>
    cssEntrance
      ? { initial: false as const, style: { ['--hd' as string]: `${delayMs}ms` } }
      : {};
  // A swipe that starts on a link must not open it when the finger lifts
  const panned = useRef(false);

  // Copy follows the finger while swiping
  const dragX = useMotionValue(0);
  const dragOpacity = useTransform(dragX, [-SWIPE_EXIT, 0, SWIPE_EXIT], [0, 1, 0]);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    timerRef.current = setInterval(() => {
      setSwiped(false);
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 10000);
  };

  // (Re)start autoplay when the page is revealed, so slide one gets its full time on screen
  useEffect(() => {
    startTimer();
    return () => clearTimer();
  }, [ready]);

  useEffect(() => {
    resolvedSlides.forEach((slide) => {
      const img = new window.Image();
      img.src = slide.resolvedImage;
    });
  }, []);

  const goToSlide = (index: number) => {
    setSwiped(false);
    setCurrentSlide(index);
    startTimer();
  };

  const nextSlide = () => {
    setSwiped(false);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    startTimer();
  };

  const prevSlide = () => {
    setSwiped(false);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    startTimer();
  };

  /* ── Swipe — any pointer: touch, pen, and mouse/trackpad drag (so it also works in
        desktop responsive mode, not only on a real phone) ── */

  const onPanStart = () => {
    if (committing.current) return;
    swipeStart.current = performance.now();
    panned.current = true;
    clearTimer(); // hold the slideshow while a finger is down
  };

  const onPan = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (committing.current) return;
    // A mostly vertical gesture is a page scroll, not a swipe
    if (Math.abs(info.offset.y) > Math.abs(info.offset.x)) return;
    dragX.set(rubberband(info.offset.x));
  };

  const onPanEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (committing.current) return;
    const elapsed = Math.max(1, performance.now() - swipeStart.current);
    const velocity = Math.abs(info.offset.x) / elapsed;
    const horizontal = Math.abs(info.offset.x) > Math.abs(info.offset.y);
    const commit =
      horizontal && (Math.abs(info.offset.x) >= SWIPE_DISTANCE || velocity > SWIPE_VELOCITY);

    if (!commit) {
      // Settle home, critically damped
      animate(dragX, 0, { type: 'spring', bounce: 0, duration: 0.4 });
      startTimer();
      return;
    }

    const dir = info.offset.x < 0 ? -1 : 1;
    committing.current = true;
    // Carry the finger's momentum out, then swap content while it's invisible
    animate(dragX, dir * SWIPE_EXIT, {
      type: 'tween',
      duration: 0.2,
      ease: [0.23, 1, 0.32, 1],
      onComplete: () => {
        setSwiped(true);
        setCurrentSlide((prev) => (prev - dir + slides.length) % slides.length);
        dragX.set(0);
        committing.current = false;
        startTimer();
      },
    });
  };

  /* ── Desktop edge zones ── */

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const next: Edge = ratio <= 0.25 ? 'left' : ratio >= 0.75 ? 'right' : null;
    if (next !== edge) setEdge(next);
  };

  return (
    <motion.div
      onPanStart={onPanStart}
      onPan={onPan}
      onPanEnd={onPanEnd}
      onClickCapture={(e) => {
        if (panned.current) {
          e.preventDefault();
          e.stopPropagation();
          panned.current = false;
        }
      }}
      onPointerDown={() => {
        panned.current = false;
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={() => setEdge(null)}
      style={{ touchAction: 'pan-y' }}
      className="relative h-[calc(100svh-4.25rem)] md:h-[calc(100vh-7rem)] min-h-[560px] overflow-hidden bg-[hsl(var(--foreground))] dark:bg-[hsl(220_20%_4%)] select-none"
    >

      {/* Full-bleed background image */}
      <div className="absolute inset-0">
        {resolvedSlides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <motion.div
              key={slide.id}
              initial={false}
              animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 1.04 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={slide.resolvedImage}
                alt={slide.title}
                fill
                draggable={false}
                className="object-cover object-center"
                priority={index === 0}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Gradient overlays for text readability */}
      <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/30 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

      {/* Editorial content — anchored bottom-left; follows the finger during a swipe */}
      <motion.div
        style={{ x: dragX, opacity: dragOpacity }}
        className="absolute inset-0 flex flex-col justify-end pb-24 sm:pb-24 lg:pb-28 px-6 sm:px-14 lg:px-20 xl:px-28 z-10"
      >
        <AnimatePresence mode="wait" custom={swiped}>
          <motion.div
            key={currentSlide}
            custom={swiped}
            variants={{
              enter: { opacity: 0 },
              center: { opacity: 1, transition: { duration: 0.4 } },
              // A swiped slide has already faded with the finger — leave without a second fade
              exit: (wasSwiped: boolean) => ({
                opacity: 0,
                transition: { duration: wasSwiped ? 0 : 0.4 },
              }),
            }}
            initial={cssEntrance ? false : 'enter'}
            animate="center"
            exit="exit"
            className="max-w-xl"
          >
            {/* Overline */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              {...enter(180)}
              className={`${cssEntrance ? 'hero-in ' : ''}text-[hsl(var(--secondary))] font-luxury-sans text-[10px] sm:text-xs tracking-[0.3em] uppercase font-light mb-4 sm:mb-5`}
            >
              {slides[currentSlide].subtitle}
            </motion.p>

            {/* Decorative rule */}
            <motion.div
              initial={cssEntrance ? false : { width: 0 }}
              animate={{ width: 56 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={cssEntrance ? { ['--hd' as string]: '240ms' } : undefined}
              className={`${cssEntrance ? 'hero-rule-in ' : ''}h-px bg-[hsl(var(--secondary))] mb-5 sm:mb-6 opacity-80`}
            />

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              {...enter(300)}
              className={`${cssEntrance ? 'hero-in ' : ''}font-luxury-serif text-[2.5rem] sm:text-6xl lg:text-7xl xl:text-8xl font-light text-white leading-[0.95] sm:leading-[0.92] tracking-tight mb-6 sm:mb-8`}
            >
              {slides[currentSlide].title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              {...enter(420)}
              className={`${cssEntrance ? 'hero-in ' : ''}text-white/70 font-luxury-sans text-[13px] sm:text-base leading-relaxed max-w-[20rem] sm:max-w-xs mb-8 sm:mb-10 font-light`}
            >
              {slides[currentSlide].description}
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.48, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              {...enter(520)}
              className={`${cssEntrance ? 'hero-in ' : ''}flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5`}
            >
              <Link
                href={slides[currentSlide].collectionLink}
                draggable={false}
                className="group inline-flex items-center justify-center sm:justify-start border border-[hsl(var(--secondary)/0.55)] text-[hsl(var(--secondary))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))] hover:border-[hsl(var(--secondary))] px-7 sm:px-8 py-3.5 sm:py-3 text-[11px] sm:text-xs tracking-[0.2em] uppercase font-light transition-all duration-400 cursor-pointer active:scale-[0.98]"
                style={{ transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)' }}
              >
                View Collection
                <span className="ml-3 transition-transform duration-500 group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/consultation"
                draggable={false}
                className="text-white/65 hover:text-white font-luxury-sans text-[11px] sm:text-xs tracking-[0.2em] sm:tracking-[0.15em] uppercase font-light transition-colors duration-300 inline-flex items-center justify-center sm:justify-start gap-2 cursor-pointer py-2 sm:py-0"
              >
                Book Consultation
                <span className="text-[hsl(var(--secondary))]">→</span>
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Navigation arrows — desktop only, revealed by the cursor entering that side's 25% edge zone
          (or keyboard focus). Phones swipe instead. */}
      <div className="absolute inset-y-0 left-0 right-0 hidden md:flex items-center justify-between px-6 pointer-events-none z-20">
        <button
          type="button"
          aria-label="Previous slide"
          onClick={prevSlide}
          className={`group pointer-events-auto bg-white/8 backdrop-blur-md hover:bg-[hsl(var(--secondary)/0.2)] border border-white/15 hover:border-[hsl(var(--secondary)/0.6)] rounded-full p-3.5 cursor-pointer shrink-0 transition-[opacity,transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:opacity-100 focus-visible:translate-x-0 active:scale-95 ${edge === 'left' ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'}`}
        >
          <ChevronLeft className="w-5 h-5 text-white/85 transition-colors duration-200 group-hover:text-[hsl(var(--secondary))]" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={nextSlide}
          className={`group pointer-events-auto bg-white/8 backdrop-blur-md hover:bg-[hsl(var(--secondary)/0.2)] border border-white/15 hover:border-[hsl(var(--secondary)/0.6)] rounded-full p-3.5 cursor-pointer shrink-0 transition-[opacity,transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:opacity-100 focus-visible:translate-x-0 active:scale-95 ${edge === 'right' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'}`}
        >
          <ChevronRight className="w-5 h-5 text-white/85 transition-colors duration-200 group-hover:text-[hsl(var(--secondary))]" />
        </button>
      </div>

      {/* Bottom bar — dots left, counter right */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute bottom-7 sm:bottom-10 left-6 sm:left-14 lg:left-20 xl:left-28 right-6 sm:right-12 flex items-center justify-between z-20"
      >
        {/* Dot indicators */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {slides.map((_, index) => (
            <button
              key={index}
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => goToSlide(index)}
              className="relative p-2 -m-2 cursor-pointer shrink-0 group before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-['']"
            >
              <span
                className={`block transition-all duration-500 rounded-full ${index === currentSlide
                  ? 'w-7 sm:w-8 h-1.5 bg-[hsl(var(--secondary))]'
                  : 'w-1.5 h-1.5 bg-white/40 group-hover:bg-white/70'
                  }`}
              />
            </button>
          ))}
        </div>

        {/* Editorial slide counter */}
        <div className="flex items-center gap-2 font-luxury-sans text-[10px] sm:text-xs text-white/50 tracking-[0.2em]">
          <span className="text-[hsl(var(--secondary))] font-medium">
            {String(currentSlide + 1).padStart(2, '0')}
          </span>
          <span className="w-5 sm:w-6 h-px bg-white/30" />
          <span>{String(slides.length).padStart(2, '0')}</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
