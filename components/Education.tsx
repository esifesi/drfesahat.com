import { insights } from "@/lib/insights";
import type { CSSProperties } from "react";
import {
  Activity,
  HeartPulse,
  CloudLightning,
  MoonStar,
  CloudRain,
  Repeat2,
  ShieldAlert,
  Focus,
  BookOpenCheck,
  BatteryLow,
  HeartHandshake,
  Link2,
  RefreshCcw,
  Target,
  GraduationCap,
  ExternalLink,
  ArrowUpRight,
  Search,
  CheckCircle2,
  ListChecks,
  Info,
  CircleAlert,
  type LucideIcon,
} from "lucide-react";
import {
  localized,
  topics,
  scholarSearch,
  type TopicContent,
} from "@/lib/education";
import type { Revisions, Lang } from "@/lib/types";

const icons: Record<string, LucideIcon> = {
  stress: CloudLightning,
  panic: HeartPulse,
  anxiety: Activity,
  insomnia: MoonStar,
  depression: CloudRain,
  ocd: Repeat2,
  trauma: ShieldAlert,
  attention: Focus,
  memory: BookOpenCheck,
  burnout: BatteryLow,
  emotion: HeartHandshake,
  addiction: Link2,
  rumination: RefreshCcw,
  motivation: Target,
};
const theme = (topic: TopicContent) =>
  ({
    "--topic-color": topic.color,
    "--topic-tint": topic.tint,
    "--topic-shape": topic.shape,
  }) as CSSProperties;
