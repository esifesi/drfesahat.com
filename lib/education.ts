import type { Lang } from "./types";
type Pair = [string, string];

export type TopicContent = {
  id: string;
  title: Pair;
  description: Pair;
  symptoms: Pair[];
  coping: Pair[];
  help: Pair;
  query: string;
  color: string;
  tint: string;
  shape: string;
};

// Public-facing educational summaries, not diagnostic criteria or personalized advice.
// Editorial references are recorded in HEALTH-REFERENCES.md.
export const topics: TopicContent[] = [
  {
    id: "stress",
    title: ["استرس", "Stress"],
    description: [
      "پاسخ طبیعی مغز و بدن به فشارها و تغییرات؛ اگر طولانی شود، ممکن است سلامت و عملکرد روزانه را تحت تأثیر قرار دهد.",
      "The brain and body's response to demands or change. Persistent stress can affect well-being and daily functioning.",
    ],
    symptoms: [
      ["تنش عضلانی، سردرد یا خستگی", "Muscle tension, headaches or fatigue"],
      [
        "زودرنجی، نگرانی و دشواری تمرکز",
        "Irritability, worry or difficulty concentrating",
      ],
      ["تغییر در کیفیت خواب", "Changes in sleep quality"],
    ],
    coping: [
      [
        "عوامل فشارزا را بنویسید و کارها را به گام‌های قابل مدیریت تقسیم کنید.",
        "Identify stressors and break tasks into manageable steps.",
      ],
      [
        "برای استراحت، فعالیت بدنی متناسب و خواب منظم زمان بگذارید.",
        "Make time for breaks, suitable physical activity and regular sleep.",
      ],
      [
        "با فردی مورد اعتماد صحبت کنید و برای مشکلات قابل تغییر کمک بخواهید.",
        "Talk to a trusted person and seek support with practical problems.",
      ],
    ],
    help: [
      "اگر فشار مزمن شده یا زندگی روزانه را مختل می‌کند، با متخصص دارای مجوز مشورت کنید.",
      "If stress persists or disrupts daily life, seek advice from a licensed professional.",
    ],
    query: "stress management neuroscience stress response review",
    color: "#b45309",
    tint: "#fff2d6",
    shape: "18px 50% 50% 50%",
  },
  {
    id: "panic",
    title: ["پنیک و حمله هراس", "Panic attacks"],
    description: [
      "موج ناگهانی ترس شدید همراه با نشانه‌های جسمانی. تجربه یک حمله به‌تنهایی به معنای اختلال پنیک نیست.",
      "A sudden surge of intense fear with physical sensations. An isolated attack does not establish panic disorder.",
    ],
    symptoms: [
      ["تپش قلب، لرزش یا تعریق", "Racing heart, shaking or sweating"],
      ["احساس تنگی نفس، سرگیجه یا تهوع", "Breathlessness, dizziness or nausea"],
      ["ترس شدید از دست دادن کنترل", "Intense fear of losing control"],
    ],
    coping: [
      [
        "در جای امن بنشینید و بدون حبس نفس، آرام و راحت نفس بکشید.",
        "Sit somewhere safe and breathe gently without holding your breath.",
      ],
      [
        "توجهتان را به محیط حاضر و احساس تماس پا با زمین برگردانید.",
        "Reconnect with your surroundings and the sensation of your feet on the floor.",
      ],
      [
        "برای حملات تکرارشونده درباره ارزیابی و درمان شناختی‌رفتاری (CBT) با متخصص صحبت کنید.",
        "For recurring attacks, discuss assessment and cognitive behavioral therapy (CBT) with a clinician.",
      ],
    ],
    help: [
      "درد جدید یا شدید قفسه سینه، تنگی نفس شدید یا غش را پنیک فرض نکنید؛ فوراً کمک پزشکی بگیرید.",
      "Do not assume new or severe chest pain, severe breathing difficulty or fainting is panic; seek urgent medical help.",
    ],
    query: "panic attacks panic disorder cognitive behavioral therapy review",
    color: "#be123c",
    tint: "#ffe4ea",
    shape: "50%",
  },
  {
    id: "anxiety",
    title: ["اضطراب", "Anxiety"],
    description: [
      "نگرانی یا انتظار خطر که ممکن است موقت باشد؛ اضطراب مداوم و مختل‌کننده نیازمند بررسی است.",
      "Worry or anticipation of threat can be temporary. Persistent, disruptive anxiety warrants evaluation.",
    ],
    symptoms: [
      ["نگرانی مکرر و بی‌قراری", "Recurring worry and restlessness"],
      ["تنش جسمانی و مشکل تمرکز", "Physical tension and trouble focusing"],
      [
        "پرهیز از برخی موقعیت‌ها یا دشواری خواب",
        "Avoiding some situations or difficulty sleeping",
      ],
    ],
    coping: [
      [
        "نگرانی‌ها را یادداشت کنید و موارد قابل حل را از موارد خارج از کنترل جدا کنید.",
        "Write down worries and separate solvable concerns from those outside your control.",
      ],
      [
        "خواب منظم، تحرک متناسب و کاهش مصرف بیش از حد کافئین را در نظر بگیرید.",
        "Prioritize regular sleep, suitable activity and avoiding excessive caffeine.",
      ],
      [
        "برای اضطراب پایدار، از متخصص درباره گزینه‌های درمانی مانند CBT سؤال کنید.",
        "For persistent anxiety, ask a professional about treatments such as CBT.",
      ],
    ],
    help: [
      "اگر نگرانی شدید است یا مانع کار، تحصیل یا روابط می‌شود، ارزیابی حرفه‌ای بگیرید.",
      "Seek professional evaluation when worry is severe or interferes with work, study or relationships.",
    ],
    query: "anxiety disorders cognitive behavioral therapy systematic review",
    color: "#6d28d9",
    tint: "#f1e9ff",
    shape: "30% 60% 35% 50%",
  },
  {
    id: "insomnia",
    title: ["بی‌خوابی", "Insomnia"],
    description: [
      "دشواری در به خواب رفتن، حفظ خواب یا بیدار شدن زودهنگام همراه با پیامدهای روزانه.",
      "Difficulty initiating or maintaining sleep, or waking too early, with daytime consequences.",
    ],
    symptoms: [
      ["طولانی شدن زمان به خواب رفتن", "Taking a long time to fall asleep"],
      ["بیداری‌های مکرر یا زودهنگام", "Frequent awakenings or early waking"],
      ["خستگی روزانه یا افت تمرکز", "Daytime fatigue or reduced concentration"],
    ],
    coping: [
      [
        "ساعت بیداری نسبتاً ثابت و محیط خواب آرام، تاریک و راحت داشته باشید.",
        "Keep a consistent wake time and a comfortable, quiet, dark sleeping space.",
      ],
      [
        "کافئین و الکل نزدیک ساعت خواب را محدود کنید و از فعالیت آرام قبل از خواب کمک بگیرید.",
        "Limit caffeine and alcohol near bedtime and use a relaxing wind-down routine.",
      ],
      [
        "برای بی‌خوابی طولانی درباره درمان شناختی‌رفتاری بی‌خوابی (CBT-I) با پزشک گفت‌وگو کنید.",
        "For long-term insomnia, ask a clinician about cognitive behavioral therapy for insomnia (CBT-I).",
      ],
    ],
    help: [
      "اگر مشکل خواب ادامه دارد، خواب‌آلودگی روزانه شدید است یا وقفه تنفسی در خواب دارید، ارزیابی پزشکی بگیرید.",
      "Seek medical evaluation for persistent insomnia, marked daytime sleepiness or breathing pauses during sleep.",
    ],
    query: "insomnia cognitive behavioral therapy CBT-I systematic review",
    color: "#4338ca",
    tint: "#e9eaff",
    shape: "48% 48% 18% 18%",
  },
  {
    id: "depression",
    title: ["افسردگی", "Depression"],
    description: [
      "اختلالی که می‌تواند خلق، علاقه، انرژی و عملکرد روزانه را تحت تأثیر قرار دهد.",
      "A condition that can affect mood, interest, energy and everyday functioning.",
    ],
    symptoms: [
      [
        "خلق پایین یا کاهش علاقه برای مدت طولانی",
        "Persistent low mood or reduced interest",
      ],
      ["تغییر خواب، اشتها یا انرژی", "Changes in sleep, appetite or energy"],
      [
        "احساس ناامیدی یا دشواری تمرکز",
        "Hopelessness or trouble concentrating",
      ],
    ],
    coping: [
      [
        "روتین روزانه ساده و هدف‌های کوچک و واقع‌بینانه را امتحان کنید.",
        "Try a simple daily routine and small, realistic goals.",
      ],
      [
        "با افراد مورد اعتماد در ارتباط بمانید و در حد توان فعالیت کنید.",
        "Stay connected to trusted people and participate in activity as able.",
      ],
      [
        "برای بررسی گزینه‌های روان‌درمانی و مراقبت پزشکی به متخصص مراجعه کنید.",
        "Consult a professional about psychotherapy and medical care options.",
      ],
    ],
    help: [
      "در صورت افکار آسیب به خود یا خطر فوری، تنها نمانید و فوراً از خدمات اورژانس محلی یا یک فرد قابل اعتماد کمک بگیرید.",
      "If thoughts of self-harm or immediate danger arise, reach out to a trusted person and obtain urgent local emergency support.",
    ],
    query:
      "depression symptoms psychotherapy behavioral activation systematic review",
    color: "#0369a1",
    tint: "#dff3ff",
    shape: "50% 20% 50% 20%",
  },
  {
    id: "ocd",
    title: ["وسواس فکری-عملی", "Obsessive-compulsive disorder"],
    description: [
      "افکار ناخواسته یا رفتارهای اجباری تکرارشونده که ممکن است زمان‌بر و مختل‌کننده باشند.",
      "Recurring intrusive thoughts or compulsive behaviors that can consume time and disrupt daily life.",
    ],
    symptoms: [
      [
        "افکار یا تصاویر ذهنی مزاحم و ناخواسته",
        "Unwanted intrusive thoughts or images",
      ],
      [
        "وارسی، شست‌وشو یا اعمال ذهنی تکراری",
        "Repeated checking, washing or mental rituals",
      ],
      [
        "اضطراب و صرف زمان زیاد برای انجام اجبارها",
        "Distress and significant time spent on compulsions",
      ],
    ],
    coping: [
      [
        "الگوهای وسواس و اجبار را بدون سرزنش خود یادداشت کنید.",
        "Recognize patterns of obsessions and compulsions without self-blame.",
      ],
      [
        "از اطرافیان حمایت بخواهید و درباره اطمینان‌خواهی مکرر با متخصص صحبت کنید.",
        "Seek support and discuss repeated reassurance-seeking with a professional.",
      ],
      [
        "درباره درمان شناختی‌رفتاری همراه با مواجهه و جلوگیری از پاسخ (ERP) با درمانگر آموزش‌دیده مشورت کنید.",
        "Ask a trained clinician about CBT with exposure and response prevention (ERP).",
      ],
    ],
    help: [
      "اگر افکار و اجبارها زندگی را مختل کرده‌اند، از متخصص سلامت روان کمک بگیرید.",
      "If obsessions or compulsions interfere with everyday life, seek mental health care.",
    ],
    query:
      "obsessive compulsive disorder exposure response prevention systematic review",
    color: "#0f766e",
    tint: "#dcf8f2",
    shape: "26% 26% 50% 50%",
  },
  {
    id: "trauma",
    title: ["آسیب روانی و PTSD", "Trauma & PTSD"],
    description: [
      "پس از رویدادی آسیب‌زا ممکن است واکنش‌های روانی رخ دهد؛ تداوم برخی واکنش‌ها با اختلال استرس پس از سانحه مرتبط است.",
      "Psychological reactions can follow trauma; certain persistent, impairing reactions may be associated with PTSD.",
    ],
    symptoms: [
      ["کابوس یا خاطرات مزاحم", "Nightmares or intrusive memories"],
      [
        "پرهیز از یادآورها و احساس ناامنی",
        "Avoidance of reminders and feeling unsafe",
      ],
      [
        "برانگیختگی زیاد، زودرنجی یا دشواری خواب",
        "Heightened alertness, irritability or sleep problems",
      ],
    ],
    coping: [
      [
        "در صورت امکان محیطی امن و روال روزانه قابل پیش‌بینی فراهم کنید.",
        "Prioritize safety and a predictable routine where possible.",
      ],
      [
        "با فردی امن و مورد اعتماد در ارتباط باشید؛ مجبور نیستید جزئیات تجربه را بازگو کنید.",
        "Connect with someone safe and trusted; you do not have to recount the experience.",
      ],
      [
        "برای نشانه‌های پایدار از متخصص آموزش‌دیده درباره درمان متمرکز بر تروما سؤال کنید.",
        "For persistent symptoms, ask a trained clinician about trauma-focused treatment.",
      ],
    ],
    help: [
      "اگر نشانه‌ها ماندگار یا شدید شده‌اند یا امنیت شما در خطر است، کمک تخصصی یا فوری بگیرید.",
      "Seek professional or urgent support if symptoms persist, become severe or your safety is at risk.",
    ],
    query:
      "posttraumatic stress disorder trauma focused psychotherapy systematic review",
    color: "#9a3412",
    tint: "#ffeadc",
    shape: "15% 15% 45% 45%",
  },
  {
    id: "attention",
    title: ["توجه و تمرکز", "Attention & concentration"],
    description: [
      "توانایی انتخاب اطلاعات مرتبط و حفظ توجه؛ خستگی، فشار روانی و عوامل مختلف می‌توانند بر آن اثر بگذارند.",
      "The ability to select relevant information and sustain focus, influenced by fatigue, stress and other factors.",
    ],
    symptoms: [
      [
        "حواس‌پرتی یا از دست دادن رشته کار",
        "Distractibility or losing track of a task",
      ],
      ["دشواری در حفظ تمرکز طولانی", "Difficulty maintaining focus"],
      ["فراموش کردن مراحل یک کار", "Forgetting steps of a task"],
    ],
    coping: [
      [
        "اعلان‌های مزاحم را خاموش کنید و هر بار روی یک کار تمرکز کنید.",
        "Reduce notifications and work on one task at a time.",
      ],
      [
        "کار را به بازه‌های کوتاه با وقفه تقسیم کنید و از فهرست کارها استفاده کنید.",
        "Use short work periods with breaks and a task list.",
      ],
      [
        "خواب و عوامل مؤثر بر تمرکز را بررسی کنید.",
        "Review sleep and other factors that affect concentration.",
      ],
    ],
    help: [
      "اگر مشکل جدید، ماندگار یا شدید است، بررسی پزشکی می‌تواند به شناسایی علت کمک کند.",
      "Medical assessment can help identify causes of new, persistent or severe difficulties.",
    ],
    query:
      "attention concentration cognitive control sleep task management review",
    color: "#1d4ed8",
    tint: "#e5eeff",
    shape: "12px",
  },
  {
    id: "memory",
    title: ["حافظه و یادگیری", "Memory & learning"],
    description: [
      "فرایند دریافت، تثبیت و بازیابی اطلاعات؛ با توجه، تمرین و خواب ارتباط دارد.",
      "Encoding, consolidating and retrieving information, influenced by attention, practice and sleep.",
    ],
    symptoms: [
      [
        "دشواری در به خاطر آوردن اطلاعات تازه",
        "Difficulty recalling recently learned information",
      ],
      [
        "فراموش کردن قرارها یا محل وسایل",
        "Forgetting appointments or where items were placed",
      ],
      ["نیاز به تکرار بیشتر برای یادگیری", "Needing more repetition to learn"],
    ],
    coping: [
      [
        "مرور در فاصله‌های زمانی و تمرین بازیابی مطالب را امتحان کنید.",
        "Try spaced review and active recall practice.",
      ],
      [
        "از یادآورها، تقویم و جای ثابت برای وسایل مهم استفاده کنید.",
        "Use reminders, a calendar and consistent places for important items.",
      ],
      [
        "برای خواب کافی و فعالیت روزانه متناسب زمان بگذارید.",
        "Make time for adequate sleep and suitable daily activity.",
      ],
    ],
    help: [
      "در صورت افت پیشرونده حافظه به پزشک مراجعه کنید. گیجی ناگهانی نیازمند کمک پزشکی فوری است.",
      "See a clinician for progressive memory decline. Sudden confusion requires urgent medical help.",
    ],
    query:
      "memory learning spaced practice retrieval practice sleep systematic review",
    color: "#047857",
    tint: "#ddf7e9",
    shape: "18% 50% 18% 50%",
  },
  {
    id: "burnout",
    title: ["فرسودگی شغلی", "Occupational burnout"],
    description: [
      "پیامد فشار مزمن مدیریت‌نشده در محیط کار؛ یک پدیده شغلی است و به‌تنهایی تشخیص بیماری محسوب نمی‌شود.",
      "An occupational phenomenon associated with unmanaged chronic workplace stress.",
    ],
    symptoms: [
      ["تخلیه انرژی و خستگی شغلی", "Work-related exhaustion"],
      [
        "فاصله عاطفی یا بدبینی نسبت به کار",
        "Detachment or cynicism about work",
      ],
      ["احساس افت اثربخشی شغلی", "Reduced sense of professional effectiveness"],
    ],
    coping: [
      [
        "حجم کار، اولویت‌ها و انتظارات را با مدیر یا مسئول مربوط بررسی کنید.",
        "Discuss workload, priorities and expectations with the appropriate manager.",
      ],
      [
        "برای استراحت و مرزهای سالم میان کار و زندگی برنامه داشته باشید.",
        "Protect time for rest and healthy work-life boundaries.",
      ],
      [
        "در صورت امکان از حمایت همکاران یا خدمات سلامت شغلی استفاده کنید.",
        "Use colleague support or occupational health services where available.",
      ],
    ],
    help: [
      "برای خستگی شدید یا نشانه‌هایی که به سایر جنبه‌های زندگی سرایت کرده‌اند، با متخصص مشورت کنید.",
      "Seek professional advice for severe fatigue or symptoms that extend beyond work.",
    ],
    query:
      "occupational burnout workplace organizational interventions systematic review",
    color: "#a16207",
    tint: "#fff7c0",
    shape: "40% 15% 40% 15%",
  },
  {
    id: "emotion",
    title: ["تنظیم هیجان", "Emotion regulation"],
    description: [
      "شیوه شناخت، تجربه و مدیریت احساسات در موقعیت‌های مختلف؛ یک مهارت قابل پرورش است.",
      "How people recognize, experience and manage emotions across situations; a skill that can be developed.",
    ],
    symptoms: [
      [
        "تغییرات شدید احساس در پاسخ به موقعیت‌ها",
        "Intense emotional shifts in response to events",
      ],
      ["دشواری در آرام شدن پس از آشفتگی", "Difficulty settling after distress"],
      [
        "واکنش‌های تکانه‌ای یا مشکل در بیان احساسات",
        "Impulsive reactions or difficulty expressing feelings",
      ],
    ],
    coping: [
      [
        "نام احساس را مشخص کنید و پیش از پاسخ دادن کمی مکث کنید.",
        "Name the feeling and pause briefly before responding.",
      ],
      [
        "در صورت امکان موقعیت را از چند زاویه بررسی کنید.",
        "Consider the situation from more than one perspective.",
      ],
      [
        "از ارتباط محترمانه و حمایت افراد مورد اعتماد برای بیان نیازها کمک بگیرید.",
        "Use respectful communication and trusted support to express needs.",
      ],
    ],
    help: [
      "اگر مدیریت هیجان‌ها دشوار است یا روابط و عملکرد را مختل می‌کند، کمک حرفه‌ای ارزشمند است.",
      "Professional support can help when emotion regulation becomes difficult or disrupts relationships and functioning.",
    ],
    query:
      "emotion regulation cognitive reappraisal psychological interventions review",
    color: "#be185d",
    tint: "#ffedf5",
    shape: "50% 18% 32% 18%",
  },
  {
    id: "addiction",
    title: ["وابستگی و رفتار اعتیادی", "Addiction & dependence"],
    description: [
      "الگوی دشواری در کنترل مصرف یا رفتار با وجود پیامدهای نامطلوب؛ به عوامل زیستی، روانی و اجتماعی مرتبط است.",
      "Difficulty controlling substance use or behavior despite harm, involving biological, psychological and social factors.",
    ],
    symptoms: [
      [
        "میل شدید و دشواری در کنترل مصرف یا رفتار",
        "Strong urges and difficulty controlling use or behavior",
      ],
      [
        "ادامه دادن با وجود پیامدهای منفی",
        "Continuing despite adverse consequences",
      ],
      [
        "اختلال در مسئولیت‌ها یا روابط",
        "Interference with responsibilities or relationships",
      ],
    ],
    coping: [
      [
        "بدون سرزنش خود از خدمات تخصصی وابستگی یا پزشک کمک بگیرید.",
        "Seek addiction specialist or medical support without self-blame.",
      ],
      [
        "الگوهای محرک را با متخصص شناسایی و برای حمایت بلندمدت برنامه‌ریزی کنید.",
        "Identify triggering patterns with a professional and plan longer-term support.",
      ],
      [
        "با فردی قابل اعتماد یا گروه حمایتی مناسب در ارتباط بمانید.",
        "Stay connected with a trusted person or appropriate support group.",
      ],
    ],
    help: [
      "اگر وابستگی جسمی به الکل یا داروهای آرام‌بخش دارید، قطع ناگهانی ممکن است خطرناک باشد؛ با پزشک برنامه‌ریزی کنید. در علائم شدید ترک کمک فوری بگیرید.",
      "Sudden withdrawal from alcohol or sedative medication can be dangerous in physical dependence. Seek medical guidance, and urgent care for severe withdrawal symptoms.",
    ],
    query:
      "substance use disorders addiction treatment recovery systematic review",
    color: "#475569",
    tint: "#e7edf4",
    shape: "50% 50% 10px 10px",
  },
  {
    id: "rumination",
    title: ["نشخوار فکری", "Rumination"],
    description: [
      "تکرار افکار درباره تجربه‌های منفی یا نگرانی‌ها، بدون رسیدن آسان به راه‌حل یا تغییر توجه.",
      "Repetitive thinking about negative experiences or concerns, with difficulty moving toward a solution or shifting attention.",
    ],
    symptoms: [
      [
        "مرور مکرر یک اتفاق یا گفت‌وگو",
        "Repeatedly replaying an event or conversation",
      ],
      [
        "چرخیدن افکار بدون تصمیم عملی",
        "Thought loops without a practical next step",
      ],
      [
        "دشواری در رها کردن موضوع و افت تمرکز",
        "Trouble disengaging from the topic or concentrating",
      ],
    ],
    coping: [
      [
        "فکر تکرارشونده را نام‌گذاری و در صورت نیاز آن را یادداشت کنید.",
        "Recognize the recurring thought and write it down if useful.",
      ],
      [
        "یک گام عملی کوچک برای موضوعات قابل حل مشخص کنید.",
        "Identify a small practical action for solvable problems.",
      ],
      [
        "توجه را به فعالیتی مشخص در زمان حال برگردانید؛ با خودتان مهربان باشید.",
        "Gently redirect attention to a concrete present activity and practice self-compassion.",
      ],
    ],
    help: [
      "اگر افکار مکرر با اضطراب، افسردگی یا اختلال در زندگی همراه است، از متخصص کمک بگیرید.",
      "Seek professional support if repetitive thinking accompanies anxiety, low mood or daily impairment.",
    ],
    query:
      "rumination repetitive negative thinking psychological intervention review",
    color: "#7e22ce",
    tint: "#f5e8ff",
    shape: "50% 12px 50% 12px",
  },
  {
    id: "motivation",
    title: ["انگیزه و اهمال‌کاری", "Motivation & procrastination"],
    description: [
      "دشواری در شروع یا پیگیری هدف‌ها و تعویق کارها؛ ممکن است تحت تأثیر فشار روانی، خستگی و عوامل دیگر باشد.",
      "Difficulty starting or pursuing goals and postponing tasks, which may be influenced by stress, fatigue and other factors.",
    ],
    symptoms: [
      ["به تعویق انداختن کارهای مهم", "Delaying important tasks"],
      [
        "دشواری در آغاز فعالیت یا ادامه دادن",
        "Trouble starting or sustaining activity",
      ],
      [
        "احساس فشار یا سرزنش خود پس از تعویق",
        "Feeling pressure or self-criticism after delays",
      ],
    ],
    coping: [
      [
        "هدف را به یک گام بسیار کوچک و مشخص تقسیم کنید.",
        "Break the goal into one small, specific step.",
      ],
      [
        "مکان و زمان شروع را از قبل تعیین کنید و موانع قابل تغییر را کم کنید.",
        "Choose a start time and place, and reduce manageable obstacles.",
      ],
      [
        "پیشرفت را ثبت کنید و به جای کمال‌گرایی، شروع قابل انجام را ارج بگذارید.",
        "Track progress and value a manageable start over perfection.",
      ],
    ],
    help: [
      "افت شدید و پایدار انگیزه یا علاقه ممکن است نیازمند بررسی سلامت روان یا جسم باشد.",
      "Marked and persistent loss of motivation or interest may warrant a mental or physical health assessment.",
    ],
    query:
      "procrastination motivation self regulation psychological intervention review",
    color: "#0e7490",
    tint: "#ddf7fc",
    shape: "24px 8px 24px 8px",
  },
];
export const localized = (p: Pair, l: Lang) => p[l === "fa" ? 0 : 1];

export const scholarSearch = (q: string) => {
  const url = new URL("https://scholar.google.com/scholar");
  url.searchParams.set("q", q.trim());
  return url.toString();
};
export const researchLinks = (q: string) => [
  { name: "Google Scholar", url: scholarSearch(q) },
];
