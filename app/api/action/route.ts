import { z } from "zod";
import { route, lang, text, id, checked, ok, fail, origin } from "@/lib/server";
import { permissions } from "@/lib/types";
const input = z.discriminatedUnion("op", [
  z.object({ op: z.literal("consent"), accept: z.literal(true) }),
  z.object({ op: z.literal("name"), name: text.max(100) }),
  z.object({ op: z.literal("delete"), confirm: z.literal("DELETE") }),
  z.object({ op: z.literal("ask"), question: text, lang }),
  z.object({ op: z.literal("invite"), email: z.email(), lang }),
  z.object({
    op: z.literal("role"),
    id,
    role: z.enum(["staff", "user"]),
    permissions: z.array(z.enum(permissions)),
  }),
  z.object({
    op: z.literal("settings"),
    lang,
    brand: z.string().max(120),
    notice: z.string().max(400),
    disclaimer: z.string().max(6000),
  }),
  z.object({ op: z.literal("draft"), id, body: text, submitted: z.boolean() }),
  z.object({ op: z.literal("approve"), id, body: text }),
  z.object({
    op: z.literal("content"),
    id: id.optional(),
    lang,
    kind: z.enum(["faq", "qa", "article"]),
    question: text,
    answer: text,
    state: z.enum(["draft", "review", "published"]),
  }),
  z.object({
    op: z.literal("site"),
    lang,
    revisions: z
      .record(
        z.string().regex(/^[a-z]{2,30}$/),
        z.object({
          title: text.max(100).optional(),
          description: text.max(600).optional(),
          symptoms: text.max(1000).optional(),
          coping: text.max(1000).optional(),
          help: text.max(500).optional(),
          prompt: text.max(250).optional(),
          detail: text.max(700).optional(),
          exercise: text.max(600).optional(),
        }),
      )
      .default({}),
    home: z.object({
      name: text.max(70).optional(),
      hero: text.max(70).optional(),
      accent: text.max(70).optional(),
      tag: text.max(100).optional(),
      intro: text.max(400).optional(),
      credit: text.max(150).optional(),
      bio: text.max(1600).optional(),
    }),
    schedule: z
      .object({
        start: z.number().int().min(0).max(23),
        end: z.number().int().min(1).max(24),
        days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
        paused: z.boolean(),
      })
      .refine((v) => v.start < v.end),
  }),
  z.object({ op: z.literal("stats") }),
]);
export const POST = route(input, "action", 120, async (x, c) => {
  const {
    service: s,
    db,
    requirePermission: need,
    user,
    profile,
    audit,
    storage,
  } = c;
  const uid = user.id;
  switch (x.op) {
    case "consent":
      ok(
        await s
          .from("profiles")
          .update({ consent_at: new Date().toISOString() })
          .eq("id", uid),
      );
      break;
    case "name":
      ok(await s.from("profiles").update({ name: x.name }).eq("id", uid));
      break;
    case "delete": {
      if (profile.role === "super_admin") fail("transfer");
      for (;;) {
        const files = checked(await storage.list(uid, { limit: 100 }));
        if (!files.length) break;
        ok(await storage.remove(files.map((f) => uid + "/" + f.name)));
      }
      ok(await s.auth.admin.deleteUser(uid));
      break;
    }
    case "ask":
      return checked(
        await s
          .from("entries")
          .insert({
            owner: uid,
            lang: x.lang,
            kind: "private",
            state: "pending",
            question: x.question,
          })
          .select()
          .single(),
      );
    case "invite": {
      need("admin");
      const { data, error } = await s.auth.admin.inviteUserByEmail(x.email, {
        redirectTo: origin() + "/" + x.lang + "/auth",
      });
      if (error || !data.user) fail("inviteError", 400);
      checked(
        await s
          .from("profiles")
          .update({ role: "staff" })
          .eq("id", data.user.id)
          .eq("role", "user")
          .select()
          .single(),
      );
      await audit("invite", data.user.id);
      break;
    }
    case "role":
      need("admin");
      checked(
        await s
          .from("profiles")
          .update({
            role: x.role,
            permissions: x.role === "staff" ? x.permissions : [],
          })
          .eq("id", x.id)
          .neq("role", "super_admin")
          .select()
          .single(),
      );
      await audit("role:" + x.role + ":" + x.permissions.join(","), x.id);
      break;
    case "settings": {
      need("admin");
      const { op, lang, ...values } = x;
      checked(
        await db
          .from("settings")
          .update(values)
          .eq("lang", x.lang)
          .select()
          .single(),
      );
      break;
    }
    case "draft": {
      need("draft");
      need("inbox");
      checked(
        await db
          .from("entries")
          .select("id")
          .eq("kind", "private")
          .eq("state", "pending")
          .eq("id", x.id)
          .single(),
      );
      ok(
        await s
          .from("drafts")
          .upsert({ entry: x.id, body: x.body, submitted: x.submitted }),
      );
      await audit(x.submitted ? "submit" : "draft", x.id);
      break;
    }
    case "approve": {
      need("admin");
      const d = checked(
        await db
          .from("drafts")
          .select("body")
          .eq("entry", x.id)
          .eq("submitted", true)
          .single(),
      );
      if (d.body !== x.body) fail("invalid", 400);
      checked(
        await s
          .from("entries")
          .update({ answer: d.body, state: "answered" })
          .eq("id", x.id)
          .eq("kind", "private")
          .eq("state", "pending")
          .select()
          .single(),
      );
      ok(await s.from("drafts").delete().eq("entry", x.id));
      await audit("approve", x.id);
      break;
    }
    case "content": {
      need("knowledge");
      if (x.state === "published") need("admin");
      const { op, id, ...values } = x;
      let query = id
        ? s.from("entries").update(values).eq("id", id).is("owner", null)
        : s.from("entries").insert(values);
      if (id && !c.can("admin")) query = query.neq("state", "published");
      const row = checked(await query.select("id").single());
      await audit(x.state, row.id);
      break;
    }
    case "site": {
      need("admin");
      checked(
        await s
          .from("settings")
          .update({
            site_config: {
              home: x.home,
              schedule: x.schedule,
              revisions: x.revisions,
            },
          })
          .eq("lang", x.lang)
          .select("lang")
          .single(),
      );
      await audit("site:" + x.lang);
      break;
    }
    case "stats": {
      need("admin");
      const count = async (table: string, state?: string) => {
        let q = s.from(table).select("*", { count: "exact", head: true });
        if (state) q = q.eq("state", state);
        const r = await q;
        ok(r);
        return r.count;
      };
      return Promise.all([
        count("profiles"),
        count("entries", "pending"),
        count("entries", "answered"),
        count("entries", "published"),
        count("entries", "review"),
        ...["requested", "confirmed"].map(async (state) => {
          const r = await s
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .eq("state", state)
            .gt("starts_at", new Date().toISOString());
          return r.error ? null : r.count;
        }),
      ]);
    }
  }
});
