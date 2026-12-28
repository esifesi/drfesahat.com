import { NextResponse } from "next/server";
import { z } from "zod";
import { lang, origin, session } from "@/lib/server";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const l = lang.parse((await params).lang);
  const q = new URL(req.url).searchParams;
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
    : code.success && !(await db.auth.exchangeCodeForSession(code.data)).error;
  return NextResponse.redirect(
    origin() + "/" + l + "?tab=account" + (success ? "" : "&error=1"),
  );
}
