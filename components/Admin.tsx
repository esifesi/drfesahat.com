import {
  LayoutDashboard,
  CalendarDays,
  Inbox,
  BookOpen,
  Users,
  Settings2,
  FileText,
  History,
  RefreshCw,
} from "lucide-react";
import SiteEditor from "./SiteEditor";
import { localeFor, zoneFor } from "@/lib/calendar";
import { Sessions } from "./Booking";
import { useEffect, useState } from "react";
import { UI, api, db } from "@/lib/client";
import { permissions, Entry, Profile, Settings } from "@/lib/types";
import { Playback } from "./Answer";
function Role({
  u,
  row,
  save,
}: {
  u: UI;
  row: Profile;
  save: (v: object) => void;
}) {
  const [role, R] = useState(row.role),
    [perms, P] = useState(row.permissions);
  return (
    <div className="panel stack">
      <strong>
        <bdi>{row.name}</bdi> · <bdi>{row.email}</bdi>
      </strong>
      <small>{u.d[row.role]}</small>
      {row.role === "super_admin" ? (
        u.d.super_admin
      ) : (
        <>
          <select
            value={role}
            onChange={(e) => R(e.target.value as Profile["role"])}
          >
            <option value="user">{u.d.user}</option>
            <option value="staff">{u.d.staff}</option>
          </select>
          {role === "staff" &&
            permissions.map((p) => (
              <label key={p}>
                <input
                  type="checkbox"
                  checked={perms.includes(p)}
                  onChange={(e) =>
                    P(
                      e.target.checked
                        ? [...perms, p]
                        : perms.filter((i) => i !== p),
                    )
                  }
                />{" "}
                {u.d[p]}
              </label>
            ))}
          <button
            onClick={() =>
              window.confirm(
                (u.l === "fa"
                  ? "تغییر دسترسی این حساب؟ "
                  : "Change access for ") + row.email,
              ) && save({ op: "role", role, id: row.id, permissions: perms })
            }
          >
            {u.d.save}
          </button>
        </>
      )}
    </div>
  );
}
type Draft = { entry: string; body: string; submitted: boolean };
type Log = {
  id: number;
  actor: string;
  target: string;
  action: string;
  created_at: string;
};
export default function Admin({ u }: { u: UI }) {
  const { d, p, l, run } = u,
    root = p?.role === "super_admin";
  const can = (v: string) =>
    root || (p?.role === "staff" && p.permissions.includes(v));
  const tabs = (
    [
      "overview",
      "inbox",
      "appointments",
      "knowledge",
      "users",
      "site",
      "legal",
      "audit",
    ] as const
  ).filter((t) => can(t));
  const [tab, B] = useState(tabs[0]),
    [rows, R] = useState<Entry[]>([]),
    [profiles, P] = useState<Profile[]>([]),
    [logs, L] = useState<Log[]>([]),
    [drafts, D] = useState<Draft[]>([]),
    [stats, S] = useState<number[]>([]),
    [email, E] = useState(""),
    [limit, M] = useState(40);
  const blank = { kind: "faq", question: "", answer: "", lang: l } as Entry;
  const [item, I] = useState(blank);
  const [config, C] = useState<Settings>(
    u.settings.find((s) => s.lang === l) || {
      lang: l,
      brand: "",
      notice: "",
      disclaimer: "",
    },
  );

  const fa = l === "fa",
    fmt = (date: string) =>
      new Date(date).toLocaleString(localeFor(fa), {
        timeZone: zoneFor(fa),
        dateStyle: "medium",
        timeStyle: "short",
      });
  const names = {
    ...d,
    overview: fa ? "نمای کلی" : "Overview",
    site: fa ? "سایت و پذیرش" : "Site & hours",
  };
  const icons = {
    overview: LayoutDashboard,
    inbox: Inbox,
    appointments: CalendarDays,
    knowledge: BookOpen,
    users: Users,
    site: Settings2,
    legal: FileText,
    audit: History,
  };
  const [q, Q] = useState(""),
    [query, search] = useState(""),
    [filter, F] = useState(""),
    [version, V] = useState(0),
    [more, More] = useState(false),
    [loading, Loading] = useState(false),
    [error, ErrorSet] = useState(false);
  const filterOptions =
    tab === "users"
      ? ["user", "staff", "super_admin"]
      : tab === "knowledge"
        ? ["draft", "review", "published"]
        : tab === "inbox"
          ? ["pending", "answered"]
          : [];
  const open = (t: typeof tab, mode = "") => {
    R([]);
    P([]);
    D([]);
    L([]);
    B(t);
    F(mode);
    Q("");
    search("");
    M(40);
    More(false);
  };
  const refresh = () => V((x) => x + 1);
  useEffect(() => {
    let active = true;
    if (root && tab === "overview")
      api({ op: "stats" })
        .then((s) => {
          if (active) S(s);
        })
        .catch(() => {
          if (active) S([]);
        });
    return () => {
      active = false;
    };
  }, [version, root, tab]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!db || !["users", "audit", "inbox", "knowledge"].includes(tab))
        return;
      const term = query.trim().replace(/[%_]/g, " ").trim();
      const page = Math.floor(limit / 40) - 1;
      let request = db
        .from(
          tab === "users" ? "profiles" : tab === "audit" ? "audit" : "entries",
        )
        .select("*");
      if (tab === "users") {
        if (filter) request = request.eq("role", filter);
        if (term) {
          const safe = term.replace(/[^\p{L}\p{N}@.+ _-]/gu, "").trim();
          if (safe)
            request = request.or(
              'email.ilike."%' + safe + '%",name.ilike."%' + safe + '%"',
            );
          else request = request.ilike("email", "%" + term + "%");
        }
      }
      if (tab === "audit" && term)
        request = request.ilike("action", "%" + term + "%");
      if (tab === "knowledge") {
        request = request.is("owner", null).eq("lang", l);
        if (filter) request = request.eq("state", filter);
      }
      if (tab === "inbox")
        request = request
          .eq("kind", "private")
          .eq("state", filter || "pending");
      if (term && (tab === "inbox" || tab === "knowledge"))
        request = request.ilike("question", "%" + term + "%");
      const data = (
        await request
          .order("created_at", {
            ascending: tab === "inbox" && filter !== "answered",
          })
          .order("id")
          .range(page * 40, page * 40 + 40)
          .throwOnError()
      ).data;
      if (!active) return;
      const result = data.slice(0, 40);
      More(data.length > 40);
      if (tab === "users") P(result);
      else if (tab === "audit") L(result);
      else {
        const drafts =
          tab === "inbox" &&
          filter !== "answered" &&
          can("draft") &&
          result.length
            ? (
                await db
                  .from("drafts")
                  .select("*")
                  .in(
                    "entry",
                    result.map((r) => r.id),
                  )
                  .throwOnError()
              ).data
            : [];
        if (active) {
          D(drafts);
          R(result);
        }
      }
    };
    Loading(true);
    ErrorSet(false);
    load()
      .catch(() => {
        if (active) ErrorSet(true);
      })
      .finally(() => {
        if (active) Loading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, limit, filter, query, version, l]);
  function save(body: object) {
    run(async () => {
      await api(body);
      I(blank);
      E("");
      refresh();
      u.refresh();
      return "done";
    });
  }

  const cards = [
    [d.users, "users", ""],
    [d.pending, "inbox", "pending"],
    [d.answered, "inbox", "answered"],
    [d.published, "knowledge", "published"],
    [d.review, "knowledge", "review"],
    [fa ? "درخواست نوبت" : "Booking requests", "appointments", "requested"],
    [fa ? "جلسات تأییدشده" : "Confirmed sessions", "appointments", "confirmed"],
  ] as const;
  const list = ["inbox", "users", "knowledge", "audit"].includes(tab);
  if (!tabs.length) return <p>{d.denied}</p>;
  return (
    <div className="desk">
      <aside>
        <div>
          <strong>{d[p!.role]}</strong>
          <small dir="ltr">{p!.email}</small>
        </div>
        {tabs.map((t) => {
          const Icon = icons[t];
          return (
            <button
              key={t}
              aria-pressed={tab === t}
              disabled={u.busy}
              onClick={() => {
                if (tab !== t) open(t);
              }}
            >
              <Icon size={19} />
              {names[t]}
            </button>
          );
        })}
      </aside>
      <div className="stack desk-main">
        <div className="session-head">
          <h2>{names[tab]}</h2>
          <button aria-label={fa ? "به‌روزرسانی" : "Refresh"} onClick={refresh}>
            <RefreshCw size={17} />
          </button>
        </div>
        {tab === "overview" && root && (
          <>
            <div className="desk-banner">
              <strong>
                {fa ? "مرکز مدیریت دکتر فصاحت" : "Dr. Fesahat · Administration"}
              </strong>
              <span>
                {fmt(new Date().toISOString())} · <bdi>{zoneFor(fa)}</bdi>
              </span>
            </div>
            <div className="desk-cards">
              {cards.map(([label, t, f], i) => {
                const Icon = icons[t];
                return (
                  <button key={i} onClick={() => open(t, f)}>
                    <Icon />
                    <strong>{stats[i]?.toLocaleString(l) ?? "—"}</strong>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <p>
              {fa
                ? "آمار از هر دو زبان است. فهرست محتوای دانشنامه به زبان فعلی نمایش داده می‌شود."
                : "Totals cover both languages. Knowledge entries are listed in the current language."}
            </p>
            <div className="desk-filters">
              <button className="primary" onClick={() => open("knowledge")}>
                {d.new} · {d.knowledge}
              </button>
              <button onClick={() => open("users")}>{d.invite}</button>
              <button onClick={() => open("site")}>{names.site}</button>
            </div>
          </>
        )}
        {tab === "site" && root && <SiteEditor u={u} save={save} />}
        {list && (
          <form
            className="desk-filters"
            onSubmit={(e) => {
              e.preventDefault();
              M(40);
              search(q);
            }}
          >
            <input
              aria-label={d.search}
              type="search"
              maxLength={100}
              value={q}
              onChange={(e) => Q(e.target.value)}
              placeholder={
                tab === "users"
                  ? d.email + " / " + d.fullName
                  : tab === "audit"
                    ? fa
                      ? "نوع عملیات"
                      : "Action"
                    : d.question
              }
            />
            {filterOptions.length > 0 && (
              <select
                aria-label={names[tab]}
                value={filter || (tab === "inbox" ? "pending" : "")}
                onChange={(e) => {
                  F(e.target.value);
                  M(40);
                }}
              >
                {tab !== "inbox" && (
                  <option value="">{fa ? "همه" : "All"}</option>
                )}
                {filterOptions.map((k) => (
                  <option key={k} value={k}>
                    {d[k as keyof typeof d]}
                  </option>
                ))}
              </select>
            )}
            <button>{d.search}</button>
            <button
              type="button"
              onClick={() => {
                Q("");
                search("");
                F("");
                M(40);
              }}
            >
              {fa ? "پاک کردن" : "Reset"}
            </button>
          </form>
        )}
        {list && loading && <p>{d.busy}</p>}
        {list && error && <p role="alert">{d.failed}</p>}
        {list &&
          !loading &&
          !error &&
          !rows.length &&
          !profiles.length &&
          !logs.length && <p>{fa ? "موردی پیدا نشد." : "No results."}</p>}
        {tab === "appointments" && root && (
          <Sessions
            u={u}
            admin
            revision={version}
            initial={filter || "upcoming"}
          />
        )}
        {tab === "users" && (
          <>
            <div className="panel stack">
              <input
                type="email"
                placeholder={d.email}
                value={email}
                onChange={(e) => E(e.target.value)}
              />
              <button onClick={() => save({ op: "invite", email, lang: l })}>
                {d.invite}
              </button>
            </div>
            {profiles.map((row) => (
              <Role
                key={row.id + row.role + row.permissions.join()}
                u={u}
                row={row}
                save={save}
              />
            ))}
          </>
        )}
        {tab === "legal" && (
          <div className="panel stack">
            <strong>{l.toUpperCase()}</strong>
            {(["brand", "notice", "disclaimer"] as const).map((k) => (
              <label key={k}>
                {k === "disclaimer" ? d.legal : d[k]}
                <textarea
                  value={config[k]}
                  onChange={(e) => C({ ...config, [k]: e.target.value })}
                />
              </label>
            ))}
            <details>
              <summary>{d.waiver}</summary>
              {d.legalText}
            </details>
            <button onClick={() => save({ ...config, op: "settings" })}>
              {d.save}
            </button>
          </div>
        )}
        {tab === "audit" &&
          logs.map((r) => (
            <div className="panel" key={r.id}>
              {r.action} · {fmt(r.created_at)}
              <div dir="ltr">
                {r.actor} / {r.target}
              </div>
            </div>
          ))}
        {tab === "inbox" &&
          rows
            .filter((r) => r.kind === "private")
            .map((r) => {
              const draft = drafts.find((v) => v.entry === r.id);
              return (
                <div className="panel stack" key={r.id}>
                  <small>
                    {fmt(r.created_at)} · {r.lang.toUpperCase()} · {d[r.state]}
                  </small>
                  <h3 dir="auto">{r.question}</h3>
                  {r.state === "answered" && <p dir="auto">{r.answer}</p>}
                  {r.audio && can("voice") && <Playback u={u} row={r} />}
                  {r.state === "pending" && can("draft") && (
                    <>
                      <textarea
                        key={draft?.body}
                        id={r.id}
                        defaultValue={draft?.body}
                        placeholder={d.answer}
                      />
                      <div className="flex gap-2 flex-wrap">
                        {[false, true].map((submitted) => (
                          <button
                            key={String(submitted)}
                            onClick={() =>
                              save({
                                op: "draft",
                                id: r.id,
                                submitted,
                                body: (
                                  document.getElementById(
                                    r.id,
                                  ) as HTMLTextAreaElement
                                ).value,
                              })
                            }
                          >
                            {submitted ? d.submit : d.save}
                          </button>
                        ))}
                        {draft?.submitted && <strong>{d.review}</strong>}
                        {root && draft?.submitted && (
                          <button
                            className="primary"
                            onClick={() =>
                              save({
                                op: "approve",
                                id: r.id,
                                body: (
                                  document.getElementById(
                                    r.id,
                                  ) as HTMLTextAreaElement
                                ).value,
                              })
                            }
                          >
                            {d.approve}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
        {tab === "knowledge" && (
          <>
            <div className="panel stack">
              <button onClick={() => I(blank)}>{d.new}</button>
              <select
                value={item.kind}
                onChange={(e) =>
                  I({ ...item, kind: e.target.value as Entry["kind"] })
                }
              >
                {(["qa", "article", "faq"] as const).map((k) => (
                  <option key={k} value={k}>
                    {d[k]}
                  </option>
                ))}
              </select>
              <input
                placeholder={d.question}
                value={item.question}
                onChange={(e) => I({ ...item, question: e.target.value })}
              />
              <textarea
                placeholder={d.answer}
                value={item.answer}
                onChange={(e) => I({ ...item, answer: e.target.value })}
              />
              <div className="flex gap-2 flex-wrap">
                {(["draft", "review", "published"] as const)
                  .filter((v) => v !== "published" || root)
                  .map((state) => (
                    <button
                      key={state}
                      onClick={() => save({ ...item, op: "content", state })}
                    >
                      {state === "published"
                        ? d.publish
                        : state === "review"
                          ? d.submit
                          : d.draft}
                    </button>
                  ))}
              </div>
            </div>
            {rows
              .filter((r) => !r.owner)
              .map((r) => (
                <div className="panel" key={r.id}>
                  {d[r.state]} · {r.question}{" "}
                  {(root || r.state !== "published") && (
                    <button
                      onClick={() => {
                        I(r);
                        scrollTo(0, 0);
                      }}
                    >
                      {d.edit}
                    </button>
                  )}
                </div>
              ))}
          </>
        )}

        {list && (limit > 40 || more) && (
          <div className="session-head">
            <button
              disabled={limit <= 40 || loading}
              onClick={() => M(limit - 40)}
            >
              {fa ? "قبلی" : "Back"}
            </button>
            <span>{limit / 40}</span>
            <button disabled={!more || loading} onClick={() => M(limit + 40)}>
              {fa ? "بعدی" : "Next"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
