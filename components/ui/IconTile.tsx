import type { LucideIcon } from "lucide-react";
import { toneClasses, type Tone } from "./StatusPill";

/** 40px rounded square with an icon, as in the mockup's lists and tiles. */
export function IconTile({ icon: Icon, tone = "brand" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-input ${toneClasses[tone]}`}>
      <Icon className="size-[22px]" strokeWidth={1.75} aria-hidden />
    </span>
  );
}
