export type Tone = "success" | "warning" | "error" | "info" | "muted" | "brand";

const TONES: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  error: "bg-error-soft text-error",
  info: "bg-info-soft text-info",
  muted: "bg-muted-soft text-secondary",
  brand: "bg-primary-hover text-primary",
};

/** Small rounded label: status, count or category. */
export function StatusPill({ tone = "muted", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-2.5 text-[13px] font-semibold leading-6 ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export const toneClasses = TONES;
