import Image from 'next/image';
import Link from 'next/link';
import { SectionHeading, Accent, TextLink } from './section-heading';
import { getAllBlogPostSlugs, getBlogPost } from '@/lib/seo/blog-posts';

/**
 * Journal teaser — surfaces the latest /blog posts on the homepage for depth
 * and internal linking (SEO). Server-rendered. Posts carry no image of their
 * own, so we map each slug to a curated photograph; unmapped posts fall back
 * gracefully to a champagne placeholder.
 */

const POST_IMAGES: Record<string, string> = {
  'how-to-buy-diamond-rings-online': '1605100804763-247f67b3557e',
  'lab-grown-vs-natural-diamonds': '1603561591411-07134e71a2a9',
  'diamond-cut-color-clarity-guide': '1599643477877-530eb83abc8e',
  'engagement-ring-trends-2024': '1515562141207-7a88fb7ce338',
  'ethical-diamond-sourcing': '1606760227091-3dd870d97f1d',
};

const imageFor = (slug: string) =>
  POST_IMAGES[slug]
    ? `https://images.unsplash.com/photo-${POST_IMAGES[slug]}?w=800&h=900&fit=crop`
    : null;

const formatDate = (d: string) => {
  const parsed = new Date(d);
  return Number.isNaN(parsed.getTime())
    ? ''
    : parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export function JournalTeaser() {
  const posts = getAllBlogPostSlugs()
    .map((slug) => getBlogPost(slug))
    .filter((p): p is NonNullable<typeof p> => p !== undefined)
    .sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime())
    .slice(0, 3);

  if (posts.length === 0) return null;

  return (
    <section className="relative py-20 sm:py-32 bg-[hsl(var(--surface-champagne))] dark:bg-[hsl(var(--surface-alt))] overflow-hidden">
      <div className="container mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          index="07"
          eyebrow="The Journal"
          title={<>Guidance &amp; <Accent>inspiration</Accent></>}
          action={
            <Link href="/blog">
              <TextLink>All articles</TextLink>
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-8 lg:gap-12">
          {posts.map((post) => {
            const img = imageFor(post.slug);
            return (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                <div className="relative aspect-[3/2] sm:aspect-[3/4] overflow-hidden rounded-[3px] bg-[hsl(var(--muted))]">
                  {img && (
                    <Image
                      src={img}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]"
                      sizes="(min-width: 640px) 33vw, 100vw"
                    />
                  )}
                </div>

                <p className="mt-6 flex items-center gap-3 font-luxury-sans text-[10px] tracking-[0.26em] uppercase text-[hsl(var(--muted-foreground))]">
                  <span className="text-[hsl(var(--gold-ink))]">{post.category}</span>
                  <span className="h-px w-5 bg-[hsl(var(--foreground)/0.2)]" />
                  <time>{formatDate(post.publishDate)}</time>
                </p>
                <h3 className="mt-3 font-luxury-serif font-light text-[1.5rem] sm:text-[1.65rem] leading-[1.2] tracking-[-0.01em] text-[hsl(var(--foreground))] line-clamp-3">
                  <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 group-hover:bg-[length:100%_1px]">
                    {post.title.split('|')[0].trim()}
                  </span>
                </h3>
                <p className="mt-3 font-luxury-sans text-[13px] sm:text-sm text-[hsl(var(--muted-foreground))] leading-relaxed font-light line-clamp-2">
                  {post.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
