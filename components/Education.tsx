import { useState } from "react";
import { BookOpen, ExternalLink, BrainCircuit } from "lucide-react";
import { localized, topics, researchLinks } from "@/lib/education";
import type { Lang } from "@/lib/types";
export function ResearchLinks({ q, l }: { q: string; l: Lang }) {
  return (
    <div className="flex flex-wrap gap-2">
      <p className="w-full">
        {l === "fa"
          ? "منابع پژوهشی و آموزشی"
          : "Research and education sources"}
      </p>
      {researchLinks(q).map((r) => (
        <a
          className="btn"
          key={r.name}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {r.name}
          <ExternalLink size={16} />
        </a>
      ))}
    </div>
  );
}
export function Topics({
  l,
  onSelect,
  query = "",
}: {
  l: Lang;
  onSelect: (id: string) => void;
  query?: string;
}) {
  const norm = (s: string) =>
    s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s‌]/g, "");
  const items = topics.filter(
    (t) =>
      !query ||
      norm([...t.title, ...t.description, t.query].join(" ")).includes(
        norm(query),
      ),
  );
  return (
    <div className="tiles">
      {items.map((t) => (
        <button className="tile" key={t.id} onClick={() => onSelect(t.id)}>
          <BrainCircuit />
          <strong>{localized(t.title, l)}</strong>
        </button>
      ))}
    </div>
  );
}
export function Topic({
  l,
  id,
  ask,
}: {
  l: Lang;
  id: string;
  ask: () => void;
}) {
  const t = topics.find((t) => t.id === id);
  if (!t) return null;
  return (
    <section className="panel stack">
      <h2>{localized(t.title, l)}</h2>
      <p>{localized(t.description, l)}</p>
      <p>
        {l === "fa"
          ? "این معرفی برای آشنایی علمی است و ابزار تشخیص یا درمان نیست. در صورت علائم حاد یا نگرانی پزشکی، از متخصص دارای مجوز کمک بگیرید."
          : "This overview is educational and is not a diagnosis or treatment. Seek a licensed clinician for acute symptoms or medical concerns."}
      </p>
      <ResearchLinks q={t.query} l={l} />
      <button className="primary" onClick={ask}>
        {l === "fa" ? "پرسش آموزشی" : "Ask an educational question"}
      </button>
    </section>
  );
}
export function Research({ l }: { l: Lang }) {
  const [q, Q] = useState("");
  const [term, T] = useState("");
  return (
    <section className="panel stack">
      <h2>
        <BookOpen /> {l === "fa" ? "جست‌وجوی پژوهش‌ها" : "Research search"}
      </h2>
      <p>
        {l === "fa"
          ? "عبارت علمی (ترجیحاً انگلیسی) وارد کنید. پیوندها جست‌وجوی واقعی هر پایگاه را در زبانه جدید باز می‌کنند."
          : "Enter a scientific search term. Links open the actual database search in a new tab."}
      </p>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          T(q.trim());
        }}
      >
        <input
          value={q}
          maxLength={200}
          onChange={(e) => Q(e.target.value)}
          placeholder={
            l === "fa"
              ? "مثلاً anxiety neuroscience"
              : "e.g. anxiety neuroscience"
          }
        />
        <button className="primary">{l === "fa" ? "جست‌وجو" : "Search"}</button>
      </form>
      <ResearchLinks q={term || "neuroscience mental health"} l={l} />
    </section>
  );
}
export function About({ l }: { l: Lang }) {
  const fa = l === "fa";
  return (
    <section className="panel stack">
      <div className="tag">
        {fa ? "پژوهشگر علوم اعصاب" : "Neuroscience researcher"}
      </div>
      <h2>{fa ? "دکتر احسان فصاحت" : "Dr. Ehsan Fesahat"}</h2>
      <p>
        {fa
          ? "دکترای پژوهشی علوم اعصاب، علوم روان‌شناختی و روان‌پزشکی و علوم حرکتی از دانشگاه ورونا، ایتالیا. فعالیت پژوهشی من با تمرکز بر علوم شناختی، یادگیری، توجه، تصمیم‌گیری و روش‌های تحلیل رفتار و داده است. هدف این پلتفرم ارائه دانش علمی قابل فهم به فارسی و انگلیسی است."
          : "Research doctorate in Neuroscience, Psychological and Psychiatric Sciences, and Movement Sciences, University of Verona, Italy. My research focuses on cognition, learning, attention, decision-making, behavioral methods and data analysis. This platform makes scientific knowledge accessible in Persian and English."}
      </p>
      <h3>{fa ? "تحصیلات و پژوهش" : "Education and research"}</h3>
      <ul className="list-disc ps-6 space-y-3">
        <li>
          <strong>
            {fa
              ? "۲۰۲۳–۲۰۲۵ • دانشگاه ورونا"
              : "2023–2025 · University of Verona"}
          </strong>
          <p>
            {fa
              ? "پژوهش دکتری تحت راهنمایی پروفسور کریستیانو کیامولرا در بخش داروشناسی؛ اعتبارسنجی سامانه لمسی ارزیابی شناخت در جوندگان، طراحی پارادایم‌های رفتاری، یادگیری مبتنی بر نشانه‌های شنیداری و تحلیل آماری."
              : "Doctoral research supervised by Prof. Cristiano Chiamulera in Pharmacology; validation of rodent touchscreen cognitive assessment, behavioral paradigms, auditory cue learning and statistical analysis."}
          </p>
        </li>
        <li>
          <strong>
            {fa
              ? "۲۰۱۸–۲۰۲۲ • دانشگاه آزاد شیراز"
              : "2018–2022 · Azad University of Shiraz"}
          </strong>
          <p>
            {fa
              ? "کارشناسی ارشد میکروبیولوژی صنعتی؛ پژوهش اثر قارچ‌های میکوریزا بر ترکیبات زیست‌فعال گونه‌های مریم‌گلی با همکاری سازمان تحقیقات کشاورزی فارس."
              : "MSc in Industrial Microbiology; research on mycorrhizal effects on bioactive compounds in Salvia species, in collaboration with the Fars agricultural research organization."}
          </p>
        </li>
        <li>
          <strong>
            {fa
              ? "۲۰۱۳–۲۰۱۷ • دانشگاه آزاد زرقان"
              : "2013–2017 · Azad University of Zarghan"}
          </strong>
          <p>
            {fa
              ? "کارشناسی ژنتیک و زیست‌شناسی سلولی و مولکولی."
              : "BSc in Genetics, Molecular and Cellular Biology."}
          </p>
        </li>
      </ul>
      <h3>{fa ? "آموزش تخصصی و تجربه" : "Training and experience"}</h3>
      <p>
        {fa
          ? "آموزش علوم حیوانات آزمایشگاهی در سال ۲۰۲۴، میکروسکوپی فلورسانس و کانفوکال، تکنیک‌های آزمایشگاهی و تحلیل آماری با GraphPad Prism و آشنایی با Python. سابقه فعالیت به‌عنوان تکنسین داروخانه در ایران (۲۰۲۰–۲۰۲۲). ارائه پوستر در روز پژوهشگران دکتری NBFC دانشگاه پادووا در مه ۲۰۲۵ و شرکت در نشست‌های علمی."
          : "Laboratory animal science training in 2024, fluorescence and confocal microscopy, laboratory techniques, statistical analysis with GraphPad Prism and familiarity with Python. Pharmacy technician experience in Iran (2020–2022). Poster presentation at the NBFC PhD Day, University of Padua, May 2025, and participation in scientific meetings."}
      </p>
      <h3>{fa ? "زبان‌ها" : "Languages"}</h3>
      <p>
        {fa
          ? "فارسی (زبان مادری)، انگلیسی (C1)، ایتالیایی (B2)، مطابق رزومه."
          : "Persian (native), English (C1), Italian (B2), as stated in the CV."}
      </p>
      <a
        className="btn"
        href="https://www.instagram.com/doctor_ehsan_fesahat/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Instagram
      </a>
      <p>
        {fa
          ? "این پلتفرم آموزشی است. مدرک دکتری پژوهشی به‌خودی‌خود مجوز تشخیص یا درمان بالینی نیست."
          : "This is an educational platform. A research doctorate does not itself confer a license to diagnose or treat clinically."}
      </p>
    </section>
  );
}
