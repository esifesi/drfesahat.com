import Markdown from "react-markdown";
import { api, messages, UI } from "@/lib/client";
import { Entry, waiver } from "@/lib/types";
import { useState } from "react";
export function Playback({ u, row }: { u: UI; row: Entry }) {
  const [src, set] = useState("");
  return (
    <>
      <button
        onClick={() =>
          u.run(async () =>
            set((await api({ op: "play", id: row.id }, "voice")).signedUrl),
          )
        }
      >
        {u.d.listen}
      </button>
      {src && <audio controls src={src} />}
    </>
  );
}
export default function Answer({ u, row }: { u: UI; row: Entry }) {
  const { d, p, settings } = u;
  const a = messages[row.lang],
    s = settings.find((v) => v.lang === row.lang);
  const download = (email: boolean) =>
    u.run(async () => {
      if (!p) return u.go("account");
      const result = await api({ id: row.id, email }, "pdf");
      if (email) return result.mock ? "mock" : "done";
      const link = document.createElement("a");
      link.href = URL.createObjectURL(result);
      link.download = row.id + ".pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  return (
    <article
      className="panel answer"
      lang={row.lang}
      dir={row.lang === "fa" ? "rtl" : "ltr"}
    >
      <div className="printonly">
        Dr. Ehsan Fesahat Educational Platform
        <br />
        {s?.brand}
      </div>
      <small>
        {row.state === "pending"
          ? a.pending
          : row.kind === "ai"
            ? a.badgeAI
            : a.badgeEd}{" "}
        · {new Date(row.created_at).toLocaleString(row.lang)}
      </small>
      <h3 dir="auto">{row.question}</h3>
      {row.audio && <Playback u={u} row={row} />}
      {row.answer && (
        <>
          <div className="markdown">
            <Markdown
              skipHtml
              components={{
                img: () => null,
                a: ({ href, children }) =>
                  href?.startsWith("https://") ? (
                    <a href={href} target="_blank" rel="noreferrer">
                      {children}
                    </a>
                  ) : (
                    <>{children}</>
                  ),
              }}
            >
              {row.answer}
            </Markdown>
          </div>
          <div className="flex flex-wrap gap-2 mt-4 tools">
            <button onClick={() => download(false)}>{d.pdf}</button>
            <button onClick={() => download(true)}>{d.mail}</button>
            <button
              onClick={() => {
                document
                  .querySelectorAll(".printing")
                  .forEach((e) => e.classList.remove("printing"));
                document
                  .getElementById(row.id)
                  ?.closest("article")
                  ?.classList.add("printing");
                window.print();
              }}
            >
              {d.print}
            </button>
          </div>
          <div id={row.id} className="printonly">
            <bdi>{row.id}</bdi>
            <h3>{a.waiver}</h3>
            {waiver(a.legalText, s?.disclaimer)}
          </div>
        </>
      )}
    </article>
  );
}
