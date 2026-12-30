export type Lang = "fa" | "en";
export type Dict = typeof import("../messages/en.json");
export const permissions = ["inbox", "voice", "draft", "knowledge"] as const;
export type Profile = {
  consent_at: string | null;
  id: string;
  email: string;
  role: "user" | "staff" | "super_admin";
  permissions: string[];
  name: string;
};
export type Entry = {
  id: string;
  lang: Lang;
  question: string;
  answer: string;
  kind: "ai" | "private" | "faq" | "article" | "qa";
  state: "pending" | "draft" | "review" | "published" | "answered";
  created_at: string;
  audio: string | null;
  owner: string | null;
};
export type Revisions = Record<
  string,
  Partial<
    Record<
      | "title"
      | "description"
      | "symptoms"
      | "coping"
      | "help"
      | "prompt"
      | "detail"
      | "exercise",
      string
    >
  >
>;
export type Settings = {
  site_config?: {
    revisions?: Revisions;
    home?: Partial<
      Record<
        "name" | "tag" | "hero" | "accent" | "intro" | "credit" | "bio",
        string
      >
    >;
    schedule?: import("./calendar").Schedule;
  };
  lang: Lang;
  brand: string;
  disclaimer: string;
  notice: string;
};
export const models = {
  openai: ["gpt-4.1-mini", "gpt-4.1"],
  gemini: ["gemini-2.5-flash", "gemini-2.5-pro"],
  anthropic: ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
};
export type Provider = keyof typeof models;
export type Connection = { provider: Provider; model: string; key: string };
// Retain the six required paragraphs if an editor removes any of them.
export function waiver(required: string, edited?: string) {
  const custom = edited?.trim() || "";
  return [
    custom,
    ...required.split("\n").filter((line) => !custom.includes(line)),
  ]
    .filter(Boolean)
    .join("\n");
}
export const seconds = Math.min(
  600,
  Number(process.env.NEXT_PUBLIC_MAX_SECONDS) || 180,
);
export const bytes =
  Math.min(10, Number(process.env.NEXT_PUBLIC_MAX_MB) || 5) * 1048576;
