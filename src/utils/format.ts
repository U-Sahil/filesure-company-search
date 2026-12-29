const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC', // the CSV holds calendar dates, so they must not shift by time zone
});

const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const MISSING = 'Not available';

export function formatDate(isoDate: string | null): string {
  return isoDate === null ? MISSING : dateFormat.format(new Date(`${isoDate}T00:00:00Z`));
}

/** Indian digit grouping, for example ₹1,42,00,000. */
export function formatRupees(amount: number | null): string {
  return amount === null ? MISSING : rupeeFormat.format(amount);
}
