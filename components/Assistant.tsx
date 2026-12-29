import { useState } from "react";
import { api, db, UI } from "@/lib/client";
import { Entry } from "@/lib/types";
import Answer from "./Answer";
import Recorder from "./Recorder";
export default function Assistant({ u }: { u: UI }) {
  const { d, l, run } = u;
  const [question, Q] = useState(""),
    [file, F] = useState<File | null>(null),
    [rows, R] = useState<Entry[]>([]);
  async function send() {
    const base = { lang: l, question };
    let row: Entry;
    if (file) {
      const ext = file.name.split(".").pop()!.toLowerCase();
      const { path, grant, token } = await api(
        { op: "start", ext, size: file.size },
        "voice",
      );
      const r = await db!.storage
        .from("voices")
        .uploadToSignedUrl(path, grant, file, { contentType: file.type });
      if (r.error) throw Error("audioError");
      row = await api({ ...base, op: "finish", token, ext }, "voice");
    } else row = await api({ ...base, op: "ask" });
    R([row, ...rows]);
    Q("");
    F(null);
  }
  return (
    <section className="stack">
      <div className="panel stack">
        <h3>{d.private}</h3>
        <small>{d.privacy}</small>
        <textarea
          placeholder={d.question}
          maxLength={8000}
          dir="auto"
          value={question}
          onChange={(e) => Q(e.target.value)}
        />
        <Recorder u={u} file={file} set={F} />
        <button
          disabled={u.busy || (!question.trim() && !file)}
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
