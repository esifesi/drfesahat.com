import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path === "/") {
    const target = new URL(req.url);
    target.pathname =
      target.searchParams.has("code") || target.searchParams.has("token_hash")
        ? "/fa/auth"
        : "/fa";
    if (target.searchParams.has("error"))
      target.searchParams.set("tab", "account");
    return NextResponse.redirect(target);
  }
  const admin = /^\/(fa|en)\/admin/.test(path);
  const home = () =>
    NextResponse.redirect(new URL("/" + path.split("/")[1], req.url));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return admin ? home() : NextResponse.next();
  let response = NextResponse.next({ request: req });
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value }) => req.cookies.set(name, value));
        response = NextResponse.next({ request: req });
        items.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });
  const {
    data: { user },
  } = await db.auth.getUser();
  if (admin) {
    if (!user) return home();
    const { data } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!["staff", "super_admin"].includes(data?.role)) return home();
  }
  return response;
}
export const config = {
  matcher: ["/", "/fa/:path*", "/en/:path*", "/api/:path*"],
};
