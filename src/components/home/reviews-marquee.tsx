'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';
import { Star } from 'lucide-react';
import { SectionHeading, Accent } from './section-heading';

const testimonials = [
  {
    id: 1,
    name: 'Sarah Mitchell',
    location: 'New York, NY',
    rating: 5,
    text: "The most beautiful ring I've ever seen! The team at Ever and Always helped me find exactly what I was looking for. The craftsmanship is absolutely exceptional.",
    image:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 2,
    name: 'Michael Chen',
    location: 'San Francisco, CA',
    rating: 5,
    text: 'Outstanding service from start to finish. They guided me through every step of choosing the perfect engagement ring. My fiancée absolutely loves it!',
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    location: 'Miami, FL',
    rating: 5,
    text: 'The custom design process was incredible. They brought my vision to life perfectly. The attention to detail and quality is unmatched.',
    image:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 4,
    name: 'David Thompson',
    location: 'Chicago, IL',
    rating: 5,
    text: 'Exceptional experience. The diamond quality is remarkable and the setting is flawless. Worth every penny for such a special moment.',
    image:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 5,
    name: 'Priya Nair',
    location: 'Houston, TX',
    rating: 5,
    text: 'Absolutely stunning. The oval cut they recommended was perfect and the platinum band is exquisite. Every detail exceeded expectations.',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
  },
  {
    id: 6,
    name: 'James Holloway',
    location: 'Boston, MA',
    rating: 5,
    text: "I was nervous about buying a ring online but the team made it seamless. The quality surpassed anything I'd seen in physical stores at this price.",
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
  },
];

// Duplicate the list so the loop has plenty of slides on ultra-wide screens
const doubled = [...testimonials, ...testimonials];

function ReviewCard({ testimonial }: { testimonial: typeof testimonials[0] }) {
  return (
    <figure className="h-full flex flex-col rounded-[3px] bg-[hsl(var(--card))] border border-[hsl(var(--foreground)/0.08)] p-7 sm:p-8">
      <div className="flex gap-1" aria-label={`${testimonial.rating} out of 5 stars`}>
        {[...Array(testimonial.rating)].map((_, i) => (
          <Star key={i} className="w-3 h-3 fill-[hsl(var(--secondary-rich))] text-[hsl(var(--secondary-rich))]" />
        ))}
      </div>

      <blockquote className="mt-6 flex-1 font-luxury-serif font-light text-[1.15rem] sm:text-[1.3rem] leading-[1.45] text-[hsl(var(--foreground))]">
        &ldquo;{testimonial.text}&rdquo;
      </blockquote>

      <figcaption className="mt-8 flex items-center gap-3.5">
        <Image
          src={testimonial.image}
          alt=""
          width={40}
          height={40}
          draggable={false}
          className="w-10 h-10 rounded-full object-cover grayscale-[30%]"
        />
        <div className="min-w-0">
          <p className="font-luxury-sans text-[13px] text-[hsl(var(--foreground))] truncate">{testimonial.name}</p>
          <p className="font-luxury-sans text-[10px] tracking-[0.22em] uppercase text-[hsl(var(--muted-foreground))] truncate">
            {testimonial.location}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export function ReviewsMarquee() {
  // Drifting marquee that is fully swipeable: drag to fling, hover to pause
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      dragFree: true,
      align: 'start',
      skipSnaps: true,
    },
    [
      AutoScroll({
        speed: 0.9,
        startDelay: 150,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
      }),
    ]
  );

  // Respect reduced-motion: keep it swipeable but stop the auto drift
  useEffect(() => {
    if (!emblaApi) return;
    const autoScroll = emblaApi.plugins()?.autoScroll;
    if (!autoScroll) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      autoScroll.stop();
    }
  }, [emblaApi]);

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--background))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          index="08"
          eyebrow="Stories"
          title={<>In our clients&rsquo; <Accent>words</Accent></>}
          description="Every ring tells a story. Drift through a few — or swipe at your own pace."
        />
      </div>

      {/* Swipeable marquee track — full-bleed, no container padding */}
      <div className="relative">
        {/* Left fade */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-32 z-10 bg-linear-to-r from-[hsl(var(--background))] to-transparent" />
        {/* Right fade */}
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-32 z-10 bg-linear-to-l from-[hsl(var(--background))] to-transparent" />

        <div
          ref={emblaRef}
          className="overflow-hidden cursor-grab active:cursor-grabbing"
        >
          <div className="flex -ml-5 sm:-ml-6 py-2 touch-pan-y select-none">
            {doubled.map((t, i) => (
              <div
                key={`${t.id}-${i}`}
                className="min-w-0 shrink-0 grow-0 basis-auto w-[19.5rem] sm:w-[26rem] pl-5 sm:pl-6"
              >
                <ReviewCard testimonial={t} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Swipe hint — mobile only */}
      <div className="mt-7 flex sm:hidden items-center justify-center gap-2.5 font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))]">
        <span className="w-6 h-px bg-[hsl(var(--secondary)/0.5)]" />
        Swipe to explore
        <span className="w-6 h-px bg-[hsl(var(--secondary)/0.5)]" />
      </div>
    </section>
  );
}