function TopicIcon({ topic }: { topic: TopicContent }) {
  const Icon = icons[topic.id];
  return (
    <span aria-hidden="true" className="topic-icon">
      <Icon />
    </span>
  );
}
export function ResearchLinks({ q, l }: { q: string; l: Lang }) {
  return (
    <div className="scholar-link-wrap">
      <a
        className="btn scholar-link"
        href={scholarSearch(q || "neuroscience mental health")}
        target="_blank"
        rel="noopener noreferrer"
      >
        <GraduationCap />
        {l === "fa"
          ? "مقالات مرتبط در Google Scholar"
          : "Find related papers on Google Scholar"}
        <ExternalLink size={16} aria-hidden="true" />
      </a>
      <small>
        {l === "fa"
          ? "نتایج در زبانه جدید باز می‌شوند."
          : "Results open in a new tab."}
      </small>
    </div>
  );
}
export function Topics({
  revisions = {},
  l,
  onSelect,
  query = "",
  limit,
}: {
  l: Lang;
  onSelect: (id: string) => void;
  query?: string;
  limit?: number;
  revisions?: Revisions;
}) {
  const norm = (s: string) =>
    s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s‌]/g, "");
  const items = topics.filter(
    (t) =>
      !query ||
      norm(
        [
          ...Object.values(revisions[t.id] || {}),
          ...t.title,
          ...t.description,
          ...t.symptoms.flat(),
          ...t.coping.flat(),
          ...insights[t.id].flat(),
          t.query,
        ].join(" "),
      ).includes(norm(query)),
  );
  if (!items.length) return null;
  return (
    <div className="topic-grid">
      {items.slice(0, limit).map((t) => (
        <button
          type="button"
          className="topic-card"
          style={theme(t)}
          key={t.id}
          data-topic={t.id}
          onClick={() => onSelect(t.id)}
        >
          <div className="topic-card-top">
            <TopicIcon topic={t} />
            <ArrowUpRight className="topic-arrow" aria-hidden="true" />
          </div>
          <strong>{revisions[t.id]?.title || localized(t.title, l)}</strong>
          <p>{revisions[t.id]?.description || localized(t.description, l)}</p>
          <span className="topic-read">
            {l === "fa" ? "علائم و راهکارها" : "Signs and coping tips"}
          </span>
        </button>
      ))}
    </div>
  );
}
export function Topic({
  revisions = {},
  l,
  id,
  ask,
}: {
  l: Lang;
  id: string;
  ask: () => void;
  revisions?: Revisions;
}) {
  const t = topics.find((topic) => topic.id === id);
  if (!t) return null;
  const fa = l === "fa";
  return (
    <section
      className="panel topic-detail stack"
      style={theme(t)}
      data-topic={t.id}
    >
      <div className="topic-detail-heading">
        <TopicIcon topic={t} />
        <div>
          <h2>{revisions[t.id]?.title || localized(t.title, l)}</h2>
          <p>
            {fa
              ? "راهنمای آموزشی سلامت و علوم اعصاب"
              : "Mental health and neuroscience guide"}
          </p>
        </div>
      </div>
      <section className="topic-block">
        <h3>
          <Info />
          {fa ? "چیست؟" : "What is it?"}
        </h3>
        <p>{revisions[t.id]?.description || localized(t.description, l)}</p>
      </section>
      <section className="topic-block">
        <h3>
          <ListChecks />
          {fa ? "نشانه‌های رایج" : "Common signs"}
        </h3>
        <ul className="topic-list">
          {(
            revisions[id]?.symptoms?.split("\n").filter(Boolean) ||
            t.symptoms.map((v) => localized(v, l))
          ).map((s, i) => (
            <li key={i}>
              <span className="topic-bullet" aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </section>
      <section className="topic-block topic-coping">
        <h3>
          <CheckCircle2 />
          {fa ? "راهکارهای عمومی مقابله" : "General coping strategies"}
        </h3>
        <ul className="topic-list">
          {(
            revisions[id]?.coping?.split("\n").filter(Boolean) ||
            t.coping.map((v) => localized(v, l))
          ).map((s, i) => (
            <li key={i}>
              <CheckCircle2 size={18} aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </section>
      <section className="topic-block">
        <h3>{revisions[id]?.prompt || localized(insights[id][0], l)}</h3>
        <p>{revisions[id]?.detail || localized(insights[id][1], l)}</p>
        <h3>{fa ? "برای امتحان کردن" : "Try this"}</h3>
        <p>{revisions[id]?.exercise || localized(insights[id][2], l)}</p>
      </section>
      <section className="topic-help">
        <h3>
          <CircleAlert />
          {fa ? "چه زمانی کمک بگیریم؟" : "When to seek help"}
        </h3>
        <p>{revisions[id]?.help || localized(t.help, l)}</p>
      </section>
      <small>
        {fa
          ? "محتوا آموزشی است؛ نشانه‌ها به‌تنهایی تشخیص نیستند و این راهکارها جایگزین ارزیابی، درمان یا تجویز متخصص دارای مجوز نیستند."
          : "This content is educational. Signs alone do not establish a diagnosis, and these strategies do not replace assessment, treatment or prescribing by a licensed professional."}
      </small>
      <ResearchLinks q={t.query} l={l} />
      <button className="primary" onClick={ask}>
        {fa ? "پرسش آموزشی" : "Ask an educational question"}
      </button>
    </section>
  );
}
export function Research({ l }: { l: Lang }) {
  const fa = l === "fa";
  return (
    <section className="panel stack scholar-panel">
      <div className="scholar-heading">
        <span className="scholar-icon">
          <GraduationCap />
        </span>
        <div>
          <h2>{fa ? "جست‌وجوی پژوهش‌ها" : "Research search"}</h2>
          <p>Google Scholar</p>
        </div>
      </div>
      <p>
        {fa
          ? "موضوع یا عبارت علمی (ترجیحاً انگلیسی) وارد کنید. نتایج واقعی گوگل اسکولار در زبانه جدید باز می‌شوند."
          : "Enter a topic or scientific phrase. Google Scholar search results open in a new tab."}
      </p>
      <form
        className="search scholar-form"
        action="https://scholar.google.com/scholar"
        method="get"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Search aria-hidden="true" />
        <input
          type="search"
          name="q"
          maxLength={200}
          required
          aria-label={fa ? "عبارت جست‌وجو" : "Search query"}
          placeholder={
            fa ? "مثلاً anxiety neuroscience" : "e.g. anxiety neuroscience"
          }
        />
        <button type="submit" className="primary">
          {fa ? "جست‌وجو" : "Search"}
        </button>
      </form>
      <small>
        {fa
          ? "اطلاعات شخصی یا پزشکی را در کادر جست‌وجو وارد نکنید."
          : "Do not enter personal or medical identifiers in the search box."}
      </small>
    </section>
  );
}
export function About({ l, bio }: { l: Lang; bio?: string }) {
  const fa = l === "fa";
  return (
    <section className="panel stack">
      <div className="tag">
        {fa ? "پژوهشگر علوم اعصاب" : "Neuroscience researcher"}
      </div>
      <h2>{fa ? "درباره دکتر احسان فصاحت" : "About Dr. Ehsan Fesahat"}</h2>
      <p>
        {bio ||
          (fa
            ? "دکترای پژوهشی علوم اعصاب، علوم روان‌شناختی و روان‌پزشکی و علوم حرکتی از دانشگاه ورونا، ایتالیا. فعالیت پژوهشی من با تمرکز بر علوم شناختی، یادگیری، توجه، تصمیم‌گیری و روش‌های تحلیل رفتار و داده است. هدف این پلتفرم ارائه دانش علمی قابل فهم به فارسی و انگلیسی است."
            : "Research doctorate in Neuroscience, Psychological and Psychiatric Sciences, and Movement Sciences, University of Verona, Italy. My research focuses on cognition, learning, attention, decision-making, behavioral methods and data analysis. This platform makes scientific knowledge accessible in Persian and English.")}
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
              ? "پژوهش دکتری در بخش داروشناسی؛ اعتبارسنجی سامانه لمسی ارزیابی شناخت در جوندگان، طراحی پارادایم‌های رفتاری، یادگیری مبتنی بر نشانه‌های شنیداری و تحلیل آماری."
              : "Doctoral research in Pharmacology; validation of rodent touchscreen cognitive assessment, behavioral paradigms, auditory cue learning and statistical analysis."}
          </p>
        </li>
        <li>
          {fa
            ? "کارشناسی ارشد میکروبیولوژی صنعتی"
            : "MSc in Industrial Microbiology"}
        </li>
        <li>
          {fa
            ? "کارشناسی زیست‌شناسی سلولی و مولکولی، ژنتیک"
            : "BSc in Cell and Molecular Biology, Genetics"}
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
        className="btn primary"
        target="_blank"
        rel="noopener noreferrer"
        href="https://www.linkedin.com/in/ehsan-fesahat-377566156"
      >
        LinkedIn <ExternalLink />
      </a>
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
