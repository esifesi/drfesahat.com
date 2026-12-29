import { z } from "zod";
import { route, lang, id, fail } from "@/lib/server";
import { kinds, hour } from "@/lib/calendar";
const meeting = z
  .string()
  .max(500)
  .url()
  .refine((s) => {
    try {
      const u = new URL(s);
      return (
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        !u.port &&
        ([
          "meet.google.com",
          "zoom.us",
          "teams.microsoft.com",
          "teams.live.com",
        ].includes(u.hostname) ||
          u.hostname.endsWith(".zoom.us")) &&
        u.pathname.length > 1
      );
    } catch {
      return false;
    }
  });
const schema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("list"),
    admin: z.boolean(),
    page: z.number().int().min(0).max(10000),
  }),
  z.object({
    op: z.literal("request"),
    service: z.enum(kinds),
    lang,
    display_name: z.string().trim().min(2).max(100),
    starts_at: z.iso.datetime(),
    consent: z.literal(true),
  }),
  z.object({ op: z.literal("confirm"), id, meeting }),
  z.object({ op: z.literal("decline"), id }),
  z.object({ op: z.literal("cancel"), id, admin: z.boolean() }),
]);
export const POST = route(schema, "booking", 100, async (x, c) => {
  const table = () => c.service.from("appointments");
  const now = Date.now();
  const check = (e: { code: string } | null) => {
    if (e?.code === "23505" || e?.code === "40P01") fail("slotTaken", 409);
    if (e?.code === "PGRST205" || e?.code === "42P01")
      fail("bookingSetup", 503);
    if (e) fail("failed", 500);
  };
  if (x.op === "list") {
    if (x.admin) c.requirePermission("admin");
    let q = table().select(x.admin ? "*,profiles(email)" : "*");
    if (x.admin)
      q = q
        .gte("starts_at", new Date(now - hour).toISOString())
        .in("state", ["requested", "confirmed"]);
    else q = q.eq("owner", c.user.id);
    const result = await q
      .order("starts_at", { ascending: x.admin })
      .order("id")
      .range(x.page * 20, x.page * 20 + 20);
    check(result.error);
    return {
      items: result.data?.slice(0, 20),
      more: (result.data?.length || 0) > 20,
    };
  }
  if (x.op === "request") {
    const { op, consent, ...form } = x;
    const time = Date.parse(form.starts_at);
    if (time % hour !== 0 || time < now + hour || time > now + 91 * 24 * hour)
      fail("invalid", 400);
    const limited = await c.service.rpc("take_quota", {
      u: c.user.id,
      b: "new_booking",
      n: 5,
    });
    if (limited.error || !limited.data) fail("rate", 429);
    const result = await table()
      .insert({ ...form, owner: c.user.id })
      .select("id")
      .single();
    check(result.error);
    return { id: result.data?.id };
  }
  const admin = x.op !== "cancel" || x.admin;
  if (admin) c.requirePermission("admin");
  const state =
    x.op === "confirm"
      ? "confirmed"
      : x.op === "decline"
        ? "declined"
        : "cancelled";
  let q = table()
    .update({ state, meeting: x.op === "confirm" ? x.meeting : null })
    .eq("id", x.id)
    .gt("starts_at", new Date(now).toISOString())
    .in(
      "state",
      x.op === "cancel" ? ["requested", "confirmed"] : ["requested"],
    );
  if (!admin) q = q.eq("owner", c.user.id);
  const result = await q.select("id").maybeSingle();
  check(result.error);
  if (!result.data) fail("bookingChanged", 409);
  await c.audit("booking:" + state, x.id);
});
