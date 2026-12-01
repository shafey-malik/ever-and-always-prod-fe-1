'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { resolveImageSrc } from '@/lib/cloudinary';
import { SectionHeading, Accent, TextLink } from './section-heading';

const collections = [
  {
    overline: 'The Bridal Edit',
    title: 'Forever Begins Here',
    description:
      'A curated chapter of solitaires, halos and three-stone silhouettes — composed for the most singular moment of a lifetime.',
    href: '/collection/bridal',
    cta: 'Explore Bridal',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200&h=1500&fit=crop',
    badge: 'Spring · 2026',
  },
  {
    overline: 'Anniversary',
    title: 'Eternity Bands',
    description:
      'Pavé brilliance for the years that follow — an unbroken circle of light for every milestone worth keeping.',
    href: '/collection/anniversary',
    cta: 'Discover',
    image:
      'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1200&h=1500&fit=crop',
  },
  {
    overline: 'Statement',
    title: 'Rare Carats',
    description:
      'Singular stones in heirloom-grade settings — for those who collect moments, not things.',
    href: '/collection/statement',
    cta: 'View Pieces',
    image:
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200&h=1500&fit=crop',
  },
  {
    overline: 'The Icons',
    title: 'Solitaire Atelier',
    description:
      'One diamond, perfectly held. The purest expression of intention, cut to gather every gram of light.',
    href: '/collection/engagement-solitaire',
    cta: 'Meet the Icons',
    image: '/hero-diamond-1.jpg',
  },
  {
    overline: 'Radiance',
    title: 'The Halo Edit',
    description:
      'A circle of brilliance around a singular centre — settings that turn light into ceremony.',
    href: '/collection/engagement-halo',
    cta: 'Step Into Light',
    image: '/hero-diamond-4.jpg',
  },
];

// Parallax strength — translate (in %) applied to the image layer at one snap distance
const TWEEN_FACTOR_BASE = 0.13;
const TWEEN_CLAMP = 18; // image layer is 140% wide, ±20% buffer

