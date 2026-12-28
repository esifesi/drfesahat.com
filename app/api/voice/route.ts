import { z } from "zod";
import { parseBuffer } from "music-metadata";
import { route, lang, id, fail, checked, ok } from "@/lib/server";
import { seconds, bytes } from "@/lib/types";
import { connection, generate } from "@/lib/ai";
export const maxDuration = 90;
const formats = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  webm: "audio/webm",
};
const ext = z.enum(["mp3", "wav", "webm", "m4a"]);
const schema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("start"),
    ext,
    size: z.number().int().positive().max(bytes),
  }),
  z.object({
    op: z.literal("finish"),
    token: id,
    ext,
    lang,
    question: z.string().trim().max(8000),
    auth: connection.optional(),
  }),
  z.object({ op: z.literal("play"), id }),
]);
export const POST = route(schema, "voice", 100, async (x, c) => {
  const { storage, user, db, service } = c;
  if (x.op === "play") {
    const row = checked(
      await db.from("entries").select("audio,owner").eq("id", x.id).single(),
    );
    if (
      !row.audio ||
      (row.owner !== user.id && !(c.can("voice") && c.can("inbox")))
    )
      fail();
    if (row.owner !== user.id) await c.audit("listen", x.id);
    return checked(await storage.createSignedUrl(row.audio, 120));
  }
  if (x.op === "start") {
    const token = crypto.randomUUID();
    const path = user.id + "/tmp-" + token + "." + x.ext;
    const grant = checked(await storage.createSignedUploadUrl(path));
    return { path, token, grant: grant.token };
  }
  const path = user.id + "/tmp-" + x.token + "." + x.ext;
  const destination = user.id + "/" + crypto.randomUUID() + "." + x.ext;
  const blob = checked(await storage.download(path));
  try {
    if (blob.size > bytes || blob.type.split(";")[0] !== formats[x.ext])
      fail("audioError", 400);
    const raw = new Uint8Array(await blob.arrayBuffer());
    const f = (
      await parseBuffer(raw, undefined, {
        duration: true,
        skipCovers: true,
      }).catch(() => fail("audioError", 400))
    ).format;
    const match = {
      mp3: /MPEG/,
      wav: /WAVE/i,
      m4a: /M4A|mp4|isom|ISO Base/i,
      webm: /webm|matroska/i,
    };
    if (
      !match[x.ext].test(f.container || "") ||
      !f.numberOfChannels ||
      !f.duration ||
      !Number.isFinite(f.duration) ||
      f.duration > seconds + 0.25
    )
      fail("audioError", 400);
    const transcript = x.auth
      ? await generate(x.auth, "", x.lang, false, blob)
      : "";
    const question =
      [x.question, transcript].filter(Boolean).join("\n") ||
      (x.lang === "fa" ? "پرسش صوتی" : "Voice question");
    ok(
      await storage.upload(destination, blob, { contentType: formats[x.ext] }),
    );
    const result = await service
      .from("entries")
      .insert({
        owner: user.id,
        kind: "private",
        lang: x.lang,
        question,
        state: "pending",
        audio: destination,
      })
      .select()
      .single();
    if (result.error) await storage.remove([destination]);
    return checked(result);
  } finally {
    await storage.remove([path]);
  }
});
