import Link from "next/link";
import { StatusPill, type Tone } from "./StatusPill";

/** Section title with an optional count pill or a "see all" link. */
export function SectionHeader({
  title,
  count,
  tone = "muted",
  href,
  linkLabel,
}: {
  title: string;
  count?: number;
  tone?: Tone;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <h2 className="flex-1">{title}</h2>
      {count !== undefined && <StatusPill tone={tone}>{count}</StatusPill>}
      {href && linkLabel && (
        <Link href={href} className="flex h-11 items-center text-[14px] font-semibold text-primary">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
