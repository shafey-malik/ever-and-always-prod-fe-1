'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { Calendar, PenTool, Gem } from 'lucide-react';
import { SectionHeading, Accent } from './section-heading';

const steps = [
  {
    number: '01',
    icon: Calendar,
    title: 'Begin with a Conversation',
    caption: 'Consult',
    text: 'A private session with our gemologists — virtual or in atelier. We listen first: the story, the hands, the life this ring will live.',
  },
  {
    number: '02',
    icon: PenTool,
    title: 'Watch It Take Shape',
    caption: 'Design',
    text: 'Hand sketches become precise renders. We curate stones to your eye and budget, and refine every curve until it feels inevitable.',
  },
  {
    number: '03',
    icon: Gem,
    title: 'Forged to Last Forever',
    caption: 'Craft',
    text: 'Master setters bring the design to life in platinum or gold — certified, insured, and finished with a lifetime promise.',
  },
];

const luxEase = [0.22, 1, 0.36, 1] as const;

export function BespokeProcess() {
  const shouldReduce = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);

  // Rail fills as the steps travel through the middle of the viewport
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 78%', 'end 55%'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  // How many nodes the gold has reached
  const [scrollLit, setScrollLit] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setScrollLit(Math.min(steps.length, Math.floor(v * steps.length + 0.35)));
  });
  // Reduced motion resolves after hydration, so derive rather than seed state
  const lit = shouldReduce ? steps.length : scrollLit;

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--background))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16 relative">
        <SectionHeading
          index="03"
          eyebrow="The Bespoke Journey"
          title={<>From vision <Accent>to vow</Accent></>}
          description="Three quiet chapters between a first conversation and a ring that outlives us all."
        />

        {/* Steps */}
        <div ref={railRef} className="relative max-w-md mx-auto lg:max-w-none">
          {/* Desktop rail — track + scroll-driven gold fill through the node centres */}
          <div className="hidden lg:block absolute top-10 left-[16.66%] right-[16.66%] h-px bg-[hsl(var(--secondary)/0.18)]" />
          <motion.div
            style={{ scaleX: shouldReduce ? 1 : progress }}
            className="hidden lg:block absolute top-10 left-[16.66%] right-[16.66%] h-px origin-left bg-linear-to-r from-[hsl(var(--secondary-rich))] via-[hsl(var(--secondary))] to-[hsl(var(--secondary-rich))] shadow-[0_0_8px_hsl(var(--secondary)/0.7)]"
          />

          {/* Mobile rail — vertical, through the node centres */}
          <div className="lg:hidden absolute top-7 bottom-7 left-7 w-px -translate-x-1/2 bg-[hsl(var(--secondary)/0.18)]" />
          <motion.div
            style={{ scaleY: shouldReduce ? 1 : progress }}
            className="lg:hidden absolute top-7 bottom-7 left-7 w-px -translate-x-1/2 origin-top bg-linear-to-b from-[hsl(var(--secondary-rich))] via-[hsl(var(--secondary))] to-[hsl(var(--secondary-rich))] shadow-[0_0_8px_hsl(var(--secondary)/0.7)]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isLit = index < lit;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.7, ease: luxEase, delay: index * 0.12 }}
                  className="relative flex lg:block items-start gap-6 lg:text-center group"
                >
                  {/* Numbered diamond node */}
                  <div className="relative shrink-0 lg:mx-auto lg:mb-8 w-14 h-14 lg:w-20 lg:h-20">
                    {/* One-time pulse the moment the gold arrives */}
                    <AnimatePresence>
                      {isLit && !shouldReduce && (
                        <motion.span
                          key="pulse"
                          className="absolute inset-0 rotate-45 rounded-md border border-[hsl(var(--secondary))]"
                          initial={{ scale: 1, opacity: 0.9 }}
                          animate={{ scale: 1.9, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                        />
                      )}
                    </AnimatePresence>

                    {/* Rotated-square frame — porcelain until lit, then gold */}
                    <div
                      className={`absolute inset-0 rotate-45 rounded-md border transition-all duration-700 group-hover:rotate-[55deg] ${isLit
                        ? 'border-[hsl(var(--secondary))] bg-linear-to-br from-[hsl(var(--secondary))] to-[hsl(var(--secondary-rich))] shadow-[0_10px_28px_-8px_hsl(var(--secondary-rich)/0.75)]'
                        : 'border-[hsl(var(--secondary)/0.45)] bg-[hsl(var(--card))] shadow-(--shadow-card)'
                        }`}
                      style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                    />
                    <div className={`absolute inset-[5px] rotate-45 rounded-sm border transition-colors duration-700 ${isLit ? 'border-white/45' : 'border-[hsl(var(--secondary)/0.18)]'}`} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon
                        className={`w-5 h-5 lg:w-6 lg:h-6 transition-colors duration-700 ${isLit ? 'text-[hsl(var(--secondary-foreground))]' : 'text-[hsl(var(--secondary-rich))]'}`}
                        strokeWidth={1.5}
                      />
                    </div>
                  </div>

                  <div className={`flex-1 lg:flex-none pt-0.5 lg:pt-0 transition-opacity duration-700 ${isLit ? 'opacity-100' : 'opacity-70'}`}>
                    <div className="flex items-baseline gap-3 lg:justify-center mb-2.5">
                      <span className={`font-luxury-serif text-3xl lg:text-4xl font-light leading-none transition-colors duration-700 ${isLit ? 'text-[hsl(var(--secondary-rich))]' : 'text-[hsl(var(--secondary)/0.55)]'}`}>
                        {step.number}
                      </span>
                      <span className="font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))]">
                        {step.caption}
                      </span>
                    </div>

                    <h3 className="font-luxury-serif text-xl sm:text-2xl font-light text-[hsl(var(--foreground))] leading-snug mb-3">
                      {step.title}
                    </h3>
                    <p className="font-luxury-sans text-[13px] sm:text-sm text-[hsl(var(--muted-foreground))] leading-relaxed font-light max-w-xs lg:mx-auto">
                      {step.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: luxEase, delay: 0.25 }}
          className="mt-14 sm:mt-20 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          <Link
            href="/consultation"
            className="group relative overflow-hidden inline-flex items-center justify-center w-full sm:w-auto bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] hover:brightness-110 px-4 sm:px-8 py-4 sm:py-3.5 text-[11px] sm:text-xs tracking-[0.14em] min-[400px]:tracking-[0.2em] sm:tracking-[0.22em] uppercase whitespace-nowrap font-light transition-all duration-500 rounded-sm cursor-pointer active:scale-[0.98]"
            style={{ transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)' }}
          >
            <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-linear-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] transition-all duration-700 group-hover:left-[120%]" />
            Book a Private Consultation
            <span className="ml-3 transition-transform duration-500 group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/custom"
            className="group inline-flex items-center justify-center w-full sm:w-auto border border-[hsl(var(--foreground)/0.2)] text-[hsl(var(--foreground)/0.85)] hover:border-[hsl(var(--secondary))] hover:text-[hsl(var(--gold-ink))] px-4 sm:px-8 py-4 sm:py-3.5 text-[11px] sm:text-xs tracking-[0.14em] min-[400px]:tracking-[0.2em] sm:tracking-[0.22em] uppercase whitespace-nowrap font-light transition-all duration-500 rounded-sm cursor-pointer active:scale-[0.98]"
          >
            Start a Custom Design
            <span className="ml-3 text-[hsl(var(--secondary-rich))] transition-transform duration-500 group-hover:translate-x-1">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
