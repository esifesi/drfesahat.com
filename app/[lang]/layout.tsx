import "../globals.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/700.css";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Dr. Ehsan Fesahat | دکتر احسان فصاحت",
  icons: {
    icon: [
      { url: "/ef-icons/tab-32.png", sizes: "32x32", type: "image/png" },
      { url: "/ef-icons/tab-48.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.ico?ef=1",
    apple: { url: "/apple-touch-icon.png?ef=1", sizes: "180x180", type: "image/png" },
  },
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
