/**
 * Format a price value in USD
 * @param price Price in cents (smallest currency unit)
 */
export function formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(price / 100);
}

type DateFormat = 'short' | 'long';

/**
 * Format a date string
 * @param dateString ISO date string
 * @param format 'short' (Jan 15, 2024) or 'long' (January 15, 2024)
 */
export function formatDate(dateString: string, format: DateFormat = 'short'): string {
    const options: Intl.DateTimeFormatOptions = format === 'long'
        ? { year: 'numeric', month: 'long', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };

    return new Date(dateString).toLocaleDateString('en-US', options);
}

/**
 * Human label for a catalogue name that may be a raw slug ("engagement-solitaire").
 * Real names pass through untouched; slug-like ones become "Solitaire Engagement".
 */
export function displayName(name: string): string {
  const v = name.trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(v)) return v;
  const words = v.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  // Lead with what distinguishes it: "engagement-halo" → "Halo Engagement"
  if (words.length > 1 && /^(Engagement|Wedding)$/.test(words[0])) words.push(words.shift() as string);
  return words.join(' ');
}
