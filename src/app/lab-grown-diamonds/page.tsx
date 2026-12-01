import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { SITE_NAME, SITE_URL, buildCanonicalUrl } from '@/lib/metadata';
import { Breadcrumbs } from '@/components/seo/breadcrumbs';
import { JsonLd, generateFAQSchema, generateArticleSchema } from '@/lib/seo/schema';
import { BUSINESS } from '@/lib/seo/business';

/**
 * Pillar page for the brand's actual differentiator.
 *
 * This is written to be quotable rather than merely readable: AI answer engines
 * lift short, self-contained, factual passages, so every claim here is stated in
 * one or two sentences with its number attached, and the comparison is a real
 * table rather than prose. It is also the consolidation target for the old
 * `/collections/lab-grown-diamond-rings` and `/collections/natural-diamond-rings`
 * pages, which duplicated each other.
 */

const TITLE = `Lab-Grown Diamonds Explained — Are They Real? | ${SITE_NAME}`;
const DESCRIPTION =
  'Lab-grown diamonds are real diamonds: identical carbon crystal, identical 4Cs grading, 60-80% lower price. How they are made, how they compare to mined, and what they cost.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    'lab grown diamonds',
    'are lab grown diamonds real diamonds',
    'lab grown vs natural diamonds',
    'lab created diamond engagement rings',
    'lab grown diamond price',
    'cvd vs hpht diamonds',
    'affordable lab grown diamond rings usa',
  ],
  alternates: { canonical: buildCanonicalUrl('/lab-grown-diamonds') },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'article',
    url: buildCanonicalUrl('/lab-grown-diamonds'),
  },
};

const COMPARISON: Array<{ attribute: string; lab: string; mined: string }> = [
  { attribute: 'Chemical composition', lab: 'Pure crystalline carbon', mined: 'Pure crystalline carbon' },
  { attribute: 'Hardness (Mohs)', lab: '10', mined: '10' },
  { attribute: 'Refractive index', lab: '2.42', mined: '2.42' },
  { attribute: 'Graded on the 4Cs', lab: 'Yes, by IGI / GIA', mined: 'Yes, by IGI / GIA' },
  { attribute: 'Visible difference', lab: 'None, at any magnification', mined: 'None, at any magnification' },
  { attribute: 'How origin is identified', lab: 'Trace growth markers, laser-inscribed on the girdle', mined: 'Trace nitrogen and inclusions' },
  { attribute: 'Typical price, 1.5ct VS1 F', lab: 'About $900 - $1,600', mined: 'About $9,000 - $14,000' },
  { attribute: 'Time to form', lab: 'Two to four weeks', mined: '1 to 3 billion years' },
];

const FAQS = [
  {
    question: 'Are lab-grown diamonds real diamonds?',
    answer:
      'Yes. A lab-grown diamond is the same mineral as a mined diamond: pure crystalline carbon in the same lattice, 10 on the Mohs hardness scale, with the same refractive index and the same fire. Gemmological laboratories grade them on the identical 4Cs scale. The US Federal Trade Commission removed "natural" from its definition of a diamond in 2018 precisely because the two are the same material. The only real difference is where the crystal formed.',
  },
  {
    question: 'Can a jeweller tell a lab-grown diamond from a mined one?',
    answer:
      'Not by eye, and not with a loupe. Distinguishing them requires specialised equipment that reads trace growth markers, which is why every lab-grown stone above 0.5ct is laser-inscribed on the girdle with its report number. Nobody looking at the ring on your hand can tell.',
  },
  {
    question: 'How much cheaper are lab-grown diamonds?',
    answer:
      'Typically 60-80% less than a mined diamond of the same carat, cut, colour and clarity. The gap widens as the stone gets larger, because mined prices spike at each carat threshold while lab-grown prices scale far more gradually. In practice most customers use the saving to move up one to two carats, or to move up in clarity and cut grade at the same carat weight.',
  },
  {
    question: 'Do lab-grown diamonds hold their value?',
    answer:
      'Lab-grown diamonds resell for less than mined diamonds, and this is the one genuine trade-off. It is worth keeping in perspective: mined diamonds also resell far below retail, typically for 25-50% of what was paid. If a ring is being bought to wear rather than as an investment, lab-grown gives you substantially more stone for the money. Ever and Always also credits your stone in full against a larger one if you upgrade with us later.',
  },
  {
    question: 'How are lab-grown diamonds made?',
    answer:
      'Two methods. CVD (Chemical Vapour Deposition) grows a diamond layer by layer from carbon-rich gas onto a thin diamond seed in a vacuum chamber. HPHT (High Pressure High Temperature) recreates the pressure and heat found deep in the earth, around 1,500C and 1.5 million pounds per square inch. Both produce the same result in roughly two to four weeks.',
  },
  {
    question: 'Are lab-grown diamonds better for the environment?',
    answer:
      'Generally yes, though it depends on the energy source of the growing facility. Lab-grown involves no mining, no open pits and no displaced earth, and the origin of every stone is fully traceable. That traceability is the more reliable claim, and it is why lab-grown is the default choice for customers who want certainty about sourcing.',
  },
  {
    question: 'Are the lab-grown diamonds at Ever and Always certified?',
    answer:
      `Yes. Every centre stone we set is independently graded and comes with its laboratory report, at no extra cost. Certification is included in the price shown, not added at checkout. ${SITE_NAME} is based at ${BUSINESS.address.street}, ${BUSINESS.address.locality}, ${BUSINESS.address.regionName}.`,
  },
];

