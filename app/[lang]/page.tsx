import Portal from "@/components/Portal";
import type { Lang } from "@/lib/types";
export default async function Home({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  return <Portal l={(await params).lang} />;
}
