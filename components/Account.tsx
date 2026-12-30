import { useState, useEffect } from "react";
import { api, db, clearKeys, UI, googleEnabled } from "@/lib/client";
export default function Account({ u }: { u: UI }) {
  const { d, p, run, l } = u;
  const [mode, set] = useState<"login" | "signup" | "reset" | "resend">(
    "login",
  );
  const [email, E] = useState(""),
    [password, P] = useState(""),
    [name, N] = useState(p?.name || "");
  const fa = l === "fa",
    [show, toggle] = useState(false),
    [google, G] = useState(false);
  useEffect(() => {
    if (!p)
      googleEnabled()
        .then(G)
        .catch(() => G(false));
  }, [p]);
  const normal = mode === "login" || mode === "signup";
  const startGoogle = () =>
    run(async () => {
      if (!db) throw Error("missing");
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: location.origin + "/" + l + "/auth",
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw Error("authError");
    });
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
      className="panel stack auth-box"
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
      <img width="66" height="66" src="/ef.png" alt="" />
      <h2>{d[mode]}</h2>
      {normal && (
        <>
          <div className="mode-tabs">
            {(["login", "signup"] as const).map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={mode === m}
                onClick={() => {
                  set(m);
                  P("");
                  toggle(false);
                }}
              >
                {d[m]}
              </button>
            ))}
          </div>
          {google && (
            <>
              <button
                type="button"
                disabled={u.busy}
                className="google-login"
                onClick={startGoogle}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.11a6.64 6.64 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z"
                  />
                </svg>
                {fa ? "ادامه با گوگل" : "Continue with Google"}
              </button>
              <small>{fa ? "یا با ایمیل" : "or use email"}</small>
            </>
          )}
        </>
      )}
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
            type={show ? "text" : "password"}
            dir="ltr"
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            minLength={8}
            required
            value={password}
            onChange={(e) => P(e.target.value)}
          />
        </label>
      )}
      {normal && (
        <label>
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          {fa ? "نمایش رمز عبور" : "Show password"}
        </label>
      )}
      {mode === "signup" && consent}
      <button className="primary">{d[mode]}</button>
      {(["login", "signup", "reset", "resend"] as const)
        .filter(
          (m) => m !== mode && (!normal || m === "reset" || m === "resend"),
        )
        .map((m) => (
          <button
            className="subtle"
            type="button"
            key={m}
            onClick={() => {
              set(m);
              P("");
              toggle(false);
            }}
          >
            {d[m]}
          </button>
        ))}
    </form>
  );
}