// Approximate round-brilliant diameter: 6.5mm at 1ct, scaling with the cube root of weight
const caratToMm = (ct: number) => 6.5 * Math.cbrt(ct);

const STAR = 'M0 -6 L1.3 -1.3 L6 0 L1.3 1.3 L0 6 L-1.3 1.3 L-6 0 L-1.3 -1.3 Z';

/** CVD growth, felt: strata rise inside a diamond silhouette, layer by layer. Pure CSS motion. */
function GrowingCrystal() {
  const layers = Array.from({ length: 14 }, (_, i) => i);
  return (
    <div className="relative mx-auto w-56 h-56 sm:w-72 sm:h-72 lg:w-[22rem] lg:h-[22rem]">
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,hsl(var(--secondary)/0.35),transparent_70%)] blur-2xl animate-halo-pulse" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full animate-bezel" aria-hidden>
        <circle cx="100" cy="100" r="96" fill="none" strokeWidth="0.6" strokeDasharray="2 5" style={{ stroke: 'hsl(var(--secondary) / 0.55)' }} />
      </svg>
      <svg viewBox="0 0 200 200" className="relative w-full h-full overflow-visible" role="img" aria-label="Illustration of a lab-grown diamond forming layer by layer">
        <defs>
          <clipPath id="lab-crystal-clip">
            <polygon points="70,50 130,50 170,88 100,170 30,88" />
          </clipPath>
          <linearGradient id="lab-crystal-body" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dde3ec" />
          </linearGradient>
        </defs>

        <polygon points="70,50 130,50 170,88 100,170 30,88" fill="url(#lab-crystal-body)" opacity="0.9" />

        {/* Strata — bottom to top, each settling in after the last */}
        <g clipPath="url(#lab-crystal-clip)">
          {layers.map((i) => (
            <rect
              key={i}
              x="30"
              y={170 - (i + 1) * 8.6}
              width="140"
              height="8"
              className="animate-crystal-layer"
              style={{
                fill: i % 2 ? 'hsl(var(--secondary) / 0.38)' : 'hsl(215 30% 86% / 0.9)',
                animationDelay: `${i * 0.22}s`,
              }}
            />
          ))}
        </g>

        {/* Facets */}
        <g fill="none" strokeWidth="0.8" strokeLinejoin="round" style={{ stroke: 'hsl(220 14% 62%)' }}>
          <polygon points="70,50 130,50 170,88 100,170 30,88" strokeWidth="1.2" />
          <line x1="30" y1="88" x2="170" y2="88" />
          <line x1="70" y1="50" x2="56" y2="88" />
          <line x1="130" y1="50" x2="144" y2="88" />
          <line x1="100" y1="50" x2="100" y2="88" />
          <line x1="56" y1="88" x2="100" y2="170" />
          <line x1="144" y1="88" x2="100" y2="170" />
          <line x1="100" y1="88" x2="100" y2="170" />
        </g>
        <line x1="72" y1="50.8" x2="128" y2="50.8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />

        {[{ x: 82, y: 66, d: '0s' }, { x: 132, y: 78, d: '1.3s' }, { x: 104, y: 118, d: '2.4s' }].map((p) => (
          <g key={p.d} transform={`translate(${p.x} ${p.y})`}>
            <path d={STAR} fill="#ffffff" className="animate-twinkle" style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: p.d }} />
          </g>
        ))}
      </svg>
      <p className="absolute -bottom-1 inset-x-0 text-center font-luxury-sans text-[9px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))]">
        Grown layer by layer
      </p>
    </div>
  );
}

