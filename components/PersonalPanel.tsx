import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  MessageCircle,
  MessagesSquare,
  Settings,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Clock3,
  CheckCircle2,
  Video,
  ChevronDown,
} from "lucide-react";
import { db, api, type UI } from "@/lib/client";
import type { Entry } from "@/lib/types";
import { zoneFor, localeFor, type Booking } from "@/lib/calendar";
import { Sessions } from "./Booking";
import Answer from "./Answer";

type View = "overview" | "sessions" | "questions" | "settings";
type Summary = {
  next: Booking | null;
  confirmed: number;
  requested: number;
  answered: number;
  pending: number;
  latest: Entry[];
};
const labels = {
  fa: {
    overview: "نمای کلی",
    sessions: "نوبت‌های من",
    questions: "پرسش‌ها و پاسخ‌ها",
    settings: "تنظیمات حساب",
    welcome: "خوش آمدید",
    next: "جلسهٔ بعدی",
    confirmed: "نوبت تأییدشده",
    requested: "درخواست نوبت",
    answered: "پاسخ دریافت‌شده",
    pending: "منتظر پاسخ",
    empty: "هنوز جلسهٔ تأییدشده‌ای ندارید.",
    first: "هنوز پرسشی ثبت نکرده‌اید.",
    ask: "طرح پرسش",
    book: "درخواست نوبت",
    recent: "آخرین پرسش‌ها",
    all: "مشاهده همه",
    reload: "به‌روزرسانی",
    join: "ورود به جلسه",
    voice: "پرسش صوتی",
    consent: "برای استفاده از نوبت‌دهی و پرسش‌های خصوصی رضایت خود را ثبت کنید.",
    failed: "اطلاعات پنل دریافت نشد.",
    retry: "تلاش دوباره",
    view: "مشاهده نوبت‌ها",
    intro:
      "برای شروع می‌توانید پرسش خود را بنویسید یا یک جلسهٔ آنلاین درخواست کنید.",
  },
  en: {
    overview: "Overview",
    sessions: "My appointments",
    questions: "My questions",
    settings: "Account settings",
    welcome: "Welcome",
    next: "Next session",
    confirmed: "Confirmed sessions",
    requested: "Pending bookings",
    answered: "Answered",
    pending: "Awaiting a reply",
    empty: "No confirmed sessions yet.",
    first: "You haven’t asked a question yet.",
    ask: "Ask a question",
    book: "Request a session",
    recent: "Recent questions",
    all: "View all",
    reload: "Refresh",
    join: "Join session",
    voice: "Voice question",
    consent:
      "Review and accept the following to use bookings and private questions.",
    failed: "Could not load your dashboard.",
    retry: "Try again",
    view: "View appointments",
    intro: "Start by asking a question or requesting an online session.",
  },
};
export default function PersonalPanel({
  u,
  settings,
  leave,
}: {
  u: UI;
  settings: React.ReactNode;
  leave: () => Promise<void>;
}) {
  const { p, l, d } = u,
    t = labels[l],
    fa = l === "fa",
    zone = zoneFor(fa);
  const [view, setView] = useState<View>(() =>
    new URLSearchParams(location.search).get("view") === "settings"
      ? "settings"
      : "overview",
  );
  const [revision, reload] = useState(0),
    [data, setData] = useState<Summary | null>(null),
    [failed, fail] = useState(false);
  const owner = p!.id,
    consented = !!p!.consent_at;
  const [limit, more] = useState(10),
    [state, filter] = useState("all");
  const name = p!.name?.trim() || p!.email.split("@")[0];
  const format = (date: string) =>
    new Date(date).toLocaleString(localeFor(fa), {
      timeZone: zone,
      dateStyle: "medium",
      timeStyle: "short",
    });
  const change = (v: View) => {
    setView(v);
    more(10);
    filter("all");
    history.replaceState(
      null,
      "",
      "/" + l + "?tab=account" + (v === "settings" ? "&view=settings" : ""),
    );
    scrollTo(0, 0);
  };
  useEffect(() => {
    if (!consented || !db || view === "settings" || view === "sessions") return;
    let active = true;
    const client = db;
    setData(null);
    fail(false);
    const now = Date.now();
    const questions = () =>
      client
        .from("entries")
        .select("*", { count: "exact" })
        .eq("owner", owner)
        .in("kind", ["private", "ai"]);
    const count = (key: string) =>
      client
        .from("entries")
        .select("id", { count: "exact", head: true })
        .eq("owner", owner)
        .in("kind", ["private", "ai"])
        .eq("state", key)
        .throwOnError();
    const bookings = (key: string) =>
      client
        .from("appointments")
        .select("id,display_name,starts_at,state,meeting,service,lang", {
          count: "exact",
        })
        .eq("owner", owner)
        .eq("state", key)
        .gt(
          "starts_at",
          new Date(now - (key === "confirmed" ? 3600000 : 0)).toISOString(),
        )
        .order("starts_at")
        .limit(1)
        .throwOnError();
    let q = questions();
    if (view === "questions" && state !== "all") q = q.eq("state", state);
    Promise.all([
      bookings("confirmed"),
      bookings("requested"),
      count("answered"),
      count("pending"),
      q
        .order("created_at", { ascending: false })
        .order("id")
        .limit(view === "questions" ? limit + 1 : 3)
        .throwOnError(),
    ])
      .then(([a, b, c, e, f]) => {
        if (active)
          setData({
            next: a.data[0] ?? null,
            confirmed: a.count ?? 0,
            requested: b.count ?? 0,
            answered: c.count ?? 0,
            pending: e.count ?? 0,
            latest: f.data,
          });
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [owner, consented, revision, view, state, limit]);
  const tabs = [
    ["overview", LayoutDashboard],
    ["sessions", CalendarDays],
    ["questions", MessagesSquare],
    ["settings", Settings],
  ] as const;
  const cards = [
    ["confirmed", CalendarDays],
    ["requested", Clock3],
    ["answered", CheckCircle2],
    ["pending", MessageCircle],
  ] as const;
  const next = data?.next,
    overview = view === "overview";
  const book = (
    <button className="primary" onClick={() => u.go("booking")}>
      <CalendarPlus size={18} />
      {t.book}
    </button>
  );
  const ask = (
    <button onClick={() => u.go("ask")}>
      <MessageCircle size={18} />
      {t.ask}
    </button>
  );
  return (
    <section className="personal stack">
      <div className="member-banner">
        <span className="member-avatar" aria-hidden="true">
          {Array.from(name)[0]?.toUpperCase()}
        </span>
        <div>
          <h2>
            {t.welcome}
            {fa ? "، " : ", "}
            <bdi>{name}</bdi>
          </h2>
          <small dir="ltr">{p!.email}</small>
        </div>
        <button onClick={() => u.run(leave)} disabled={u.busy}>
          <LogOut size={17} />
          {d.logout}
        </button>
      </div>
      <div className="member-tabs">
        {tabs.map(([k, Icon]) => (
          <button
            key={k}
            aria-pressed={view === k}
            disabled={!consented && (k === "sessions" || k === "questions")}
            onClick={() => change(k)}
          >
            <Icon size={18} />
            {t[k]}
          </button>
        ))}
      </div>
      {!consented && (
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            u.run(async () => {
              await api({ op: "consent", accept: true });
              u.refresh();
              return "done";
            });
          }}
        >
          <strong>{t.consent}</strong>
          <label>
            <input required type="checkbox" /> {d.consent}
          </label>
          <button className="primary" disabled={u.busy}>
            {d.save}
          </button>
        </form>
      )}
      {view === "settings" ? (
        settings
      ) : !consented ? null : view === "sessions" ? (
        <>
          {book}
          <Sessions u={u} />
        </>
      ) : (
        <>
          <div className="session-head">
            <h3>{t[view]}</h3>
            <button aria-label={t.reload} onClick={() => reload((v) => v + 1)}>
              <RefreshCw size={17} />
              {t.reload}
            </button>
          </div>
          {failed ? (
            <div role="alert" className="panel stack">
              {t.failed}
              <button onClick={() => reload((v) => v + 1)}>{t.retry}</button>
            </div>
          ) : !data ? (
            <p role="status">{d.busy}</p>
          ) : (
            <>
              {overview ? (
                <>
                  <div className="member-metrics">
                    {cards.map(([k, Icon], i) => (
                      <button
                        key={k}
                        onClick={() => {
                          change(i < 2 ? "sessions" : "questions");
                          if (i >= 2) filter(k);
                        }}
                      >
                        <Icon size={22} />
                        <strong>{data[k].toLocaleString(l)}</strong>
                        <span>{t[k]}</span>
                      </button>
                    ))}
                  </div>
                  <div className="panel member-next">
                    <div>
                      <h3>{t.next}</h3>
                      {next ? (
                        <>
                          <strong>
                            {format(next.starts_at)} · <bdi>{zone}</bdi>
                          </strong>
                          <p>
                            {next.display_name} ·{" "}
                            {next.lang === "fa" ? "فارسی" : "English"}
                          </p>
                        </>
                      ) : (
                        <p>
                          {data.requested
                            ? fa
                              ? "درخواست شما در انتظار تأیید است."
                              : "Your request is awaiting confirmation."
                            : t.empty}
                        </p>
                      )}
                    </div>
                    <div className="member-buttons">
                      {next?.meeting && (
                        <a
                          className="btn primary"
                          href={next.meeting}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Video />
                          {t.join}
                        </a>
                      )}
                      {next || data.requested > 0 ? (
                        <button onClick={() => change("sessions")}>
                          {t.view}
                        </button>
                      ) : (
                        book
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="member-buttons">
                  {["all", "answered", "pending"].map((k) => (
                    <button
                      key={k}
                      aria-pressed={state === k}
                      onClick={() => {
                        filter(k);
                        more(10);
                      }}
                    >
                      {k === "all"
                        ? t.all
                        : k === "pending"
                          ? t.pending
                          : t.answered}
                    </button>
                  ))}
                  {ask}
                </div>
              )}
              <div className="panel stack">
                {overview && (
                  <div className="session-head">
                    <h3>{t.recent}</h3>
                    <button onClick={() => change("questions")}>{t.all}</button>
                  </div>
                )}
                {!data.latest.length && (
                  <p>{!overview && state !== "all" ? d.empty : t.first}</p>
                )}
                {data.latest.slice(0, overview ? 3 : limit).map((r) => (
                  <details className="member-row" key={r.id}>
                    <summary>
                      <ChevronDown size={17} />
                      <span>
                        <strong dir="auto">{r.question || t.voice}</strong>
                        <small>{format(r.created_at)}</small>
                      </span>
                      <b data-pending={r.state === "pending"}>
                        {r.state === "pending" ? t.pending : t.answered}
                      </b>
                    </summary>
                    <Answer row={r} u={u} />
                  </details>
                ))}
                {!overview && data.latest.length > limit && (
                  <button onClick={() => more((v) => v + 10)}>{d.more}</button>
                )}
                {overview && (
                  <div className="member-buttons">
                    {ask}
                    {(next || data.requested > 0) && book}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
