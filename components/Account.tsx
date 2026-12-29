import { useState } from "react";
import { api, db, clearKeys, UI } from "@/lib/client";
export default function Account({ u }: { u: UI }) {
  const { d, p, run, l } = u;
  const [mode, set] = useState<"login" | "signup" | "reset" | "resend">(
    "login",
  );
  const [email, E] = useState(""),
    [password, P] = useState(""),
    [name, N] = useState(p?.name || "");
  const consent = (
    <label>
      <input type="checkbox" required /> {d.consent}
    </label>
  );
  const leave = async (remove = false) => {
    if (remove) {
      if (prompt(d.confirm) !== "DELETE") return;
      await api({ op: "delete", confirm: "DELETE" });
    }
    clearKeys(p!.id);
    await db!.auth.signOut({ scope: "local" });
    location.assign("/" + l);
  };
  if (p)
    return (
      <section className="panel stack">
        <h2>{p.email}</h2>
        <small>{d[p.role]}</small>
        {!p.consent_at && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                await api({ op: "consent", accept: true });
                u.refresh();
              });
            }}
          >
            {consent}
            <button>{d.save}</button>
          </form>
        )}
        <label>
          {d.fullName}
          <input value={name} onChange={(e) => N(e.target.value)} />
        </label>
        <button
          onClick={() =>
            run(async () => {
              await api({ op: "name", name });
              u.refresh();
              return "done";
            })
          }
        >
          {d.save}
        </button>
        <label>
          {d.password}
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => P(e.target.value)}
          />
        </label>
        <button
          disabled={password.length < 8}
          onClick={() =>
            run(async () => {
              if ((await db!.auth.updateUser({ password })).error)
                throw Error("authError");
              P("");
              return "done";
            })
          }
        >
          {d.update}
        </button>
        <button onClick={() => run(() => leave())}>{d.logout}</button>
        <button className="danger" onClick={() => run(() => leave(true))}>
          {d.delete}
        </button>
      </section>
    );
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          if (!db) throw Error("missing");
          const redirectTo = location.origin + "/" + l + "/auth";
          const result =
            mode === "signup"
              ? await db.auth.signUp({
                  email,
                  password,
                  options: {
                    emailRedirectTo: redirectTo,
                    data: { consent: true },
                  },
                })
              : mode === "login"
                ? await db.auth.signInWithPassword({ email, password })
                : mode === "resend"
                  ? await db.auth.resend({
                      type: "signup",
                      email,
                      options: { emailRedirectTo: redirectTo },
                    })
                  : await db.auth.resetPasswordForEmail(email, { redirectTo });
          if (result.error) {
            const code = result.error.code;
            if (code === "email_not_confirmed") throw Error("unverified");
            if (result.error.status === 429) throw Error("rate");
            throw Error("authError");
          }
          if (mode === "login") {
            const next =
              sessionStorage.getItem("after-login") === "booking"
                ? "booking"
                : "ask";
            sessionStorage.removeItem("after-login");
            location.assign("/" + l + "?tab=" + next);
            return;
          }
          P("");
          return "verify";
        });
      }}
    >
      <h2>{d[mode]}</h2>
      <label>
        {d.email}
        <input
          dir="ltr"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => E(e.target.value)}
        />
      </label>
      {mode !== "reset" && mode !== "resend" && (
        <label>
          {d.password}
          <input
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => P(e.target.value)}
          />
        </label>
      )}
      {mode === "signup" && consent}
      <button className="primary">{d[mode]}</button>
      {(["login", "signup", "reset", "resend"] as const)
        .filter((m) => m !== mode)
        .map((m) => (
          <button type="button" key={m} onClick={() => set(m)}>
            {d[m]}
          </button>
        ))}
    </form>
  );
}
