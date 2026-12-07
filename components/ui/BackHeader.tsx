import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Back arrow + page title (+ optional trailing note), as in the mockup's inner screens. */
export function BackHeader({ title, backHref, aside }: { title: string; backHref: string; aside?: React.ReactNode }) {
  return (
    <header className="mb-3 flex items-center gap-1">
      <Link href={backHref} aria-label="חזרה" className="-ms-3 flex size-12 items-center justify-center rounded-card text-primary">
        <ChevronRight className="size-6" strokeWidth={1.75} aria-hidden />
      </Link>
      <h1 className="min-w-0 flex-1 truncate text-[24px] font-semibold">{title}</h1>
      {aside}
    </header>
  );
}
