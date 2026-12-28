import { z } from "zod";

import { fail } from "./server";
export const connection = z.object({
  provider: z.enum(["openai", "gemini", "anthropic"]),
  key: z.string().regex(/^[!-~]{8,512}$/),
  model: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$/),
});
type Auth = z.infer<typeof connection>;
async function send(
  url: string,
  headers: Record<string, string>,
  payload: object | FormData,
) {
  const form = payload instanceof FormData;
  const r = await fetch(url, {
    method: "POST",
    headers: {
      ...headers,
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? payload : JSON.stringify(payload),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(55000),
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    if (
      [401, 403].includes(r.status) ||
      /api.key|authentication/i.test(err.error?.message)
    )
      fail("badKey", 400);
    if (
      [402, 429].includes(r.status) ||
      /billing|quota|credit/i.test(err.error?.message)
    )
      fail("quota", 429);
    fail("providerError", 400);
  }
  return r.json();
}
export async function generate(
  { provider, key, model }: Auth,
  q: string,
  l: string,
  web: boolean,
  audio?: Blob,
) {
  const system =
    "Use " +
    (l === "fa" ? "Persian" : "English") +
    ". Explain for education only. Do not diagnose, prescribe or offer individualized treatment. In emergencies direct users to emergency services.";
  let answer = "",
    sources: string[] = [];
  if (provider === "openai") {
    const h = { Authorization: "Bearer " + key };
    if (audio) {
      const form = new FormData();
      form.append(
        "file",
        audio,
        "voice." +
          ({
            "audio/mp4": "m4a",
            "audio/mpeg": "mp3",
            "audio/webm": "webm",
            "audio/wav": "wav",
          }[audio.type] || "webm"),
      );
      form.append("model", "whisper-1");
      form.append("language", l);
      answer = (
        await send("https://api.openai.com/v1/audio/transcriptions", h, form)
      ).text;
    } else {
      const data = await send("https://api.openai.com/v1/responses", h, {
        model,
        instructions: system,
        input: q,
        store: false,
        tools: web ? [{ type: "web_search" }] : [],
      });
      for (const msg of data.output || [])
        for (const part of msg.content || []) {
          answer += part.text || "";
          for (const a of part.annotations || [])
            if (a.url) sources.push(a.url);
        }
      if (data.status === "incomplete") fail("providerError", 400);
    }
  } else if (provider === "gemini") {
    const parts: object[] = [
      {
        text: audio
          ? "Transcribe verbatim in the original language. Output only the transcript."
          : q,
      },
    ];
    if (audio)
      parts.push({
        inlineData: {
          mimeType: audio.type,
          data: Buffer.from(await audio.arrayBuffer()).toString("base64"),
        },
      });
    const data = await send(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        model +
        ":generateContent",
      { "x-goog-api-key": key },
      {
        contents: [{ parts }],
        systemInstruction: audio ? undefined : { parts: [{ text: system }] },
        tools: web ? [{ google_search: {} }] : undefined,
      },
    );
    const c = data.candidates?.[0];
    if (c?.finishReason !== "STOP") fail("providerError", 400);
    answer = c.content.parts.map((p: { text: string }) => p.text).join("");
    for (const chunk of c.groundingMetadata?.groundingChunks || [])
      if (chunk.web?.uri) sources.push(chunk.web.uri);
  } else {
    if (web || audio) fail("unsupported", 400);
    const d = await send(
      "https://api.anthropic.com/v1/messages",
      { "x-api-key": key, "anthropic-version": "2023-06-01" },
      {
        model,
        system,
        max_tokens: 4096,
        messages: [{ role: "user", content: q }],
      },
    );
    if (d.stop_reason === "max_tokens") fail("providerError", 400);
    answer = d.content.map((p: { text: string }) => p.text).join("\n");
  }
  if (
    !answer?.trim() ||
    answer.includes(key) ||
    sources.some((source) => source.includes(key))
  )
    fail("providerError", 400);
  if (web && !sources.length) fail("noSources", 400);
  return (
    answer +
    (sources.length
      ? "\n\n" + [...new Set(sources)].map((s) => "<" + s + ">").join("\n\n")
      : "")
  );
}
