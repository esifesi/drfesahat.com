import "../globals.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/700.css";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Dr. Ehsan Fesahat | دکتر احسان فصاحت",
  icons: { icon: "/icon.svg" },
};
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "fa" && lang !== "en") notFound();
  return (
    <html lang={lang} dir={lang === "fa" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
