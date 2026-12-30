import { NextResponse } from "next/server";
import { z } from "zod";
import { lang, origin, session } from "@/lib/server";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const parsed = lang.safeParse((await params).lang);
  const l = parsed.success ? parsed.data : "fa";
  const q = new URL(req.url).searchParams;
  if (q.has("error"))
    return NextResponse.redirect(
      origin(req) + "/" + l + "?tab=account&error=1",
    );
  try {
    const db = await session();
    const code = z.string().min(8).max(2048).safeParse(q.get("code"));
    const otp = z
      .object({
        token_hash: z.string().min(16).max(512),
        type: z.enum(["email", "signup", "invite", "recovery"]),
      })
      .safeParse(Object.fromEntries(q));
    const success = otp.success
      ? !(await db.auth.verifyOtp(otp.data)).error
      : code.success &&
        !(await db.auth.exchangeCodeForSession(code.data)).error;
    return NextResponse.redirect(
      origin(req) +
        "/" +
        l +
        "?tab=account" +
        (success
          ? q.get("type") === "recovery" || q.get("type") === "invite"
            ? "&view=settings"
            : ""
          : "&error=1"),
    );
  } catch {
    return NextResponse.redirect(
      origin(req) + "/" + l + "?tab=account&error=1",
    );
  }
}
