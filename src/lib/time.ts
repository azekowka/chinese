/** Asia/Shanghai clock helpers (the student's time zone). */
export function shanghaiParts(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday")) + 1; // 1=Mon..7=Sun
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")) % 24,
    minute: Number(get("minute")),
    weekday: wd,
  };
}

/** "YYYY-MM-DDTHH:MM" (Shanghai local) → Date */
export function fromShanghaiLocal(s: string): Date {
  return new Date(`${s}:00+08:00`);
}

export function defaultExamLocal(now = new Date()): string {
  const t = new Date(now.getTime() + 24 * 3600 * 1000);
  const p = shanghaiParts(t);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}T09:00`;
}

export function minutesOfDay(now = new Date()) {
  const p = shanghaiParts(now);
  return p.hour * 60 + p.minute;
}