function Fact({ figure, label }: { figure: string; label: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[hsl(var(--secondary)/0.25)] bg-[hsl(var(--card))] p-4 sm:p-5 shadow-(--shadow-card) transition-all duration-500 hover:-translate-y-0.5 hover:shadow-(--shadow-elegant) hover:border-[hsl(var(--secondary)/0.55)]">
      <span className="absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-transparent via-[hsl(var(--secondary))] to-transparent opacity-60" />
      <p className="font-luxury-serif text-[1.75rem] sm:text-3xl font-light leading-none text-[hsl(var(--secondary-rich))]">{figure}</p>
      <p className="mt-2.5 text-[11px] sm:text-xs text-muted-foreground font-light leading-relaxed">{label}</p>
    </div>
  );
}

function SameBadge({ same }: { same: boolean }) {
  return same ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted))] px-2 py-0.5 font-luxury-sans text-[9px] tracking-[0.15em] uppercase text-muted-foreground">
      <Check className="w-3 h-3 text-[hsl(var(--secondary-rich))]" strokeWidth={2.5} />
      Identical
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[hsl(var(--primary))] px-2 py-0.5 font-luxury-sans text-[9px] tracking-[0.15em] uppercase text-[hsl(var(--secondary))]">
      Differs
    </span>
  );
}

/** Top-view stone drawn to scale (px per mm) so the size gap is felt, not just read. */
function StoneToScale({ carat, label, highlight }: { carat: number; label: string; highlight?: boolean }) {
  const mm = caratToMm(carat);
  const px = Math.round(mm * 15);
  return (
    <figure className="flex flex-col items-center justify-end gap-3">
      <div className="flex items-end justify-center h-[120px]">
        <div
          className={`relative rounded-full ${highlight ? 'shadow-[0_14px_36px_-10px_hsl(var(--secondary-rich)/0.6)] ring-2 ring-[hsl(var(--secondary))] ring-offset-4 ring-offset-[hsl(var(--card))]' : 'shadow-(--shadow-luxury) ring-1 ring-[hsl(var(--border))]'}`}
          style={{
            width: px,
            height: px,
            background:
              'conic-gradient(from 22.5deg, #ffffff, #d7dee8, #ffffff, #c9d2df, #ffffff, #e2e7ef, #ffffff, #cfd7e3, #ffffff)',
          }}
        >
          <div className="absolute inset-[27%] rotate-45 border border-white/80 bg-white/55" />
          <span className="pointer-events-none absolute inset-0 rounded-full overflow-hidden">
            <span className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/70 to-transparent animate-glint" />
          </span>
        </div>
      </div>
      <figcaption className="text-center">
        <span className={`block font-luxury-serif text-2xl font-light ${highlight ? 'text-[hsl(var(--secondary-rich))]' : 'text-foreground'}`}>~{carat}ct</span>
        <span className="block mt-1 font-luxury-sans text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{label}</span>
        <span className="block mt-0.5 font-luxury-sans text-[10px] tracking-[0.1em] text-muted-foreground tabular-nums">≈{mm.toFixed(1)}mm</span>
      </figcaption>
    </figure>
  );
}

function SectionTitle({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-3 mb-3">
        <span className="h-px w-8 bg-linear-to-r from-transparent to-[hsl(var(--secondary))]" />
        <span className="font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))]">{eyebrow}</span>
      </div>
      <h2 className="text-[1.6rem] sm:text-3xl font-luxury-serif font-light leading-tight">{children}</h2>
    </>
  );
}

