/** White rounded list with hairline separators between rows. */
export function ListCard({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="mb-5 divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-soft">
      {children}
    </ul>
  );
}

/** One row: optional leading slot, title + meta line, optional trailing slot. */
export function ListRow({
  lead,
  title,
  meta,
  trail,
}: {
  lead?: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  trail?: React.ReactNode;
}) {
  return (
    <li className="flex min-h-16 items-center gap-3 px-3.5 py-2.5">
      {lead}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold leading-6">{title}</span>
        {meta && <span className="block truncate text-[13px] leading-5 text-secondary">{meta}</span>}
      </span>
      {trail}
    </li>
  );
}
