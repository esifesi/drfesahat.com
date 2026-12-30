export const kinds = ["education", "referral", "research", "workshop"] as const;
export type Booking = {
  id: string;
  service: (typeof kinds)[number];
  display_name: string;
  lang: "fa" | "en";
  starts_at: string;
  state: "requested" | "confirmed" | "cancelled" | "declined";
  meeting: string | null;
  profiles?: { email: string };
};
export const hour = 3600000;
export const localeFor = (fa: boolean) =>
  fa ? "fa-IR-u-ca-persian" : "en-GB-u-ca-gregory";
export const zoneFor = (fa: boolean) => (fa ? "Asia/Tehran" : "Europe/Berlin");
export type Schedule = {
  start: number;
  end: number;
  days: number[];
  paused: boolean;
};
export const standard: Schedule = {
  start: 8,
  end: 21,
  days: [0, 1, 2, 3, 4, 5, 6],
  paused: false,
};
const parts = (fa: boolean) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: zoneFor(fa),
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  });
const clocks = [parts(false), parts(true)];
function wall(date: Date, fa: boolean) {
  const values = Object.fromEntries(
    clocks[Number(fa)]
      .formatToParts(date)
      .map((p) => [p.type, Number(p.value)]),
  );
  return {
    noon: Date.UTC(values.year, values.month - 1, values.day, 12),
    h: values.hour,
  };
}
const dayMs = 24 * hour;
// UTC noon represents a calendar day. Only actual slots represent instants for booking.
export function daysByMonth(fa: boolean, now = new Date()) {
  const today = wall(now, fa).noon;
  const month = new Intl.DateTimeFormat(localeFor(fa), {
    timeZone: zoneFor(fa),
    year: "numeric",
    month: "long",
  });
  const months = new Map<string, Date[]>();
  for (let n = 1; n <= 90; n++) {
    const date = new Date(today + n * dayMs),
      key = month.format(date);
    if (!months.has(key)) months.set(key, []);
    months.get(key)!.push(date);
  }
  return [...months.entries()];
}
export function localSlots(
  day: Date,
  fa: boolean,
  schedule: Schedule = standard,
) {
  if (schedule.paused || !schedule.days.includes(day.getUTCDay())) return [];
  // Keep the shared whole UTC hour grid, including Tehran's half-hour offset.
  return Array.from(
    { length: 32 },
    (_, i) => new Date(day.getTime() + (i - 17) * hour),
  ).filter((d) => {
    const v = wall(d, fa);
    return (
      v.noon === day.getTime() && v.h >= schedule.start && v.h < schedule.end
    );
  });
}
export function allowedSlot(
  date: Date,
  fa: boolean,
  schedule: Schedule = standard,
  now = new Date(),
) {
  const day = wall(date, fa).noon,
    today = wall(now, fa).noon;
  return (
    day > today &&
    day <= today + 90 * dayMs &&
    date.getTime() >= now.getTime() + hour &&
    localSlots(new Date(day), fa, schedule).some(
      (s) => s.getTime() === date.getTime(),
    )
  );
}
