import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Profile } from "./types";
import { siteOrigin, trustedRequest } from "./site";
export const lang = z.enum(["fa", "en"]),
  id = z.uuid(),
  text = z.string().trim().min(1).max(12000);
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL!,
  anon = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;
export const origin = siteOrigin;
export async function session() {
  const jar = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) =>
        values.forEach(({ name, value, options }) =>
          jar.set(name, value, options),
        ),
    },
  });
}
class Failure extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}
export function fail(code = "denied", status = 403): never {
  throw new Failure(code, status);
}
export function checked<T>(r: { data: T; error: unknown }): NonNullable<T> {
  if (r.error || r.data == null) fail("failed", 500);
  return r.data as NonNullable<T>;
}
export function ok(r: { error: unknown }) {
  if (r.error) fail("failed", 500);
}
async function context(bucket: string, max: number) {
  const db = await session();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user?.email_confirmed_at || !user.email) fail("loginFirst", 401);
  const profileResult = await db
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (profileResult.error || !profileResult.data) fail("databaseSetup", 503);
  const profile = profileResult.data as Profile & { consent_at: string | null };
  const secret =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) fail("serverSetup", 503);
  const service = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const quota = await service.rpc("take_quota", {
    u: user.id,
    b: bucket,
    n: max,
  });
  if (quota.error) fail("databaseSetup", 503);
  if (!quota.data) fail("rate", 429);
  const can = (p: string) =>
    profile.role === "super_admin" ||
    (profile.role === "staff" && profile.permissions.includes(p));
  const requirePermission = (p: string) => {
    if (!can(p)) fail();
  };
  const audit = async (action: string, target?: string) =>
    ok(await service.from("audit").insert({ action, target, actor: user.id }));
  return {
    db,
    service,
    user,
    profile,
    can,
    requirePermission,
    audit,
    storage: service.storage.from("voices"),
  };
}
export type Context = Awaited<ReturnType<typeof context>>;
export function route<S extends z.ZodType>(
  schema: S,
  bucket: string,
  max: number,
  handler: (x: z.infer<S>, ctx: Context) => Promise<unknown>,
) {
  return async (req: Request) => {
    try {
      if (
        !trustedRequest(req) ||
        !req.headers.get("content-type")?.startsWith("application/json")
      )
        fail();
      if (Number(req.headers.get("content-length")) > 200000)
        fail("invalid", 413);
      const input = schema.safeParse(await req.json().catch(() => null));
      if (!input.success) fail("invalid", 400);
      const c = await context(bucket, max);
      if (
        !c.profile.consent_at &&
        !(
          bucket === "action" &&
          ["consent", "delete"].includes((input.data as { op: string }).op)
        )
      )
        fail("consentRequired");
      const out = await handler(input.data, c);
      return out instanceof Response
        ? out
        : Response.json(out ?? { ok: true }, {
            headers: { "Cache-Control": "private, no-store" },
          });
    } catch (e) {
      return Response.json(
        { error: e instanceof Failure ? e.code : "failed" },
        { status: e instanceof Failure ? e.status : 500 },
      );
    }
  };
}
