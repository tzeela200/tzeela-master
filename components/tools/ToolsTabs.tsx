import Link from "next/link";

const TABS = [
  { href: "/tools", label: "סקילים" },
  { href: "/#all-agents", label: "סוכנים" },
  { href: "/tools/codes", label: "קודים" },
  { href: "/outputs", label: "תוצרים" },
];
// shortcut: scripts and tags have no tables yet — shown as "בקרוב", not as working links.
const SOON = ["סקריפטים", "תגיות"];

export function ToolsTabs({ active }: { active: string }) {
  return (
    <nav aria-label="כלים" className="-mx-4 mb-6 overflow-x-auto px-4">
      <ul className="flex gap-2">
        {TABS.map((t) => (
          <li key={t.href} className="shrink-0">
            <Link
              href={t.href}
              aria-current={t.href === active ? "page" : undefined}
              className={`flex h-11 items-center rounded-full border px-4 text-[15px] ${
                t.href === active ? "border-primary bg-primary font-medium text-white" : "border-border bg-surface text-ink"
              }`}
            >
              {t.label}
            </Link>
          </li>
        ))}
        {SOON.map((label) => (
          <li key={label} className="shrink-0">
            <span className="flex h-11 items-center gap-1.5 rounded-full border border-dashed border-border px-4 text-[15px] text-secondary">
              {label}
              <span className="text-[12px]">בקרוב</span>
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
