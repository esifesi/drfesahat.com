"use client";
import { useState, useEffect, useRef } from "react";
import {
  Search,
  Globe,
  MessagesSquare,
  BookOpen,
  BrainCircuit,
  Sparkles,
  CircleUserRound,
  History,
} from "lucide-react";
import { db, messages, UI } from "@/lib/client";
import {
  Lang,
  Entry,
  Profile,
  Connection,
  models,
  Settings as Config,
} from "@/lib/types";
import Account from "./Account";
import Answer from "./Answer";
import Assistant, { Settings } from "./Assistant";
import Admin from "./Admin";
import { About, Topics, Topic, Research, ResearchLinks } from "./Education";
import { topics, localized } from "@/lib/education";
const initial: Connection = {
  key: "",
  provider: "openai",
  model: models.openai[0],
};
export default function Portal({
  l,
  admin = false,
}: {
  l: Lang;
  admin?: boolean;
}) {
  const d = messages[l];
  const isTopic = (v: string) => topics.some((t) => "topic-" + t.id === v);
  const [tab, T] = useState(admin ? "admin" : "home"),
    [p, P] = useState<Profile | null>(null),
    [auth, A] = useState(initial),
    [settings, C] = useState<Config[]>([]),
    [busy, B] = useState(false),
    [msg, N] = useState(""),
    [q, Q] = useState(""),
    [rows, R] = useState<Entry[]>([]),
    [refresh, V] = useState(0),
    [limit, M] = useState(25),
    [ready, Y] = useState(false);
  const lock = useRef(false);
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
          ? d[e.message as keyof typeof d]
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
          "settings",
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
        const k = "key:" + user.id;
        const value = sessionStorage.getItem(k) || localStorage.getItem(k);
        if (value) A(JSON.parse(value));
      } else {
        P(null);
        A(initial);
      }
    }
    init()
      .catch(() => N(d.failed))
      .finally(() => Y(true));
  }, [refresh]);
  function go(t: string) {
    if (admin) {
      location.assign("/" + l + "?tab=" + t);
      return;
    }
    if (!p?.consent_at && ["ask", "settings", "history"].includes(t))
      t = "account";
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
    auth,
    setAuth: A,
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
    "about",
    "history",
    "settings",
  ] as const;
  const home = tab === "home";
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href={"/" + l}>
            <img width="42" height="42" src="/icon.svg" alt="" />
            {d.name}
          </a>
          <nav>
            {tabs.map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                onClick={() => go(t)}
              >
                {d[t]}
              </button>
            ))}
            {p && p.role !== "user" && (
              <a href={"/" + l + "/admin"}>{d.admin}</a>
            )}
          </nav>
          <div className="flex gap-3 items-center">
            <a
              href={
                "/" +
                (l === "fa" ? "en" : "fa") +
                (admin
                  ? "/admin"
                  : "?tab=" +
                    encodeURIComponent(tab) +
                    (tab === "search" ? "&q=" + encodeURIComponent(q) : ""))
              }
            >
              <Globe />
              {l === "fa" ? "English" : "فارسی"}
            </a>
            <button
              className="primary"
              onClick={() => go("account")}
              aria-label={d.account}
            >
              <CircleUserRound />
              <span>{p ? d.account : d.login}</span>
            </button>
          </div>
        </div>
      </header>
      {!db && <p className="text-center p-2 text-sm">{d.missing}</p>}
      {notice && <p className="text-center p-2">{notice}</p>}
      {(busy || msg) && (
        <div className="toast" role="status" onClick={() => N("")}>
          {busy ? d.busy : msg}
        </div>
      )}
      {home ? (
        <main>
          <section className="hero">
            <div className="wrap gridhero">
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
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => go("ask")}>
                    <Sparkles />
                    {d.ask}
                  </button>
                  <button onClick={() => go("history")}>
                    <History />
                    {d.history}
                  </button>
                </div>
              </div>
              <img className="brain" src="/brain.png" alt="" />
            </div>
          </section>
          <section className="wrap py-10">
            <h2>{d.topics}</h2>
            <Topics l={l} onSelect={(id) => go("topic-" + id)} />
            <h2 className="mt-8">{d.library}</h2>
            <div className="tiles">
              {(["article", "qa", "faq", "settings"] as const).map((t, i) => {
                const Icon = [BrainCircuit, BookOpen, MessagesSquare, Sparkles][
                  i
                ];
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
        <main className="workspace stack">
          <div className="flex flex-wrap items-center justify-between gap-3 toolbar">
            <h2>
              {isTopic(tab)
                ? localized(
                    topics.find((t) => "topic-" + t.id === tab)!.title,
                    l,
                  )
                : Object.hasOwn(d, tab)
                  ? d[tab as keyof typeof d]
                  : d.home}
            </h2>
            <button className="primary" onClick={() => go("ask")}>
              <Sparkles />
              {d.ask}
            </button>
          </div>
          {tab === "about" ? (
            <About l={l} />
          ) : tab === "research" ? (
            <Research l={l} />
          ) : isTopic(tab) ? (
            <Topic l={l} id={tab.slice(6)} ask={() => go("ask")} />
          ) : !ready ? (
            d.busy
          ) : tab === "account" ||
            (!p && ["ask", "settings", "history", "admin"].includes(tab)) ? (
            <Account u={u} />
          ) : tab === "settings" ? (
            <Settings u={u} />
          ) : tab === "ask" ? (
            <Assistant u={u} />
          ) : admin && p ? (
            <Admin u={u} />
          ) : (
            <>
              {tab === "search" && (
                <>
                  <strong>{q}</strong>
                  <Topics
                    l={l}
                    query={q}
                    onSelect={(id) => go("topic-" + id)}
                  />
                  <ResearchLinks l={l} q={q} />
                </>
              )}
              {["article", "library", "qa", "faq"].includes(tab) && (
                <>
                  <Topics l={l} onSelect={(id) => go("topic-" + id)} />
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
        <p>{d.degree}</p>
        <small>{d.privacy}</small>
        <button onClick={() => go("about")}>{d.about}</button>
      </footer>
    </>
  );
}
