import { createBrowserClient } from "@supabase/ssr";
import type { Dict, Lang, Profile, Settings } from "./types";
import fa from "@/messages/fa.json";
import en from "@/messages/en.json";
export const messages = { fa, en };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const db = url && key ? createBrowserClient(url, key) : null;
export async function api(body: object, path = "action") {
  const res = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok)
    throw Error((await res.json().catch(() => ({}))).error || "failed");
  return res.headers.get("content-type")?.includes("pdf")
    ? res.blob()
    : res.json();
}
export type UI = {
  l: Lang;
  d: Dict;
  p: Profile | null;

  settings: Settings[];
  go: (t: string) => void;
  refresh: () => void;
  run: (f: () => Promise<unknown>) => Promise<void>;
  busy: boolean;
};
export function clearKeys(uid: string) {
  for (const s of [sessionStorage, localStorage]) s.removeItem("key:" + uid);
}
export async function googleEnabled() {
  if (!url || !key) return false;
  const response = await fetch(url + "/auth/v1/settings", {
    headers: { apikey: key },
    cache: "no-store",
  });
  return response.ok && (await response.json()).external?.google === true;
}
