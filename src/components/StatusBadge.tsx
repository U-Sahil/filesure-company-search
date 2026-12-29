/** Colour is only a hint; the status is always written out. Unknown values stay neutral. */
export function StatusBadge({ status }: { status: string }) {
  const tone = status.toLowerCase().replace(/\s+/g, '-');
  return <span className={`status status--${tone}`}>{status}</span>;
}
