import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Video,
  GraduationCap,
  HeartHandshake,
  Presentation,
  Microscope,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { api, type UI } from "@/lib/client";
import {
  daysByMonth,
  localSlots,
  zoneFor,
  standard,
  localeFor,
  kinds,
  type Booking,
} from "@/lib/calendar";
const serviceIcons = [GraduationCap, HeartHandshake, Microscope, Presentation];
const text = {
  fa: {
    education: "مشاورهٔ آموزشی",
    referral: "راهنمایی برای تراپی",
    research: "همکاری پژوهشی",
    workshop: "کارگاه و سخنرانی",
    details: [
      "پرسش‌های علمی خود را مطرح کنید و برای یادگیری یا ادامهٔ پژوهش مسیر مشخصی پیدا کنید.",
      "دربارهٔ انتخاب درمانگر و مسیر مراجعه به متخصص دارای مجوز گفت‌وگو کنید. این جلسه روان‌درمانی نیست.",
      "ایدهٔ پژوهش، روش مطالعه و امکان همکاری دانشگاهی را بررسی کنید.",
      "برای یک برنامهٔ آموزشی، دربارهٔ مخاطبان، موضوع و شیوهٔ برگزاری هماهنگ کنید.",
    ],
    requested: "در انتظار تأیید",
    confirmed: "تأیید شده",
    declined: "پذیرفته نشد",
    cancelled: "لغو شده",
    title: "درخواست جلسهٔ آنلاین",
    intro:
      "زمان دلخواهتان را پیشنهاد دهید. پس از تأیید، لینک ورود را در «نوبت‌های من» می‌بینید.",
    sessions: "نوبت‌های من",
    manage: "مدیریت نوبت‌ها",
    none: "هنوز نوبتی ثبت نشده است.",
    empty: "درخواست یا جلسهٔ پیش‌رو ندارید.",
    day: "روز پیشنهادی (شمسی)",
    time: "زمان شروع به وقت تهران",
    cancel: "لغو درخواست یا نوبت",
    confirm: "تأیید و ارسال لینک",
    decline: "رد درخواست",
    join: "ورود به جلسه",
    submit: "ثبت درخواست نوبت",
    secure: "این فرم برای امور فوری مناسب نیست. اطلاعات پزشکی وارد نکنید.",
    agree:
      "با ثبت نام نمایشی، نوع جلسه و زمان انتخابی برای هماهنگی با مدیر سایت موافقم.",
    sign: "برای ثبت درخواست، وارد حساب خود شوید.",
    hour: "۶۰ دقیقه",
    online: "تماس تصویری",
    prev: "قبلی",
    next: "بعدی",
    link: "لینک جلسه در Google Meet، Zoom یا Teams",
    sent: "درخواست ثبت شد. زمان جلسه پس از تأیید مدیر قطعی می‌شود.",
    sure: "این تغییر ثبت شود؟",
    reload: "به‌روزرسانی",
    load: "در حال دریافت نوبت‌ها…",
    error: "دریافت نوبت‌ها ممکن نشد.",
    choose: "نوع جلسه",
    language: "زبان جلسه",
    contact: "ایمیل حساب",
    bad: "یک نشانی معتبر HTTPS برای Google Meet، Zoom یا Teams وارد کنید.",
  },
  en: {
    education: "Educational consultation",
    referral: "Therapy guidance",
    research: "Research collaboration",
    workshop: "Workshops and talks",
    details: [
      "Bring a scientific question and plan your next steps in learning or research.",
      "Discuss how to find a licensed therapist and prepare for a referral. This meeting does not provide therapy.",
      "Discuss a research idea, study methods and opportunities for academic collaboration.",
      "Plan a session around the audience, learning goals and format of your event.",
    ],
    requested: "Awaiting approval",
    confirmed: "Confirmed",
    declined: "Declined",
    cancelled: "Cancelled",
    title: "Request an online meeting",
    intro:
      "Suggest a time. Once approved, your private meeting link will appear under My appointments.",
    sessions: "My appointments",
    manage: "Manage appointments",
    none: "No appointments yet.",
    empty: "No upcoming meetings or requests.",
    day: "Preferred day (Gregorian)",
    time: "Start time in Berlin",
    cancel: "Cancel request or meeting",
    confirm: "Confirm and share link",
    decline: "Decline request",
    join: "Join meeting",
    submit: "Request appointment",
    secure: "This form is not for emergencies. Leave out medical details.",
    agree:
      "I agree to share my display name, session type and time with the administrator to arrange this appointment.",
    sign: "Sign in to request an appointment.",
    hour: "60 minutes",
    online: "Video call",
    prev: "Previous",
    next: "Next",
    link: "Google Meet, Zoom or Teams link",
    sent: "Request received. Your time is pending approval.",
    sure: "Apply this change?",
    reload: "Refresh",
    load: "Loading appointments…",
    error: "Could not load appointments.",
    choose: "Meeting type",
    language: "Meeting language",
    contact: "Account email",
    bad: "Enter a valid HTTPS link for Google Meet, Zoom or Teams.",
  },
};
export function Sessions({
  u,
  admin = false,
  revision = 0,
  initial = "upcoming",
}: {
  u: UI;
  admin?: boolean;
  revision?: number;
  initial?: string;
}) {
  const { l, d } = u,
    t = text[l];
  const [scope, scopeSet] = useState(initial),
    [service, serviceSet] = useState("all");
  const [items, set] = useState<Booking[]>([]),
    [next, more] = useState(false),
    [page, P] = useState(0),
    [count, C] = useState(0),
    [status, S] = useState(t.load);
  useEffect(() => {
    let active = true;
    S(t.load);
    api({ op: "list", admin, page, scope, service }, "booking")
      .then((r) => {
        if (active) {
          set(r.items);
          more(r.more);
          S("");
        }
      })
      .catch((e) => {
        if (active) S(e.message === "bookingSetup" ? d.bookingSetup : t.error);
      });
    return () => {
      active = false;
    };
  }, [page, count, revision, admin, l, scope, service]);
  const edit = (b: Booking, op: string, meeting?: string) => {
    if (op !== "confirm" && !window.confirm(t.sure)) return;
    u.run(async () => {
      try {
        await api({ id: b.id, op, meeting, admin }, "booking");
      } catch (e) {
        if (e instanceof Error && e.message === "invalid")
          throw Error("badMeeting");
        throw e;
      }
      P(0);
      C((x) => x + 1);
      return "done";
    });
  };
  return (
    <section className="panel stack" id="my-sessions">
      <div className="session-head">
        <h3>{admin ? t.manage : t.sessions}</h3>
        <button aria-label={t.reload} onClick={() => C((c) => c + 1)}>
          <RefreshCw />
        </button>
      </div>
      {admin && (
        <div className="desk-filters">
          <select
            aria-label={t.manage}
            value={scope}
            onChange={(e) => {
              scopeSet(e.target.value);
              P(0);
            }}
          >
            <option value="upcoming">
              {l === "fa" ? "نوبت‌های پیش رو" : "Upcoming"}
            </option>
            {(["requested", "confirmed", "cancelled", "declined"] as const).map(
              (x) => (
                <option key={x} value={x}>
                  {t[x]}
                </option>
              ),
            )}
            <option value="past">{l === "fa" ? "زمان گذشته" : "Past"}</option>
            <option value="all">
              {l === "fa" ? "همه نوبت‌ها" : "All appointments"}
            </option>
          </select>
          <select
            aria-label={t.choose}
            value={service}
            onChange={(e) => {
              serviceSet(e.target.value);
              P(0);
            }}
          >
            <option value="all">
              {l === "fa" ? "همه خدمات" : "All services"}
            </option>
            {kinds.map((k) => (
              <option key={k} value={k}>
                {t[k]}
              </option>
            ))}
          </select>
        </div>
      )}
      {status ? (
        <p role="status">{status}</p>
      ) : items.length === 0 ? (
        <p>
          {admin
            ? l === "fa"
              ? "موردی پیدا نشد."
              : "No matching appointments."
            : t.none}
        </p>
      ) : (
        items.map((b) => {
          const date = new Date(b.starts_at),
            future = date.getTime() > Date.now();
          return (
            <article className="session-row stack" key={b.id}>
              <div className="session-head">
                <strong>{t[b.service]}</strong>
                <span className={"state " + b.state}>{t[b.state]}</span>
              </div>
              <div>
                {date.toLocaleString(localeFor(l === "fa"), {
                  timeZone: zoneFor(l === "fa"),
                  dateStyle: "full",
                  timeStyle: "short",
                })}{" "}
                · <bdi>{zoneFor(l === "fa")}</bdi>
              </div>
              <div>
                <bdi>{b.display_name}</bdi> ·{" "}
                {b.lang === "fa" ? "فارسی" : "English"}{" "}
                {admin && <bdi> · {b.profiles?.email}</bdi>}
              </div>
              {b.meeting &&
                b.state === "confirmed" &&
                date.getTime() + 3600000 > Date.now() && (
                  <a
                    className="btn primary"
                    href={b.meeting}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Video />
                    {t.join}
                  </a>
                )}
              {admin &&
                (b.state === "requested" || b.state === "confirmed") &&
                future && (
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      edit(
                        b,
                        b.state === "confirmed" ? "relink" : "confirm",
                        String(
                          new FormData(e.currentTarget).get("meeting"),
                        ).trim(),
                      );
                    }}
                  >
                    <label>
                      {t.link}
                      <input
                        type="url"
                        required
                        name="meeting"
                        defaultValue={b.meeting || ""}
                        dir="ltr"
                        maxLength={500}
                        placeholder="https://meet.google.com/…"
                      />
                    </label>
                    <div className="session-head">
                      <button disabled={u.busy} className="primary">
                        {b.state === "confirmed"
                          ? l === "fa"
                            ? "تغییر لینک جلسه"
                            : "Update meeting link"
                          : t.confirm}
                      </button>
                      <button
                        type="button"
                        className="danger"
                        hidden={b.state !== "requested"}
                        disabled={u.busy}
                        onClick={() => edit(b, "decline")}
                      >
                        {t.decline}
                      </button>
                    </div>
                  </form>
                )}
              {future &&
                (b.state === "confirmed" ||
                  (!admin && b.state === "requested")) && (
                  <button
                    disabled={u.busy}
                    className="danger"
                    onClick={() => edit(b, "cancel")}
                  >
                    {t.cancel}
                  </button>
                )}
            </article>
          );
        })
      )}
      {!status && (next || page > 0) && (
        <div className="session-head">
          <button disabled={!page} onClick={() => P(page - 1)}>
            {t.prev}
          </button>
          <button disabled={!next} onClick={() => P(page + 1)}>
            {t.next}
          </button>
        </div>
      )}
    </section>
  );
}
export default function BookingPage({ u }: { u: UI }) {
  const { l, p, d } = u,
    fa = l === "fa",
    t = text[l],
    locale = localeFor(fa);
  const [kind, K] = useState<Booking["service"]>("education"),
    [lang, L] = useState(l),
    [index, I] = useState(0),
    [selected, D] = useState(0),
    [hour, H] = useState(""),
    [revision, R] = useState(0);
  const [months] = useState(() => daysByMonth(fa));
  const [month, days] = months[index];
  const date = days.find((day) => day.getTime() === selected);
  const weeks = fa
    ? ["ش", "ی", "د", "س", "چ", "پ", "ج"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const schedule =
    u.settings.find((x) => x.lang === l)?.site_config?.schedule ?? standard;
  const slots = date ? localSlots(date, fa, schedule) : [];
  const zone = zoneFor(l === "fa");
  const change = (x: number) => {
    I(x);
    D(0);
    H("");
  };
  const prev = fa ? <ChevronRight /> : <ChevronLeft />,
    next = fa ? <ChevronLeft /> : <ChevronRight />;
  return (
    <>
      <section className="panel stack booking">
        <h3>{t.title}</h3>
        <p>{t.intro}</p>
        <div className="facts">
          <Video />
          {t.online}
          <Clock />
          {t.hour}
          <CalendarDays />
          <bdi>{zone}</bdi>
        </div>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (!p || !hour) return;
            const data = new FormData(form);
            u.run(async () => {
              await api(
                {
                  op: "request",
                  display_name: data.get("display_name"),
                  starts_at: hour,
                  calendar: l,
                  service: kind,
                  lang,
                  consent: data.get("consent") === "on",
                },
                "booking",
              );
              H("");
              D(0);
              R((n) => n + 1);
              (form.elements.namedItem("consent") as HTMLInputElement).checked =
                false;
              document
                .getElementById("my-sessions")
                ?.scrollIntoView({ block: "start" });
              return "booked";
            });
          }}
        >
          <fieldset>
            <legend>{t.choose}</legend>
            <div className="service-grid">
              {kinds.map((key, i) => {
                const Icon = serviceIcons[i];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={kind === key}
                    onClick={() => K(key)}
                  >
                    <Icon />
                    {t[key]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <p className="session-desc">{t.details[kinds.indexOf(kind)]}</p>
          <div className="schedule">
            <fieldset>
              <legend>{t.day}</legend>
              <div className="session-head month">
                <button
                  type="button"
                  disabled={!index}
                  aria-label={t.prev}
                  onClick={() => change(index - 1)}
                >
                  {prev}
                </button>
                <strong aria-live="polite">{month}</strong>
                <button
                  type="button"
                  disabled={index === months.length - 1}
                  aria-label={t.next}
                  onClick={() => change(index + 1)}
                >
                  {next}
                </button>
              </div>
              {schedule.paused && (
                <p role="status">
                  {fa
                    ? "پذیرش نوبت جدید فعلاً متوقف است."
                    : "New requests are paused."}
                </p>
              )}
              <div className="week">
                {weeks.map((w) => (
                  <small key={w}>{w}</small>
                ))}
                {days.map((day, i) => (
                  <button
                    type="button"
                    key={day.getTime()}
                    disabled={
                      schedule.paused ||
                      !schedule.days.includes(day.getUTCDay())
                    }
                    style={
                      i === 0
                        ? {
                            gridColumnStart:
                              1 + ((day.getUTCDay() + (fa ? 1 : 6)) % 7),
                          }
                        : undefined
                    }
                    aria-label={day.toLocaleDateString(locale, {
                      timeZone: zone,
                      dateStyle: "full",
                    })}
                    aria-pressed={selected === day.getTime()}
                    onClick={() => {
                      D(day.getTime());
                      H("");
                    }}
                  >
                    {day.toLocaleDateString(locale, {
                      timeZone: zone,
                      day: "numeric",
                    })}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>{t.time}</legend>
              {!date ? (
                <p>
                  {fa ? "ابتدا یک روز انتخاب کنید." : "Select a day first."}
                </p>
              ) : (
                <div className="hours">
                  {slots.map((s) => (
                    <button
                      type="button"
                      key={s.toISOString()}
                      aria-pressed={hour === s.toISOString()}
                      onClick={() => H(s.toISOString())}
                    >
                      {s.toLocaleTimeString(locale, {
                        timeZone: zone,
                        hour: "2-digit",
                        minute: "2-digit",
                        hourCycle: "h23",
                      })}
                    </button>
                  ))}
                </div>
              )}
            </fieldset>
          </div>
          {hour && (
            <strong>
              {new Date(hour).toLocaleString(locale, {
                timeZone: zone,
                dateStyle: "full",
                timeStyle: "short",
              })}{" "}
              · <bdi>{zone}</bdi>
            </strong>
          )}
          {!p ? (
            <>
              <p>{t.sign}</p>
              <button
                className="primary"
                type="button"
                onClick={() => {
                  sessionStorage.setItem("after-login", "booking");
                  u.go("account");
                }}
              >
                {d.login} / {d.signup}
              </button>
            </>
          ) : (
            <>
              <div className="service-grid">
                <label>
                  {d.fullName}
                  <input
                    dir="auto"
                    required
                    minLength={2}
                    maxLength={100}
                    name="display_name"
                    autoComplete="name"
                    defaultValue={p.name}
                  />
                </label>
                <label>
                  {t.language}
                  <select
                    value={lang}
                    onChange={(e) => L(e.target.value as typeof lang)}
                  >
                    <option value="fa">فارسی</option>
                    <option value="en">English</option>
                  </select>
                </label>
              </div>
              <small>
                {t.contact} · <bdi>{p.email}</bdi>
              </small>
              <label>
                <input type="checkbox" required name="consent" /> {t.agree}
              </label>
              <button className="primary" disabled={!hour || u.busy}>
                {t.submit}
              </button>
            </>
          )}
          <small>{t.secure}</small>
        </form>
      </section>
      {p && <Sessions key={revision} u={u} />}
    </>
  );
}