export default function LabGrownDiamondsPage() {
  const url = buildCanonicalUrl('/lab-grown-diamonds');

  return (
    <>
      <JsonLd data={generateFAQSchema(FAQS)} />
      <JsonLd
        data={generateArticleSchema({
          title: 'Lab-Grown Diamonds Explained',
          description: DESCRIPTION,
          url,
          base: SITE_URL,
          section: 'Diamond Education',
          datePublished: '2026-01-15',
          dateModified: new Date().toISOString().slice(0, 10),
        })}
      />

      {/* ── Hero band ── */}
      <section className="relative overflow-hidden bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))]">
        <div className="pointer-events-none absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-[hsl(var(--secondary)/0.08)] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-[hsl(var(--secondary)/0.07)] blur-3xl" />

        <div className="relative">
          <Breadcrumbs
            items={[
              { name: 'Jewelry', href: '/jewelry' },
              { name: 'Lab-Grown Diamonds', href: '/lab-grown-diamonds' },
            ]}
          />
        </div>

        <div className="relative container mx-auto px-5 sm:px-6 lg:px-8 pt-2 pb-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
            <header className="text-center lg:text-left animate-fade-in-up">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <span className="h-px w-8 bg-linear-to-r from-transparent to-[hsl(var(--secondary))]" />
                <p className="font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))]">
                  Diamond Education
                </p>
                <span className="h-px w-8 bg-linear-to-l from-transparent to-[hsl(var(--secondary))] lg:hidden" />
              </div>
              <h1 className="mt-4 text-[2.4rem] sm:text-5xl lg:text-6xl font-luxury-serif font-light leading-[1.05] tracking-tight text-balance">
                Lab-Grown Diamonds, <span className="italic text-[hsl(var(--secondary-rich))]">Explained</span>
              </h1>
              <p className="mt-5 text-[15px] sm:text-lg text-muted-foreground font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                A lab-grown diamond is a real diamond. Same carbon crystal, same hardness,
                same sparkle, graded on the same scale by the same laboratories. It costs
                60-80% less because of where it formed, not what it is.
              </p>
            </header>

            <div className="animate-fade-in-scale">
              <GrowingCrystal />
            </div>
          </div>

          <div className="mt-12 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-6xl mx-auto">
            <Fact figure="10" label="Mohs hardness, identical to mined" />
            <Fact figure="60-80%" label="Lower price, grade for grade" />
            <Fact figure="2-4 wks" label="To grow a gem-quality crystal" />
            <Fact figure="100%" label="Of our centre stones are certified" />
          </div>
        </div>
      </section>

      <div className="container mx-auto px-5 sm:px-6 lg:px-8 pb-20">
        <article className="max-w-3xl mx-auto">
          {/* ── Comparison ── */}
          <section className="mt-14 sm:mt-20">
            <SectionTitle eyebrow="Side by side">Lab-grown vs mined, attribute by attribute</SectionTitle>
            <p className="mt-3 text-sm text-muted-foreground font-light leading-relaxed">
              Every row below is measurable. The first six are identical between the two;
              only the last two differ.
            </p>

            {/* Phones — one card per attribute */}
            <ul className="mt-6 space-y-2.5 sm:hidden">
              {COMPARISON.map((row) => {
                const same = row.lab === row.mined;
                return (
                  <li
                    key={row.attribute}
                    className={`rounded-xl border p-4 ${same ? 'border-[hsl(var(--border))] bg-[hsl(var(--card))]' : 'border-[hsl(var(--secondary)/0.5)] bg-[hsl(var(--secondary)/0.07)]'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium leading-snug">{row.attribute}</p>
                      <SameBadge same={same} />
                    </div>
                    {same ? (
                      <p className="mt-2 text-sm text-muted-foreground font-light">{row.lab}</p>
                    ) : (
                      <dl className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <dt className="font-luxury-sans text-[9px] tracking-[0.2em] uppercase text-[hsl(var(--gold-ink))]">Lab-grown</dt>
                          <dd className="mt-1 text-[13px] font-medium leading-snug">{row.lab}</dd>
                        </div>
                        <div>
                          <dt className="font-luxury-sans text-[9px] tracking-[0.2em] uppercase text-muted-foreground">Mined</dt>
                          <dd className="mt-1 text-[13px] text-muted-foreground font-light leading-snug">{row.mined}</dd>
                        </div>
                      </dl>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Tablet & up — the real table */}
            <div className="mt-6 hidden sm:block overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-(--shadow-card)">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))]">
                    <th scope="col" className="text-left font-luxury-sans text-[10px] tracking-[0.2em] uppercase font-medium py-3.5 px-5">Attribute</th>
                    <th scope="col" className="text-left font-luxury-sans text-[10px] tracking-[0.2em] uppercase font-semibold py-3.5 px-4 text-[hsl(var(--gold-ink))]">Lab-grown</th>
                    <th scope="col" className="text-left font-luxury-sans text-[10px] tracking-[0.2em] uppercase font-medium py-3.5 px-4 text-muted-foreground">Mined</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => {
                    const same = row.lab === row.mined;
                    return (
                      <tr
                        key={row.attribute}
                        className={`border-t border-[hsl(var(--border))] transition-colors ${same ? 'hover:bg-[hsl(var(--muted)/0.6)]' : 'bg-[hsl(var(--secondary)/0.07)]'}`}
                      >
                        <th scope="row" className="text-left font-light py-3.5 px-5 align-top">
                          <span className="flex items-center gap-2">
                            {same ? (
                              <Check className="w-3.5 h-3.5 shrink-0 text-[hsl(var(--secondary-rich))]" strokeWidth={2.5} aria-label="Identical" />
                            ) : (
                              <span className="w-1.5 h-1.5 mx-1 shrink-0 rotate-45 bg-[hsl(var(--secondary-rich))]" aria-label="Differs" />
                            )}
                            {row.attribute}
                          </span>
                        </th>
                        <td className={`py-3.5 px-4 align-top ${same ? 'text-muted-foreground font-light' : 'font-medium'}`}>{row.lab}</td>
                        <td className="py-3.5 px-4 align-top text-muted-foreground font-light">{row.mined}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* ── What the saving buys ── */}
          <section className="mt-16 sm:mt-20">
            <SectionTitle eyebrow="The real difference">What the saving actually buys you</SectionTitle>
            <p className="mt-3 text-sm text-muted-foreground font-light leading-relaxed">
              The practical effect is not a cheaper ring. It is a bigger, cleaner, better-cut
              stone at the budget you already had. A customer with $2,000 to spend moves from
              roughly a 0.4ct mined centre to roughly a 1.5ct lab-grown centre of equal or
              better clarity and colour.
            </p>

            <div className="mt-7 rounded-2xl border border-[hsl(var(--secondary)/0.3)] bg-[hsl(var(--card))] p-6 sm:p-8 shadow-(--shadow-card)">
              <p className="text-center font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))]">
                Same $2,000 budget
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4 items-end">
                <StoneToScale carat={0.4} label="Mined" />
                <StoneToScale carat={1.5} label="Lab-grown" highlight />
              </div>
              <p className="mt-6 text-center text-[11px] text-muted-foreground font-light">
                Shown to scale, viewed from above.
              </p>
            </div>

            <p className="mt-6 text-sm text-muted-foreground font-light leading-relaxed">
              It also changes what is worth customising. Because the stone is no longer the
              overwhelming share of the cost, spending on the setting — a hidden halo, a
              split shank, hand engraving — stops being a luxury and becomes the interesting
              part of the decision.
            </p>
          </section>

          {/* ── FAQ — native details keep every answer in the DOM ── */}
          <section className="mt-16 sm:mt-20">
            <SectionTitle eyebrow="Answered plainly">Questions people actually ask</SectionTitle>
            <div className="mt-6 divide-y divide-[hsl(var(--border))] rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-(--shadow-card)">
              {FAQS.map((faq, i) => (
                <details key={faq.question} className="details-luxury group" open={i === 0}>
                  <summary className="flex cursor-pointer items-start justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 transition-colors hover:bg-[hsl(var(--muted)/0.5)]">
                    <h3 className="font-luxury-sans text-[15px] font-medium leading-snug">{faq.question}</h3>
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--secondary)/0.5)] text-[hsl(var(--gold-ink))] transition-transform duration-300 group-open:rotate-45 group-open:bg-[hsl(var(--secondary)/0.15)]">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </summary>
                  <div className="details-body px-5 pb-5 sm:px-6 sm:pb-6 -mt-1">
                    <p className="text-sm text-muted-foreground font-light leading-relaxed">{faq.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* ── Start looking ── */}
          <section className="mt-16 sm:mt-20">
            <SectionTitle eyebrow="Your next step">Start looking</SectionTitle>
            <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {[
                { href: '/engagement-rings', label: 'Engagement rings' },
                { href: '/wedding-rings', label: 'Wedding bands' },
                { href: '/collection/engagement-round', label: 'Round cut engagement rings' },
                { href: '/collection/engagement-oval', label: 'Oval cut engagement rings' },
                { href: '/custom', label: 'Design a custom ring' },
                { href: '/jewelry', label: 'All categories' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex h-full min-h-14 items-center justify-between gap-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3.5 text-[13px] sm:text-sm leading-snug transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--secondary)/0.6)] hover:shadow-(--shadow-luxury) active:scale-[0.98]"
                  >
                    {link.label}
                    <ArrowRight className="w-4 h-4 shrink-0 text-[hsl(var(--secondary-rich))] transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </>
  );
}
