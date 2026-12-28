import { readFile } from "node:fs/promises";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { waiver, type Entry, type Settings } from "./types";
import fa from "@/messages/fa.json";
import en from "@/messages/en.json";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function renderPDF(row: Entry, settings: Settings) {
  const d = row.lang === "fa" ? fa : en;
  const fonts = await Promise.all(
    ["vazirmatn-arabic", "inter-latin"].map(async (name) => {
      const data = await readFile(
        process.cwd() +
          "/node_modules/@fontsource/" +
          name.split("-")[0] +
          "/files/" +
          name +
          "-400-normal.woff2",
      );
      return (
        "@font-face{font-family:" +
        name +
        ";src:url(data:font/woff2;base64," +
        data.toString("base64") +
        ")}"
      );
    }),
  );
  const html = `<!doctype html><html lang="${row.lang}" dir="${row.lang === "fa" ? "rtl" : "ltr"}"><meta charset="utf-8"><style>
 ${fonts.join("")}
 @page{size:A4;margin:20mm 17mm}
 body{font:12pt/1.85 inter-latin,vazirmatn-arabic;color:#162948;overflow-wrap:anywhere}
 header{border-bottom:2px solid #1855ce;padding-bottom:14px;font-size:15pt;color:#1749ad}
 h2{break-after:avoid;font-size:14pt;color:#1749ad}
 p{white-space:pre-wrap;unicode-bidi:plaintext;orphans:3;widows:3}
 strong{display:inline-block;background:#e6eeff;padding:3px 12px;border-radius:8px;margin:12px 0}
 small{display:block;color:#526383}section{break-before:page;border-top:2px solid #1749ad}
 </style><header dir="ltr">Dr. Ehsan Fesahat Educational Platform</header>
 <p>${escape(settings.brand)}</p><strong>${row.kind === "ai" ? d.badgeAI : d.badgeEd}</strong>
 <small>${d.ref} <bdi dir="ltr">${row.id}</bdi> · ${new Date(row.created_at).toLocaleString(row.lang, { timeZone: "UTC" })} UTC</small>
 <h2>${d.question}</h2><p>${escape(row.question)}</p><h2>${d.answer}</h2><p>${escape(row.answer)}</p>
 <section><h2>${d.waiver}</h2><p>${escape(waiver(d.legalText, settings.disclaimer))}</p></section></html>`;
  const browser = await puppeteer.launch({
    executablePath:
      process.env.CHROME_PATH || (await chromium.executablePath()),
    args: process.env.CHROME_PATH ? [] : chromium.args,
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    return await page.pdf({ printBackground: true, preferCSSPageSize: true });
  } finally {
    await browser.close();
  }
}
