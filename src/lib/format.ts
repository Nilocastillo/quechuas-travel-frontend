const usdFormat = (digits: number) =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const usdInt = usdFormat(0);
const usdCents = usdFormat(2);

/** "$369.86 USD" o null si no hay precio. */
export function formatPrice(price: number | null | undefined): string | null {
  if (price == null) return null;
  // Enteros sin decimales ($25 USD); con céntimos, siempre 2 ($650.10 USD).
  const formatted = Number.isInteger(price) ? usdInt.format(price) : usdCents.format(price);
  return `${formatted} USD`;
}

/** "1 día", "4 días / 3 noches". */
export function formatDuration(days: number, nights = 0): string {
  const d = `${days} ${days === 1 ? 'día' : 'días'}`;
  if (!nights) return d;
  return `${d} / ${nights} ${nights === 1 ? 'noche' : 'noches'}`;
}

/** Versión corta para badges: "1 día", "4D/3N". */
export function formatDurationShort(days: number, nights = 0): string {
  if (days === 1 && !nights) return 'Full day';
  return nights ? `${days}D / ${nights}N` : `${days} días`;
}

export type DurationBucket = '1' | '2-3' | '4-5' | '6+';

export const durationBuckets: { value: DurationBucket; label: string }[] = [
  { value: '1', label: '1 día' },
  { value: '2-3', label: '2–3 días' },
  { value: '4-5', label: '4–5 días' },
  { value: '6+', label: '6 días o más' },
];

export function durationBucket(days: number): DurationBucket {
  if (days <= 1) return '1';
  if (days <= 3) return '2-3';
  if (days <= 5) return '4-5';
  return '6+';
}

const dateFormat = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Lima',
});

/** "13 de diciembre de 2026" (Lima time, so the build machine's zone never shifts the day). */
export const formatDate = (date: Date): string => dateFormat.format(date);
