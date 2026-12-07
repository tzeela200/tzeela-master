/** "Today" summary: ring of tasks done today out of today's total. */
export function TodayCard({ done, open, waiting, stuck }: { done: number; open: number; waiting: number; stuck: number }) {
  const total = done + open;
  const pct = total ? done / total : 0;
  const C = 2 * Math.PI * 29;
  const parts = [
    waiting ? `${waiting} מחכים לך` : "",
    stuck ? `${stuck} תקועים` : "",
  ].filter(Boolean);

  return (
    <section className="mb-5 flex items-center gap-4 rounded-card bg-primary p-4 text-white shadow-soft">
      <svg width="68" height="68" viewBox="0 0 72 72" role="img" aria-label={`${done} מתוך ${total} בוצעו היום`} className="shrink-0">
        <circle cx="36" cy="36" r="29" fill="none" stroke="rgb(255 255 255 / 0.25)" strokeWidth="7" />
        <circle
          cx="36" cy="36" r="29" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={`${pct * C} ${C}`} transform="rotate(-90 36 36)"
        />
        <text x="36" y="43" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">
          {done}/{total}
        </text>
      </svg>
      <div className="min-w-0 flex-1">
        <p className="text-[18px] font-semibold leading-7">
          {total ? `היום: ${done} בוצעו, ${open} פתוחות` : "אין משימות פתוחות"}
        </p>
        <p className="text-[15px] leading-6 text-white/85">{parts.length ? parts.join(". ") + "." : "אין דברים תקועים."}</p>
      </div>
    </section>
  );
}
