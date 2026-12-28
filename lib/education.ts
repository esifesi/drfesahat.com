import type { Lang } from "./types";
type Pair = [string, string];
export const topics: {
  id: string;
  title: Pair;
  description: Pair;
  query: string;
}[] = [
  {
    id: "stress",
    title: ["استرس", "Stress"],
    description: [
      "استرس پاسخ طبیعی مغز و بدن به فشارها و تغییرات است. پژوهش‌ها ارتباط آن را با توجه، خواب، تنظیم هیجان و محور هورمونی استرس بررسی می‌کنند.",
      "Stress is the brain and body's response to demands and change. Research examines its effects on attention, sleep, emotion regulation and hormonal stress systems.",
    ],
    query: "stress neuroscience stress response",
  },
  {
    id: "panic",
    title: ["پنیک و حمله هراس", "Panic attacks"],
    description: [
      "حمله هراس دوره‌ای از ترس شدید همراه با نشانه‌های جسمانی است. پژوهشگران پردازش نشانه‌های بدن و مدارهای ترس را مطالعه می‌کنند. نشانه‌های جسمانی جدید یا شدید نیازمند بررسی پزشکی هستند.",
      "A panic attack is an episode of intense fear with physical symptoms. Researchers study bodily signal perception and fear circuits. New or severe physical symptoms require medical assessment.",
    ],
    query: "panic disorder interoception fear neuroscience",
  },
  {
    id: "anxiety",
    title: ["اضطراب", "Anxiety"],
    description: [
      "اضطراب می‌تواند با انتظار خطر و نگرانی درباره آینده همراه باشد. مطالعه شبکه‌های توجه، تشخیص تهدید و تنظیم هیجان به فهم سازوکارهای آن کمک می‌کند.",
      "Anxiety can involve anticipation of danger and worry about the future. Research on attention, threat detection and emotion regulation helps explain its mechanisms.",
    ],
    query: "anxiety threat processing emotion regulation neuroscience",
  },
  {
    id: "insomnia",
    title: ["بی‌خوابی", "Insomnia"],
    description: [
      "بی‌خوابی می‌تواند شامل دشواری در شروع خواب یا حفظ آن باشد. ریتم شبانه‌روزی، برانگیختگی و فرایندهای تنظیم خواب از محورهای پژوهش‌اند.",
      "Insomnia can involve difficulty falling or staying asleep. Circadian rhythms, arousal and sleep regulation are important research areas.",
    ],
    query: "insomnia sleep regulation circadian neuroscience",
  },
  {
    id: "depression",
    title: ["افسردگی", "Depression"],
    description: [
      "افسردگی ممکن است با تغییر خلق، علاقه، انرژی و تمرکز همراه باشد. پژوهش‌های علوم اعصاب به شبکه‌های هیجان و پاداش می‌پردازند.",
      "Depression may involve changes in mood, interest, energy and concentration. Neuroscience research examines emotion and reward networks.",
    ],
    query: "depression reward emotion neuroscience",
  },
  {
    id: "ocd",
    title: ["وسواس فکری-عملی", "Obsessive-compulsive disorder"],
    description: [
      "وسواس فکری و رفتارهای اجباری می‌توانند وقت‌گیر و آزاردهنده باشند. پژوهش‌ها به یادگیری عادت، کنترل شناختی و پردازش عدم قطعیت می‌پردازند.",
      "Intrusive obsessions and compulsive behaviors can be distressing and time-consuming. Research examines habit learning, cognitive control and uncertainty.",
    ],
    query: "obsessive compulsive disorder habit learning neuroscience",
  },
  {
    id: "trauma",
    title: ["آسیب روانی و PTSD", "Trauma & PTSD"],
    description: [
      "تجربه آسیب‌زا ممکن است بر خواب، حافظه و احساس امنیت تأثیر بگذارد. مطالعه یادگیری ترس و حافظه به درک واکنش‌های پس از آسیب کمک می‌کند.",
      "Traumatic experiences may affect sleep, memory and perceived safety. Research on fear learning and memory helps clarify post-trauma responses.",
    ],
    query: "posttraumatic stress disorder fear memory neuroscience",
  },
  {
    id: "attention",
    title: ["توجه و تمرکز", "Attention & concentration"],
    description: [
      "توجه به انتخاب اطلاعات مرتبط در محیط کمک می‌کند و با خواب، انگیزه و بار شناختی ارتباط دارد.",
      "Attention helps select relevant information and is influenced by sleep, motivation and cognitive load.",
    ],
    query: "attention cognitive control neuroscience",
  },
  {
    id: "memory",
    title: ["حافظه و یادگیری", "Memory & learning"],
    description: [
      "حافظه مجموعه‌ای از فرایندهای رمزگذاری، تثبیت و بازیابی اطلاعات است. پژوهش‌ها نقش هیپوکامپ و خواب را بررسی می‌کنند.",
      "Memory involves encoding, consolidation and retrieval. Research investigates the hippocampus and sleep.",
    ],
    query: "memory learning hippocampus sleep neuroscience",
  },
  {
    id: "burnout",
    title: ["فرسودگی شغلی", "Occupational burnout"],
    description: [
      "فرسودگی شغلی در زمینه فشار مزمن محیط کار بررسی می‌شود. عوامل سازمانی و منابع حمایتی در پژوهش‌های سلامت شغلی اهمیت دارند.",
      "Burnout is studied in the context of chronic workplace stress. Organizational conditions and support resources are central to occupational health research.",
    ],
    query: "occupational burnout workplace stress systematic review",
  },
  {
    id: "emotion",
    title: ["تنظیم هیجان", "Emotion regulation"],
    description: [
      "تنظیم هیجان شامل شیوه‌هایی است که افراد تجربه و ابراز هیجان خود را مدیریت می‌کنند. این فرایند وابسته به زمینه و شبکه‌های مغزی متعددی است.",
      "Emotion regulation involves how people manage emotional experiences and expression. It depends on context and multiple brain networks.",
    ],
    query: "emotion regulation neuroscience cognitive control",
  },
  {
    id: "addiction",
    title: ["وابستگی و رفتار اعتیادی", "Addiction & dependence"],
    description: [
      "پژوهش‌های وابستگی نقش یادگیری، پاداش، استرس و محیط را بررسی می‌کنند. وابستگی موضوعی پیچیده است که می‌تواند نیازمند حمایت تخصصی باشد.",
      "Addiction research examines learning, reward, stress and environment. Dependence is complex and may require specialist support.",
    ],
    query: "addiction reward learning neuroscience",
  },
  {
    id: "rumination",
    title: ["نشخوار فکری", "Rumination"],
    description: [
      "نشخوار فکری به تکرار الگوهای فکری درباره نگرانی‌ها یا تجربه‌های منفی اشاره دارد. پژوهش‌ها ارتباط آن را با توجه و خلق بررسی می‌کنند.",
      "Rumination refers to repetitive thinking about concerns or negative experiences. Studies examine its relationship with attention and mood.",
    ],
    query: "rumination attention mood neuroscience",
  },
  {
    id: "motivation",
    title: ["انگیزه و اهمال‌کاری", "Motivation & procrastination"],
    description: [
      "انگیزه و به‌تعویق‌انداختن کارها با ارزش‌گذاری پاداش، انتظارات و تنظیم رفتار مرتبط‌اند و در علوم شناختی مطالعه می‌شوند.",
      "Motivation and procrastination relate to reward valuation, expectations and behavioral regulation in cognitive science.",
    ],
    query: "motivation procrastination cognitive neuroscience",
  },
];
export const localized = (p: Pair, l: Lang) => p[l === "fa" ? 0 : 1];
export const researchLinks = (q: string) => [
  {
    name: "PubMed",
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(q),
  },
  {
    name: "Europe PMC",
    url: "https://europepmc.org/search?query=" + encodeURIComponent(q),
  },
  {
    name: "Google Scholar",
    url: "https://scholar.google.com/scholar?q=" + encodeURIComponent(q),
  },
  { name: "Cochrane Library", url: "https://www.cochranelibrary.com/search" },
  { name: "NIMH", url: "https://www.nimh.nih.gov/health/topics" },
  { name: "WHO", url: "https://www.who.int/health-topics/mental-health" },
];