export function CollectionsBanners() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: true,
    skipSnaps: false,
  });
  const [progress, setProgress] = useState(0);
  const tweenFactor = useRef(0);
  const tweenNodes = useRef<(HTMLElement | null)[]>([]);

  const setTweenNodes = useCallback((api: EmblaCarouselType): void => {
    tweenNodes.current = api
      .slideNodes()
      .map((slideNode) => slideNode.querySelector<HTMLElement>('.collection-parallax-layer'));
  }, []);

  const setTweenFactor = useCallback((api: EmblaCarouselType) => {
    tweenFactor.current = TWEEN_FACTOR_BASE * api.scrollSnapList().length;
  }, []);

  // Official embla parallax tween, with translate clamped to the image overflow buffer
  const tweenParallax = useCallback((api: EmblaCarouselType, eventName?: string) => {
    const engine = api.internalEngine();
    const scrollProgress = api.scrollProgress();
    const slidesInView = api.slidesInView();
    const isScrollEvent = eventName === 'scroll';

    api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
      let diffToTarget = scrollSnap - scrollProgress;
      const slidesInSnap = engine.slideRegistry[snapIndex];

      slidesInSnap.forEach((slideIndex) => {
        if (isScrollEvent && !slidesInView.includes(slideIndex)) return;

        if (engine.options.loop) {
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target();
            if (slideIndex === loopItem.index && target !== 0) {
              const sign = Math.sign(target);
              if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
              if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
            }
          });
        }

        const translate = Math.max(
          -TWEEN_CLAMP,
          Math.min(TWEEN_CLAMP, diffToTarget * (-1 * tweenFactor.current) * 100)
        );
        const tweenNode = tweenNodes.current[slideIndex];
        if (tweenNode) tweenNode.style.transform = `translateX(${translate}%)`;
      });
    });
  }, []);

  // Hairline progress — position within the loop, 0..1
  const onScroll = useCallback((api: EmblaCarouselType) => {
    setProgress(Math.max(0, Math.min(1, api.scrollProgress())));
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    setTweenNodes(emblaApi);
    setTweenFactor(emblaApi);
    tweenParallax(emblaApi);
    onScroll(emblaApi);

    emblaApi
      .on('reInit', setTweenNodes)
      .on('reInit', setTweenFactor)
      .on('reInit', tweenParallax)
      .on('scroll', tweenParallax)
      .on('slideFocus', tweenParallax)
      .on('reInit', onScroll)
      .on('scroll', onScroll);

    return () => {
      emblaApi
        .off('reInit', setTweenNodes)
        .off('reInit', setTweenFactor)
        .off('reInit', tweenParallax)
        .off('scroll', tweenParallax)
        .off('slideFocus', tweenParallax)
        .off('reInit', onScroll)
        .off('scroll', onScroll);
    };
  }, [emblaApi, setTweenNodes, setTweenFactor, tweenParallax, onScroll]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--background))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          index="01"
          eyebrow="Curated Collections"
          title={<>Stories in <Accent>Diamond &amp; Light</Accent></>}
          description="Edits composed by our atelier for the moments that matter — drift through each chapter."
          action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Previous collection"
              className="w-12 h-12 rounded-full border border-[hsl(var(--foreground)/0.15)] text-[hsl(var(--foreground)/0.75)] hover:bg-[hsl(var(--foreground))] hover:text-[hsl(var(--background))] hover:border-[hsl(var(--foreground))] flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next collection"
              className="w-12 h-12 rounded-full border border-[hsl(var(--foreground)/0.15)] text-[hsl(var(--foreground)/0.75)] hover:bg-[hsl(var(--foreground))] hover:text-[hsl(var(--background))] hover:border-[hsl(var(--foreground))] flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-95"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          }
        />

        {/* ── Carousel ── */}
        <div ref={emblaRef} className="overflow-visible cursor-grab active:cursor-grabbing">
          <div className="flex -ml-4 sm:-ml-6 touch-pan-y select-none">
            {collections.map((item, index) => (
              <div
                key={item.title}
                className="min-w-0 shrink-0 grow-0 basis-[84%] sm:basis-[58%] lg:basis-[40%] pl-4 sm:pl-6"
              >
                <Link href={item.href} draggable={false} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[hsl(var(--muted))]">
                    {/* Parallax image layer — wider than the frame so the tween never reveals edges */}
                    <div className="collection-parallax-layer absolute inset-y-0 -left-[20%] w-[140%] will-change-transform">
                      <Image
                        src={resolveImageSrc(item.image) || item.image}
                        alt={item.title}
                        fill
                        draggable={false}
                        className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]"
                        sizes="(min-width: 1024px) 40vw, (min-width: 640px) 58vw, 84vw"
                      />
                    </div>
                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/0 to-black/0 pointer-events-none" />

                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                      <p className="font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-white/70">
                        <span className="tabular-nums text-[hsl(43_62%_74%)]">{String(index + 1).padStart(2, '0')}</span>
                        <span className="mx-2.5 text-white/40">/</span>
                        {item.overline}
                      </p>
                      <h3 className="mt-3 font-luxury-serif font-light text-white text-[2rem] sm:text-[2.6rem] leading-[1.02] tracking-[-0.015em]">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <div className="pt-5 sm:pt-6">
                    <p className="font-luxury-sans text-[13px] sm:text-sm leading-relaxed font-light text-[hsl(var(--muted-foreground))] max-w-md line-clamp-2">
                      {item.description}
                    </p>
                    <span className="mt-4 inline-block">
                      <TextLink>{item.cta}</TextLink>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Hairline scroll progress */}
        <div className="mt-10 sm:mt-14 h-px w-full bg-[hsl(var(--foreground)/0.12)] relative overflow-hidden" aria-hidden>
          <div
            className="absolute inset-y-0 left-0 bg-[hsl(var(--foreground))] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(1 / collections.length, progress) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
