import { z } from "zod";
import { route, lang, text, checked } from "@/lib/server";
import { connection, generate } from "@/lib/ai";
export const maxDuration = 75;
export const POST = route(
  z.object({
    auth: connection,
    lang,
    question: text,
    web: z.boolean(),
    test: z.boolean(),
  }),
  "ai",
  60,
  async (x, c) => {
    const answer = await generate(
      x.auth,
      x.test ? "Reply OK" : x.question,
      x.lang,
      !x.test && x.web,
    );
    if (x.test) return { ok: true };
    return checked(
      await c.service
        .from("entries")
        .insert({
          owner: c.user.id,
          kind: "ai",
          state: "answered",
          lang: x.lang,
          question: x.question,
          answer,
        })
        .select()
        .single(),
    );
  },
);
