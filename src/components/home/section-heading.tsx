'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const luxEase = [0.22, 1, 0.36, 1] as const;

interface SectionHeadingProps {
  /** Chapter number on the home page, e.g. "02" */
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  /** Right-hand slot on desktop (links, arrows); sits under the copy on phones */
  action?: ReactNode;
  /** Light text for dark bands */
  tone?: 'default' | 'inverse';
  className?: string;
}

/**
 * Editorial chapter heading shared by every home section: numbered eyebrow,
 * a large light serif title that rises out of a mask, optional lede and action.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  tone = 'default',
  className = '',
}: SectionHeadingProps) {
  const reduce = useReducedMotion();
  const inverse = tone === 'inverse';

  return (
    <div className={`grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end mb-12 sm:mb-16 lg:mb-20 ${className}`}>
      <div className="max-w-3xl">
        <p className={`flex items-center gap-3 font-luxury-sans text-[10px] sm:text-[11px] tracking-[0.3em] uppercase ${inverse ? 'text-white/55' : 'text-[hsl(var(--muted-foreground))]'}`}>
          <span className={`tabular-nums ${inverse ? 'text-[hsl(43_62%_70%)]' : 'text-[hsl(var(--gold-ink))]'}`}>{index}</span>
          <motion.span
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.9, ease: luxEase, delay: 0.1 }}
            className={`h-px w-10 origin-left ${inverse ? 'bg-white/30' : 'bg-[hsl(var(--foreground)/0.25)]'}`}
          />
          {eyebrow}
        </p>

        {/* Observe the mask, not the title: a title translated out of an overflow-hidden
            box never intersects, so it would never reveal */}
        <motion.h2
          className="mt-5 sm:mt-6 overflow-hidden pb-[0.08em]"
          initial={reduce ? false : 'hidden'}
          whileInView="shown"
          viewport={{ once: true, margin: '-40px' }}
        >
          <motion.span
            variants={{ hidden: { y: '105%' }, shown: { y: 0 } }}
            transition={{ duration: 1.05, ease: luxEase }}
            className={`block font-luxury-serif font-light text-[2.35rem] sm:text-6xl lg:text-[4.25rem] leading-[1.02] tracking-[-0.02em] text-balance ${inverse ? 'text-white' : 'text-[hsl(var(--foreground))]'}`}
          >
            {title}
          </motion.span>
        </motion.h2>

        {description && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease: luxEase, delay: 0.2 }}
            className={`mt-5 sm:mt-6 max-w-xl font-luxury-sans text-[14px] sm:text-base leading-relaxed font-light ${inverse ? 'text-white/60' : 'text-[hsl(var(--muted-foreground))]'}`}
          >
            {description}
          </motion.p>
        )}
      </div>

      {action && <div className="lg:pb-2">{action}</div>}
    </div>
  );
}

/** Italic accent word inside a SectionHeading title */
export function Accent({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return (
    <em className={`italic font-light ${inverse ? 'text-[hsl(43_62%_70%)]' : 'text-[hsl(var(--secondary-rich))]'}`}>
      {children}
    </em>
  );
}

/** Understated text link with a hairline that extends on hover */
export function TextLink({
  children,
  inverse = false,
}: {
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <span
      className={`group/tl inline-flex items-center gap-3 font-luxury-sans text-[11px] tracking-[0.24em] uppercase transition-colors duration-300 ${inverse ? 'text-white/80 hover:text-white' : 'text-[hsl(var(--foreground)/0.8)] hover:text-[hsl(var(--foreground))]'}`}
    >
      {children}
      <span className={`h-px w-8 transition-all duration-500 group-hover/tl:w-14 ${inverse ? 'bg-[hsl(43_62%_70%)]' : 'bg-[hsl(var(--secondary-rich))]'}`} />
    </span>
  );
}
