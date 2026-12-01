'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
import { WishlistButton } from '@/components/commerce/wishlist-button';
import { SectionHeading, Accent, TextLink } from './section-heading';

const bestsellers = [
  {
    id: 1,
    // These showcase pieces aren't catalogue products yet — each opens its collection
    href: '/collection/engagement-solitaire',
    name: 'Classic Solitaire',
    price: '$12,500',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&h=600&fit=crop',
    description: '1.5ct Round Diamond, Platinum Setting',
    metal: 'Platinum',
    carat: '1.5 ct',
  },
  {
    id: 2,
    href: '/collection/engagement-halo',
    name: 'Vintage Halo',
    price: '$18,900',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=600&fit=crop',
    description: '2ct Cushion Cut Diamond, Rose Gold Halo',
    metal: 'Rose Gold',
    carat: '2.0 ct',
  },
  {
    id: 3,
    href: '/collection/engagement-emerald',
    name: 'Modern Emerald',
    price: '$22,750',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&h=600&fit=crop',
    description: '1.8ct Emerald Cut Diamond, White Gold',
    metal: 'White Gold',
    carat: '1.8 ct',
  },
  {
    id: 4,
    href: '/collection/engagement-three-stone',
    name: 'Three Stone Legacy',
    price: '$15,400',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=600&fit=crop',
    description: '1ct Center with 0.5ct Side Stones, Platinum',
    metal: 'Platinum',
    carat: '2.0 ctw',
  },
];

export function DesignersCollection() {
  // Swipeable cards on mobile/tablet; at lg all four fit, so it reads as the original grid
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback((api: EmblaCarouselType) => {
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  const onReInit = useCallback((api: EmblaCarouselType) => {
    setScrollSnaps(api.scrollSnapList());
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onReInit(emblaApi);
    emblaApi.on('select', onSelect).on('reInit', onReInit);
    return () => {
      emblaApi.off('select', onSelect).off('reInit', onReInit);
    };
  }, [emblaApi, onSelect, onReInit]);

  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          index="04"
          eyebrow="Designer's Choice"
          title={<>The pieces our <Accent>jewellers</Accent> would choose</>}
          description="Our most sought-after designs, handpicked for exceptional craftsmanship and quiet, enduring beauty."
          action={
            <Link href="/search">
              <TextLink>Browse all</TextLink>
            </Link>
          }
        />

        <div ref={emblaRef} className="overflow-visible lg:overflow-visible cursor-grab active:cursor-grabbing lg:cursor-auto">
          <div className="flex -ml-4 sm:-ml-6 touch-pan-y select-none">
            {bestsellers.map((ring) => (
              <div
                key={ring.id}
                className="min-w-0 shrink-0 grow-0 basis-[72%] sm:basis-[44%] lg:basis-[25%] pl-4 sm:pl-6"
              >
                <article className="group relative">
                  <Link href={ring.href} draggable={false} className="block">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[hsl(var(--card))]">
                      <Image
                        src={ring.image}
                        alt={ring.name}
                        fill
                        draggable={false}
                        className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.05]"
                        sizes="(min-width: 1024px) 24vw, (min-width: 640px) 44vw, 72vw"
                      />
                      {/* Quick-view affordance rises in on hover (desktop) */}
                      <span className="pointer-events-none absolute inset-x-3 bottom-3 hidden lg:flex items-center justify-center h-11 rounded-[2px] bg-[hsl(var(--card)/0.92)] backdrop-blur-sm font-luxury-sans text-[10px] tracking-[0.26em] uppercase text-[hsl(var(--foreground))] opacity-0 translate-y-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
                        View piece
                      </span>
                    </div>

                    <div className="pt-5">
                      <p className="font-luxury-sans text-[10px] tracking-[0.26em] uppercase text-[hsl(var(--muted-foreground))]">
                        {ring.metal} · {ring.carat}
                      </p>
                      <div className="mt-2 flex items-baseline justify-between gap-4">
                        <h3 className="font-luxury-serif font-light text-[1.35rem] sm:text-2xl leading-tight text-[hsl(var(--foreground))]">
                          {ring.name}
                        </h3>
                        <span className="font-luxury-sans text-sm tabular-nums text-[hsl(var(--foreground)/0.85)] shrink-0">
                          {ring.price}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="absolute top-3 right-3">
                    <WishlistButton
                      item={{
                        id: `designer-${ring.id}`,
                        name: ring.name,
                        href: ring.href,
                        image: ring.image,
                        price: ring.price,
                      }}
                    />
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Position — only useful below lg where cards overflow */}
        {scrollSnaps.length > 1 && (
          <div className="mt-10 flex lg:hidden items-center gap-2" aria-hidden>
            {scrollSnaps.map((_, index) => (
              <button
                key={index}
                type="button"
                tabIndex={-1}
                onClick={() => scrollTo(index)}
                className="py-3 cursor-pointer flex-1 max-w-12"
              >
                <span
                  className={`block h-[2px] rounded-full transition-colors duration-500 ${index === selectedIndex ? 'bg-[hsl(var(--foreground))]' : 'bg-[hsl(var(--foreground)/0.15)]'}`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
