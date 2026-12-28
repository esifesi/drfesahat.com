import { useState } from "react";
import { api, db, clearKeys, UI } from "@/lib/client";
import { models, Entry, Provider } from "@/lib/types";
import Answer from "./Answer";
import Recorder from "./Recorder";
const links = {
  openai: "https://platform.openai.com/api-keys",
  gemini: "https://aistudio.google.com/apikey",
  anthropic: "https://console.anthropic.com/settings/keys",
};
export function Settings({ u }: { u: UI }) {
  const { p, d, run } = u,
    uid = p!.id;
  const [auth, A] = useState(u.auth),
    [persist, R] = useState(() => !!localStorage.getItem("key:" + uid));
  return (
    <section className="panel stack">
      <h2>{d.settings}</h2>
      <label>
        {d.provider}
        <select
          value={auth.provider}
          onChange={(e) => {
            const provider = e.target.value as Provider;
            A({ provider, model: models[provider][0], key: "" });
          }}
        >
          <option value="openai">OpenAI</option>
          <option value="gemini">Google Gemini</option>
          <option value="anthropic">Anthropic</option>
        </select>
      </label>
      <p>{d.guide}</p>
      <a href={links[auth.provider]} target="_blank" rel="noreferrer">
        {d.key} · {auth.provider}
      </a>
      <label>
        {d.model}
        <input
          list="models"
          dir="ltr"
          value={auth.model}
          onChange={(e) => A({ ...auth, model: e.target.value })}
        />
        <datalist id="models">
          {models[auth.provider].map((m) => (
            <option value={m} key={m} />
          ))}
        </datalist>
      </label>
      <label>
        {d.key}
        <input
          type="password"
          dir="ltr"
          autoComplete="off"
          value={auth.key}
          onChange={(e) => A({ ...auth, key: e.target.value.trim() })}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={persist}
          onChange={(e) => R(e.target.checked)}
        />{" "}
        {d.remember}
      </label>
      <button
        disabled={!auth.key}
        onClick={() =>
          run(async () => {
            await api(
              { auth, question: "OK", test: true, web: false, lang: u.l },
              "ai",
            );
            return "done";
          })
        }
      >
        {d.test}
      </button>
      <button
        className="primary"
        disabled={!auth.key}
        onClick={() => {
          clearKeys(uid);
          (persist ? localStorage : sessionStorage).setItem(
            "key:" + uid,
            JSON.stringify(auth),
          );
          u.setAuth(auth);
          u.go("ask");
        }}
      >
        {d.save}
      </button>
      <button
        onClick={() => {
          clearKeys(uid);
          u.setAuth({ ...auth, key: "" });
          A({ ...auth, key: "" });
          R(false);
        }}
      >
        {d.forget}
      </button>
    </section>
  );
}
export default function Assistant({ u }: { u: UI }) {
  const { auth, d, l, run } = u;
  const [ai, B] = useState(!!auth.key),
    [web, W] = useState(false),
    [question, Q] = useState(""),
    [file, F] = useState<File | null>(null),
    [stt, T] = useState(false),
    [rows, R] = useState<Entry[]>([]);
  async function send() {
    const base = { lang: l, question };
    let row: Entry;
    if (ai) row = await api({ ...base, auth, test: false, web }, "ai");
    else if (file) {
      const ext = file.name.split(".").pop()!.toLowerCase();
      const { path, grant, token } = await api(
        { op: "start", ext, size: file.size },
        "voice",
      );
      const r = await db!.storage
        .from("voices")
        .uploadToSignedUrl(path, grant, file, { contentType: file.type });
      if (r.error) throw Error("audioError");
      row = await api(
        { ...base, op: "finish", token, ext, auth: stt ? auth : undefined },
        "voice",
      );
    } else row = await api({ ...base, op: "ask" });
    R([row, ...rows]);
    Q("");
    F(null);
    T(false);
  }
  return (
    <section className="stack">
      <div className="panel stack">
        <div className="flex gap-2 flex-wrap">
          <button className={ai ? "primary" : ""} onClick={() => B(true)}>
            {d.ai}
          </button>
          <button className={!ai ? "primary" : ""} onClick={() => B(false)}>
            {d.private}
          </button>
        </div>
        <small>{d.privacy}</small>
        <textarea
          placeholder={d.question}
          maxLength={8000}
          dir="auto"
          value={question}
          onChange={(e) => Q(e.target.value)}
        />
        {ai ? (
          <>
            <button onClick={() => u.go("settings")}>
              {d.settings} {auth.key && auth.model}
            </button>
            {auth.provider !== "anthropic" && (
              <label>
                <input
                  type="checkbox"
                  checked={web}
                  onChange={(e) => W(e.target.checked)}
                />{" "}
                {d.web}
              </label>
            )}
          </>
        ) : (
          <>
            <Recorder u={u} file={file} set={F} />
            {file && auth.key && auth.provider !== "anthropic" && (
              <label>
                <input
                  type="checkbox"
                  checked={stt}
                  onChange={(e) => T(e.target.checked)}
                />{" "}
                {d.transcribe}
              </label>
            )}
          </>
        )}
        <button
          disabled={
            u.busy ||
            (ai ? !auth.key || !question.trim() : !question.trim() && !file)
          }
          className="primary"
          onClick={() => run(send)}
        >
          {d.send}
        </button>
      </div>
      {rows.map((row) => (
        <Answer key={row.id} u={u} row={row} />
      ))}
    </section>
  );
}
