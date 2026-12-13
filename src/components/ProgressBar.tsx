export function ProgressBar({ value, max, label, detail }: { value: number; max: number; label: string; detail?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="muted tnum">{detail ?? `${value}/${max}`}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className="h-full origin-left rounded-full bg-red-600 transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
    </div>
  );
}
