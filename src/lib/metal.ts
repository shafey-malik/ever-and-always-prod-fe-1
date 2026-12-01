/**
 * Metal tones — one palette for every place a metal is shown (CSS swatches and SVG ring bands).
 * Three stops each: highlight → body → shadow, so a gradient reads as polished metal.
 */

export type MetalTone = 'white' | 'platinum' | 'rose' | 'yellow' | 'two-tone';

const STOPS: Record<Exclude<MetalTone, 'two-tone'>, [string, string, string]> = {
  white: ['#f6f7f9', '#c8ced7', '#9aa3b2'],
  platinum: ['#f2f4f7', '#bcc4d0', '#8792a3'],
  rose: ['#fae3d9', '#e8b09a', '#cd8a70'],
  yellow: ['#f9ecc8', '#e3c16f', '#c79b3b'],
};

export function metalTone(name: string): MetalTone {
  const v = name.toLowerCase();
  if (v.includes('two')) return 'two-tone';
  if (v.includes('rose')) return 'rose';
  if (v.includes('yellow')) return 'yellow';
  if (v.includes('platinum')) return 'platinum';
  return 'white';
}

export function metalStops(tone: Exclude<MetalTone, 'two-tone'>) {
  return STOPS[tone];
}

/** Karat label for a metal name ("14K White Gold" → "14K", "Platinum" → "PT") */
export function metalKarat(name: string): string {
  const m = name.match(/(\d{1,2})\s*k/i);
  if (m) return `${m[1]}K`;
  if (/platinum/i.test(name)) return 'PT';
  return '';
}

/** CSS background for a flat swatch */
export function metalSwatch(name: string): string {
  const tone = metalTone(name);
  if (tone === 'two-tone') {
    const [w] = STOPS.white;
    const [, y] = STOPS.yellow;
    return `linear-gradient(135deg, ${w} 0%, ${w} 49%, ${y} 51%, ${y} 100%)`;
  }
  const [a, b, c] = STOPS[tone];
  return `linear-gradient(135deg, ${a} 0%, ${b} 55%, ${c} 100%)`;
}
