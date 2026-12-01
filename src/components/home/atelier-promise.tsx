'use client';

import { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion, animate } from 'framer-motion';
import { ShieldCheck, Infinity as InfinityIcon, Truck, RotateCcw } from 'lucide-react';
import { SectionHeading, Accent } from './section-heading';

const luxEase = [0.22, 1, 0.36, 1] as const;

const stats = [
  { value: 25, suffix: '+', label: 'Years of Mastery', decimals: 0 },
  { value: 12000, suffix: '+', label: 'Rings Entrusted', decimals: 0 },
  { value: 4.9, suffix: '', label: 'Average Rating', decimals: 1 },
  { value: 100, suffix: '%', label: 'Conflict-Free Stones', decimals: 0 },
];

const pillars = [
  { icon: ShieldCheck, title: 'GIA Certified', text: 'Every stone independently graded' },
  { icon: InfinityIcon, title: 'Lifetime Warranty', text: 'Cared for, for as long as you wear it' },
  { icon: Truck, title: 'Insured Delivery', text: 'Fully covered, signature on arrival' },
  { icon: RotateCcw, title: '30-Day Returns', text: 'Certainty, or your money back' },
];

function CountUp({
  value,
  suffix,
  decimals,
}: {
  value: number;
  suffix: string;
  decimals: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduceMotion = useReducedMotion();

  const format = (v: number) =>
    decimals > 0
      ? v.toFixed(decimals)
      : Math.round(v).toLocaleString('en-US');

  useEffect(() => {
    const node = ref.current;
    if (!inView || !node) return;

    if (reduceMotion) {
      node.textContent = format(value) + suffix;
      return;
    }

    const controls = animate(0, value, {
      duration: 2.2,
      ease: luxEase,
      onUpdate: (v) => {
        node.textContent = format(v) + suffix;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduceMotion, value, suffix, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      0{suffix}
    </span>
  );
}

export function AtelierPromise() {
  return (
    // The page's one dark band — fixed royal navy in both themes
    <section className="relative overflow-hidden py-20 sm:py-32 bg-[hsl(240_28%_10%)] text-white dark:border-y dark:border-[hsl(43_62%_70%/0.14)]">
      {/* A single soft light source, top right */}
      <div className="pointer-events-none absolute -top-40 right-0 w-[40rem] h-[40rem] rounded-full bg-[radial-gradient(circle,hsl(43_62%_60%/0.12),transparent_65%)]" />

      <div className="container mx-auto px-6 sm:px-10 lg:px-16 relative">
        <SectionHeading
          index="07"
          eyebrow="The Atelier Promise"
          tone="inverse"
          title={<>Numbers we <Accent inverse>stand behind</Accent></>}
        />

        {/* Counters — hairline-divided row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/12">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.8, ease: luxEase, delay: index * 0.1 }}
              className={`pt-8 pb-10 sm:pt-10 sm:pb-12 ${index % 2 === 1 ? 'pl-6 border-l border-white/12' : 'pr-6'} ${index >= 2 ? 'border-t lg:border-t-0 border-white/12' : ''} lg:px-8 lg:first:pl-0 ${index > 0 ? 'lg:border-l lg:border-white/12' : ''}`}
            >
              <div className="font-luxury-serif font-light text-[2.5rem] sm:text-6xl lg:text-[3.6rem] xl:text-[4.25rem] leading-none tracking-[-0.02em] text-[hsl(43_62%_74%)]">
                <CountUp value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
              </div>
              <p className="mt-4 font-luxury-sans text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-white/55">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Promises */}
        <div className="mt-6 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, ease: luxEase, delay: 0.15 + index * 0.08 }}
                className="flex items-start gap-4 py-6 border-t border-white/12"
              >
                <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[hsl(43_62%_74%)]" strokeWidth={1.25} />
                <div>
                  <p className="font-luxury-sans text-sm text-white">{pillar.title}</p>
                  <p className="mt-1 font-luxury-sans text-[13px] font-light text-white/55 leading-relaxed">{pillar.text}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
