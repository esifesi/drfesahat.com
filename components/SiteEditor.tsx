import { topics, localized } from "@/lib/education";
import { insights } from "@/lib/insights";
import type { Revisions } from "@/lib/types";
import { useState } from "react";
import { standard, zoneFor } from "@/lib/calendar";
import { messages, type UI, googleEnabled } from "@/lib/client";
export default function SiteEditor({
  u,
  save,
}: {
  u: UI;
  save: (v: object) => void;
}) {
  const { l } = u,
    fa = l === "fa",
    data = u.settings.find((x) => x.lang === l)?.site_config;
  const [home, H] = useState(data?.home || {}),
    [hours, S] = useState(data?.schedule ?? standard),
    [result, R] = useState("");
  const [revisions, revise] = useState<Revisions>(data?.revisions || {}),
    [id, choose] = useState(topics[0].id);
  const topic = topics.find((t) => t.id === id)!;
  const defaults = {
    title: localized(topic.title, l),
    description: localized(topic.description, l),
    symptoms: topic.symptoms.map((v) => localized(v, l)).join("\n"),
    coping: topic.coping.map((v) => localized(v, l)).join("\n"),
    help: localized(topic.help, l),
    prompt: localized(insights[id][0], l),
    detail: localized(insights[id][1], l),
    exercise: localized(insights[id][2], l),
  };
  const fields = [
    "name",
    "tag",
    "hero",
    "accent",
    "intro",
    "bio",
    "credit",
  ] as const;
  const labels = fa
    ? [
        "نام سایت",
        "عنوان کوتاه",
        "تیتر اصلی",
        "ادامه تیتر",
        "معرفی صفحه اصلی",
        "متن معرفی درباره من",
        "امضای پایین صفحه",
      ]
    : [
        "Site name",
        "Eyebrow",
        "Headline",
        "Accent",
        "Introduction",
        "About me",
        "Footer credit",
      ];
  const days = fa
    ? ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"]
    : [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        save({
          op: "site",
          lang: l,
          home: Object.fromEntries(
            Object.entries(home).filter(([, v]) => v?.trim()),
          ),
          schedule: hours,
          revisions: Object.fromEntries(
            Object.entries(revisions).map(([id, v]) => [
              id,
              Object.fromEntries(
                Object.entries(v).filter(([, s]) => s?.trim()),
              ),
            ]),
          ),
        });
      }}
    >
      <div className="session-head">
        <h3>{fa ? "تنظیمات نسخه فارسی" : "English site settings"}</h3>
        <a href={fa ? "/en/admin" : "/fa/admin"}>{fa ? "English" : "فارسی"}</a>
      </div>
      <p>
        {fa
          ? "این تنظیمات فقط برای همین زبان ذخیره می‌شوند. برای بازگرداندن متن پیش‌فرض، کادر را خالی بگذارید."
          : "Changes apply to this language only. Leave a field empty to restore the default."}
      </p>
      {fields.map((k, i) => (
        <label key={k}>
          {labels[i]}
          <textarea
            rows={k === "bio" ? 5 : 2}
            maxLength={[70, 100, 70, 70, 400, 1600, 150][i]}
            value={home[k] || ""}
            placeholder={k === "bio" ? "…" : messages[l][k]}
            onChange={(e) => H({ ...home, [k]: e.target.value })}
          />
        </label>
      ))}
      <details>
        <summary>
          {fa ? "ویرایش ۱۴ موضوع دانشنامه" : "Edit the 14 reference topics"}
        </summary>
        <div className="stack">
          <select
            value={id}
            onChange={(e) => choose(e.target.value)}
            aria-label={u.d.knowledge}
          >
            {topics.map((t) => (
              <option value={t.id} key={t.id}>
                {localized(t.title, l)}
              </option>
            ))}
          </select>
          <small>
            {fa
              ? "برای نشانه‌ها و راهکارها هر مورد را در یک خط بنویسید. متن را پیش از ذخیره از نظر علمی بررسی کنید."
              : "Use one line per sign or strategy. Review accuracy before saving."}
          </small>
          {(Object.keys(defaults) as (keyof typeof defaults)[]).map((k, i) => (
            <label key={k}>
              {
                (fa
                  ? [
                      "عنوان",
                      "معرفی",
                      "نشانه‌ها",
                      "راهکارها",
                      "مراجعه به متخصص",
                      "پرسش",
                      "پاسخ",
                      "تمرین",
                    ]
                  : [
                      "Title",
                      "Overview",
                      "Signs",
                      "Strategies",
                      "Seeking help",
                      "Question",
                      "Answer",
                      "Exercise",
                    ])[i]
              }
              <textarea
                rows={i === 0 ? 2 : 4}
                maxLength={[100, 600, 1000, 1000, 500, 250, 700, 600][i]}
                value={revisions[id]?.[k] ?? defaults[k]}
                onChange={(e) =>
                  revise({
                    ...revisions,
                    [id]: { ...revisions[id], [k]: e.target.value },
                  })
                }
              />
            </label>
          ))}
          <button
            type="button"
            onClick={() => {
              if (
                confirm(fa ? "تغییرات این موضوع پاک شود؟" : "Reset this topic?")
              )
                revise({ ...revisions, [id]: {} });
            }}
          >
            {fa ? "بازگرداندن متن اصلی" : "Reset this topic"}
          </button>
        </div>
      </details>
      <h3>
        {fa ? "ساعت پذیرش به وقت تهران" : "Booking hours in Berlin"} ·{" "}
        <bdi>{zoneFor(fa)}</bdi>
      </h3>
      <label>
        <input
          type="checkbox"
          checked={hours.paused}
          onChange={(e) => S({ ...hours, paused: e.target.checked })}
        />{" "}
        {fa ? "توقف موقت درخواست‌های جدید" : "Pause new requests"}
      </label>
      <div className="desk-filters">
        {(["start", "end"] as const).map((k, i) => (
          <label key={k}>
            {
              (fa
                ? ["شروع از ساعت", "شروع قبل از ساعت"]
                : ["Starts from", "Starts before"])[i]
            }
            <input
              type="number"
              required
              min={i}
              max={23 + i}
              value={hours[k]}
              onChange={(e) => S({ ...hours, [k]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <p>
        {fa
          ? "زمان‌های شروع در تهران روی دقیقهٔ ۳۰ هستند. تغییر برنامه نوبت‌های قبلی را لغو نمی‌کند."
          : "Sessions start on the hour. Changes do not cancel existing appointments."}
      </p>
      <div className="flex flex-wrap gap-3">
        {(fa ? [6, 0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 0]).map((i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={hours.days.includes(i)}
              onChange={(e) =>
                S({
                  ...hours,
                  days: e.target.checked
                    ? [...hours.days, i]
                    : hours.days.filter((n) => n !== i),
                })
              }
            />{" "}
            {days[i]}
          </label>
        ))}
      </div>
      {(!hours.days.length || hours.start >= hours.end) && (
        <p role="alert">
          {fa
            ? "روز و بازه معتبر را انتخاب کنید."
            : "Select valid working days and hours."}
        </p>
      )}
      {data === undefined && (
        <p>
          {fa
            ? "ابتدا admin-v5.sql را در Supabase اجرا کنید."
            : "Apply admin-v5.sql in Supabase first."}
        </p>
      )}
      <button
        disabled={
          data === undefined ||
          !hours.days.length ||
          hours.start >= hours.end ||
          u.busy
        }
        className="primary"
      >
        {u.d.save}
      </button>
      <button
        type="button"
        onClick={async () =>
          R(
            (await googleEnabled().catch(() => false))
              ? fa
                ? "ورود با گوگل فعال است"
                : "Google provider enabled"
              : fa
                ? "فعال بودن گوگل تأیید نشد"
                : "Google provider not detected",
          )
        }
      >
        {fa ? "بررسی فعال بودن ورود گوگل" : "Check Google sign-in"}
      </button>
      <output>{result}</output>
    </form>
  );
}
