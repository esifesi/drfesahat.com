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
export function daysByMonth(fa: boolean, now = new Date()) {
  const locale = localeFor(fa);
  const month = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  });
  const months = new Map<string, Date[]>();
  for (let n = 1; n <= 90; n++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + n,
      12,
    );
    const key = month.format(date);
    if (!months.has(key)) months.set(key, []);
    months.get(key)!.push(date);
  }
  return [...months.entries()];
}
export function localSlots(day: Date) {
  const midnight = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
  ).getTime();
  const start = Math.ceil(midnight / hour) * hour;
  return Array.from(
    { length: 25 },
    (_, i) => new Date(start + i * hour),
  ).filter(
    (d) =>
      d.toDateString() === day.toDateString() &&
      d.getHours() >= 8 &&
      d.getHours() < 21,
  );
}
