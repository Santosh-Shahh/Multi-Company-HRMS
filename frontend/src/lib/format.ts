/** Date-only values from the API are ISO strings; render them without timezone drift. */
export const formatDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

/** Timestamps (check-in/out) are real instants, so render them in local time. */
export const formatTime = (value: string | null | undefined): string => {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Prisma Decimal fields arrive as strings to preserve precision.
 * Uses en-IN locale for Indian digit grouping (₹12,34,567, not ₹1,234,567).
 */
export const formatCurrency = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  if (Number.isNaN(amount)) return '—';
  return amount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });
};

/** Compact currency for dense table/card contexts, e.g. "₹6.9L", "₹1.2Cr" (lakh/crore, via en-IN). */
export const formatCurrencyCompact = (value: number): string =>
  value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 1,
  });

export const titleCase = (value: string): string =>
  value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** Current month as YYYY-MM, the format the payroll API expects. */
export const currentMonthYear = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const errorMessage = (error: unknown): string => {
  const response = (error as { response?: { data?: { error?: string } } })?.response;
  return response?.data?.error ?? 'Something went wrong. Please try again.';
};
