"use client";
import { useState, useEffect, useRef } from "react";
import {
  Search,
  Globe,
  MessagesSquare,
  BookOpen,
  BrainCircuit,
  Menu,
  X,
  CalendarDays,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  UserRound,
  Library,
  GraduationCap,
  House,
  CircleUserRound,
  History,
} from "lucide-react";
import { clearKeys, db, messages, UI } from "@/lib/client";
import { Lang, Entry, Profile, Settings as Config } from "@/lib/types";
import Account from "./Account";
import Answer from "./Answer";
import Assistant from "./Assistant";
import Admin from "./Admin";
import { About, Topics, Topic, Research, ResearchLinks } from "./Education";
import { topics, localized } from "@/lib/education";
import BookingPage from "./Booking";
import Waves from "./Waves";
export default function Portal({
  l,
  admin = false,
}: {
  l: Lang;
  admin?: boolean;
}) {
  const isTopic = (v: string) => topics.some((t) => "topic-" + t.id === v);
  const [tab, T] = useState(admin ? "admin" : "home"),
    [p, P] = useState<Profile | null>(null),
    [settings, C] = useState<Config[]>([]),
    [busy, B] = useState(false),
    [msg, N] = useState(""),
    [q, Q] = useState(""),
    [rows, R] = useState<Entry[]>([]),
    [refresh, V] = useState(0),
    [limit, M] = useState(25),
    [ready, Y] = useState(false);
  const revisions = settings.find((s) => s.lang === l)?.site_config?.revisions;
  const copy = settings.find((s) => s.lang === l)?.site_config?.home;
  const d = {
    ...messages[l],
    ...copy,
    account: p ? (l === "fa" ? "پنل من" : "My dashboard") : messages[l].account,
  };
  const lock = useRef(false);
  useEffect(() => {
    if (!msg) return;
    const timeout = setTimeout(() => N(""), 6500);
    return () => clearTimeout(timeout);
  }, [msg]);
  async function run(f: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    B(true);
    N("");
    try {
      const r = await f();
      if (typeof r === "string") N(d[r as keyof typeof d] || "");
    } catch (e) {
      N(
        e instanceof Error && Object.hasOwn(d, e.message)
          ? d[e.message as keyof typeof d] || d.failed
          : d.failed,
      );
    } finally {
      lock.current = false;
      B(false);
    }
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (
      (!admin &&
        [
          "account",
          "history",
          "booking",
          "ask",
          "library",
          "qa",
          "faq",
          "article",
          "home",
          "about",
          "research",
          "search",
        ].includes(params.get("tab") || "")) ||
      (!admin && isTopic(params.get("tab") || ""))
    )
      T(params.get("tab")!);
    if (params.get("q")) Q(params.get("q")!.slice(0, 120));
    if (params.get("error")) {
      N(d.authLink);
      T("account");
    }
    if (!db) {
      Y(true);
      return;
    }
    const client = db;
    async function init() {
      const {
        data: { user },
      } = await client.auth.getUser();
      const settingsResult = await client.from("settings").select("*");
      if (settingsResult.error) N(d.databaseSetup);
      else C(settingsResult.data || []);
      if (user) {
        const profileResult = await client
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        if (profileResult.error || !profileResult.data) {
          N(d.databaseSetup);
          P(null);
          return;
        }
        const profile = profileResult.data as Profile;
        P(profile);
        if (!profile.consent_at) T("account");
        clearKeys(user.id);
      } else {
        P(null);
      }
    }
    const subscription = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        P(null);
        R([]);
        if (admin) location.replace("/" + l);
      }
    });
    init()
      .catch(() => N(d.failed))
      .finally(() => Y(true));
    return () => subscription.data.subscription.unsubscribe();
  }, [refresh]);
  const drawer = useRef<HTMLDialogElement>(null);
  function go(t: string) {
    drawer.current?.close();
    if (admin) {
      location.assign("/" + l + "?tab=" + t);
      return;
    }
    if (!p?.consent_at && ["ask", "history"].includes(t)) t = "account";
    T(t);
    M(25);
    R([]);
    N("");
    history.replaceState(
      null,
      "",
      "/" +
        l +
        "?tab=" +
        t +
        (t === "search" ? "&q=" + encodeURIComponent(q) : ""),
    );
    scrollTo(0, 0);
  }
  useEffect(() => {
    if (
      !db ||
      !ready ||
      !["library", "history", "qa", "article", "faq", "search"].includes(tab)
    )
      return;
    const client = db;
    let active = true;
    async function load() {
      if (tab === "history" && !p) return;
      let query = client
        .from("entries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (tab === "history") query = query.eq("owner", p!.id);
      else {
        query = query.eq("state", "published").eq("lang", l);
        if (tab !== "library") query = query.eq("kind", tab);
      }
      const { data, error } =
        tab === "search"
          ? await client.rpc("search_entries", { q, l })
          : await query;
      if (active) {
        if (error) N(d.databaseSetup);
        else R(data || []);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [tab, limit, ready, p, refresh, q]);
  const u: UI = {
    d,
    l,
    p,

    settings,
    go,
    refresh: () => V((v) => v + 1),
    busy,
    run,
  };
  const notice = settings.find((s) => s.lang === l)?.notice;
  const tabs = [
    "home",
    "library",
    "research",
    "booking",
    "ask",
    "history",
    "about",
    "account",
  ] as const;
  const icons = [
    House,
    Library,
    GraduationCap,
    CalendarDays,
    MessageCircle,
    History,
    UserRound,
    CircleUserRound,
  ];
  const home = tab === "home",
    fa = l === "fa",
    Arrow = fa ? ArrowLeft : ArrowRight;
  const logo = (
    <a className="brand" href={"/" + l}>
      <img width="66" height="66" src="/ef.png" alt="" />
      {d.name}
    </a>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand-group">
            <button
              className="menu-toggle"
              onClick={() => drawer.current?.showModal()}
              aria-label={d.menu}
              aria-haspopup="dialog"
            >
              <Menu />
            </button>
            {logo}
          </div>
          <div className="actions">
            <a
              className="language"
              href={
                "/" +
                (fa ? "en" : "fa") +
                (admin
                  ? "/admin"
                  : "?tab=" +
                    encodeURIComponent(tab) +
                    (tab === "search" ? "&q=" + encodeURIComponent(q) : ""))
              }
            >
              <Globe />
              {fa ? "English" : "فارسی"}
            </a>
            <button
              className="account-link"
              onClick={() => go("account")}
              aria-label={p ? d.account : d.login}
            >
              <CircleUserRound />
              <span>{p ? d.account : d.login}</span>
            </button>
            <button
              className="primary booking-link"
              onClick={() => go("booking")}
            >
              <CalendarDays />
              {d.booking}
            </button>
          </div>
        </div>
        <dialog
          ref={drawer}
          className="drawer"
          aria-label={d.menu}
          onClick={(e) => {
            if (e.target === drawer.current) drawer.current.close();
          }}
        >
          <div className="drawer-body">
            <div className="session-head">
              {logo}
              <button
                aria-label={d.close}
                onClick={() => drawer.current?.close()}
              >
                <X />
              </button>
            </div>
            <nav>
              {tabs.map((t, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={t}
                    aria-current={tab === t ? "page" : undefined}
                    onClick={() => go(t)}
                  >
                    <Icon />
                    {d[t]}
                  </button>
                );
              })}
              {p && p.role !== "user" && (
                <a href={"/" + l + "/admin"}>{d.admin}</a>
              )}
            </nav>
          </div>
        </dialog>
      </header>
      {!db && !home && <p className="text-center p-2 text-sm">{d.missing}</p>}
      {notice && <p className="text-center p-2">{notice}</p>}
      {(busy || msg) && (
        <div className="toast" role="status" onClick={() => N("")}>
          {busy ? d.busy : msg}
        </div>
      )}
      {home ? (
        <main>
          <section className="hero">
            <Waves />
            <div className="wrap gridhero">
              <a href={`/${l}?tab=about`} className="profile-portrait">
                <img
                  src="/ehsan-fesahat-teal.webp"
                  width={1122}
                  height={1402}
                  fetchPriority="high"
                  alt=""
                />
                <span>
                  <strong>{d.name}</strong>
                  <span>
                    {d.about} <Arrow size={17} />
                  </span>
                </span>
              </a>
              <div>
                <div className="tag">{d.tag}</div>
                <h1>
                  {d.hero} <em>{d.accent}</em>
                </h1>
                <p>{d.intro}</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    go(q.trim() ? "search" : "library");
                  }}
                  className="search"
                >
                  <Search />
                  <input
                    required={false}
                    type="search"
                    value={q}
                    maxLength={120}
                    onChange={(e) => Q(e.target.value)}
                    placeholder={d.placeholder}
                  />
                  <button className="primary">{d.search}</button>
                </form>
                <div className="hero-links">
                  <button onClick={() => go("ask")}>
                    <MessageCircle />
                    {d.ask}
                  </button>
                  <button onClick={() => go("research")}>
                    <GraduationCap />
                    {d.research}
                  </button>
                  <button className="mobile-book" onClick={() => go("booking")}>
                    <CalendarDays />
                    {d.booking}
                  </button>
                </div>
              </div>
            </div>
          </section>
          <section className="wrap featured">
            <div className="session-head">
              <h2>{d.topics}</h2>
              <button className="see-all" onClick={() => go("library")}>
                {d.moreTopics}
                <Arrow />
              </button>
            </div>
            <Topics
              revisions={revisions}
              l={l}
              limit={8}
              onSelect={(id) => go("topic-" + id)}
            />
            <div className="booking-strip">
              <div>
                <h2>
                  {fa ? "گفت‌وگو با دکتر فصاحت" : "Meet with Dr. Fesahat"}
                </h2>
                <p>
                  {fa
                    ? "برای مشاورهٔ آموزشی، راهنمایی انتخاب درمانگر یا همکاری پژوهشی زمان پیشنهاد دهید."
                    : "Suggest a time for educational guidance, therapist referrals or research collaboration."}
                </p>
              </div>
              <button className="primary" onClick={() => go("booking")}>
                <CalendarDays />
                {d.booking}
              </button>
            </div>
            <div className="tiles">
              {(["article", "qa", "faq", "research"] as const).map((t, i) => {
                const Icon = [
                  BrainCircuit,
                  BookOpen,
                  MessagesSquare,
                  GraduationCap,
                ][i];
                return (
                  <button key={t} className="tile" onClick={() => go(t)}>
                    <Icon />
                    {d[t]}
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      ) : (
        <main
          className={
            admin
              ? "workspace stack desk-page"
              : tab === "account" && p
                ? "workspace stack member-page"
                : "workspace stack"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3 toolbar">
            <h2>
              {isTopic(tab)
                ? revisions?.[tab.slice(6)]?.title ||
                  localized(
                    topics.find((t) => "topic-" + t.id === tab)!.title,
                    l,
                  )
                : Object.hasOwn(d, tab)
                  ? d[tab as keyof typeof d]
                  : d.home}
            </h2>
            {!admin && tab !== "ask" && tab !== "account" && (
              <button className="primary" onClick={() => go("ask")}>
                <MessageCircle />
                {d.ask}
              </button>
            )}
          </div>
          {tab === "about" ? (
            <About l={l} bio={copy?.bio} />
          ) : tab === "research" ? (
            <Research l={l} />
          ) : isTopic(tab) ? (
            <Topic
              revisions={revisions}
              l={l}
              id={tab.slice(6)}
              ask={() => go("ask")}
            />
          ) : !ready ? (
            d.busy
          ) : tab === "account" ||
            (!p && ["ask", "history", "admin"].includes(tab)) ? (
            <Account u={u} />
          ) : tab === "booking" ? (
            <BookingPage u={u} />
          ) : tab === "ask" ? (
            <Assistant u={u} />
          ) : admin && p ? (
            <Admin
              key={p.id + ":" + p.role + ":" + p.permissions.join()}
              u={u}
            />
          ) : (
            <>
              {tab === "search" && (
                <>
                  <strong>{q}</strong>
                  <Topics
                    revisions={revisions}
                    l={l}
                    query={q}
                    onSelect={(id) => go("topic-" + id)}
                  />
                  <ResearchLinks l={l} q={q} />
                </>
              )}
              {["article", "library", "qa", "faq"].includes(tab) && (
                <>
                  <Topics
                    revisions={revisions}
                    l={l}
                    onSelect={(id) => go("topic-" + id)}
                  />
                  <Research l={l} />
                </>
              )}
              {!rows.length &&
                !["article", "library", "qa", "faq", "search"].includes(
                  tab,
                ) && <p>{d.empty}</p>}
              {rows.map((r) => (
                <Answer u={u} key={r.id} row={r} />
              ))}
              {tab !== "search" && rows.length === limit && (
                <button onClick={() => M(limit + 25)}>{d.more}</button>
              )}
            </>
          )}
        </main>
      )}
      <footer className="wrap">
        <strong>{d.name}</strong>
        <small>{d.credit}</small>
        <button onClick={() => go("about")}>{d.about}</button>
      </footer>
    </>
  );
}
