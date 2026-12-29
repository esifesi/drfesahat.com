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
      <strong>{row.email}</strong>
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
              save({ op: "role", role, id: row.id, permissions: perms })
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
  const can = (v: string) => root || p?.permissions.includes(v);
  const tabs = (
    ["inbox", "appointments", "knowledge", "users", "legal", "audit"] as const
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
  async function load() {
    const dbx = db!;
    if (root) S(await api({ op: "stats" }));
    if (tab === "users")
      P(
        (
          await dbx
            .from("profiles")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(limit)
            .throwOnError()
        ).data,
      );
    if (tab === "audit")
      L(
        (
          await dbx
            .from("audit")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(limit)
            .throwOnError()
        ).data,
      );
    if (tab === "knowledge")
      R(
        (
          await dbx
            .from("entries")
            .select("*")
            .is("owner", null)
            .eq("lang", l)
            .order("created_at", { ascending: false })
            .limit(limit)
            .throwOnError()
        ).data,
      );
    if (tab === "inbox") {
      const data = (
        await dbx
          .from("entries")
          .select("*")
          .eq("kind", "private")
          .eq("state", "pending")
          .order("created_at")
          .limit(limit)
          .throwOnError()
      ).data;
      R(data);
      if (can("draft") && data.length)
        D(
          (
            await dbx
              .from("drafts")
              .select("*")
              .in(
                "entry",
                data.map((r) => r.id),
              )
              .throwOnError()
          ).data,
        );
    }
  }
  useEffect(() => {
    run(load);
  }, [tab, limit]);
  function save(body: object) {
    run(async () => {
      await api(body);
      I(blank);
      E("");
      await load();
      u.refresh();
      return "done";
    });
  }
  return (
    <div className="stack">
      {root && (
        <div className="tiles">
          {(["users", "pending", "answered", "published"] as const).map(
            (v, i) => (
              <div className="panel" key={v}>
                {d[v]} <strong>{stats[i]}</strong>
              </div>
            ),
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            className={tab === t ? "primary" : ""}
            onClick={() => {
              R([]);
              B(t);
              M(40);
            }}
          >
            {d[t]}
          </button>
        ))}
      </div>
      {!tabs.length && d.denied}
      {tab === "appointments" && root && <Sessions u={u} admin />}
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
            <Role key={row.id} u={u} row={row} save={save} />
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
            {r.action} · {new Date(r.created_at).toLocaleString(l)}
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
                <h3 dir="auto">{r.question}</h3>
                {r.audio && can("voice") && <Playback u={u} row={r} />}
                {can("draft") && (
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
      {Math.max(rows.length, profiles.length, logs.length) >= limit &&
        limit < 1000 && <button onClick={() => M(limit + 40)}>{d.more}</button>}
    </div>
  );
}
