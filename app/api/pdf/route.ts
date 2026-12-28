import { z } from "zod";
import { route, checked, id, fail } from "@/lib/server";
import { renderPDF } from "@/lib/pdf";
export const runtime = "nodejs",
  maxDuration = 90;
export const POST = route(
  z.object({ id, email: z.boolean() }),
  "pdf",
  20,
  async (x, c) => {
    const row = checked(
      await c.db
        .from("entries")
        .select("*")
        .eq("id", x.id)
        .in("state", ["published", "answered"])
        .single(),
    );
    if ((row.owner && row.owner !== c.user.id) || !row.answer) fail();
    if (
      x.email &&
      !checked(
        await c.service.rpc("take_quota", { u: c.user.id, b: "email", n: 5 }),
      )
    )
      fail("rate", 429);
    const settings = checked(
      await c.db.from("settings").select("*").eq("lang", row.lang).single(),
    );
    const bytes = await renderPDF(row, settings);
    const filename = "Fesahat-" + row.id + ".pdf";
    if (!x.email)
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="' + filename + '"',
          "Cache-Control": "private, no-store",
        },
      });
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
      if (process.env.NODE_ENV !== "development") fail("failed", 503);
      console.info("Mock PDF delivery: skipped");
      return { mock: true };
    }
    const title =
      row.lang === "fa" ? "پاسخ آموزشی شما" : "Your educational answer";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: [c.user.email],
        subject: title,
        text: title,
        attachments: [
          { filename, content: Buffer.from(bytes).toString("base64") },
        ],
      }),
    });
    if (!res.ok) fail("failed", 502);
  },
);
