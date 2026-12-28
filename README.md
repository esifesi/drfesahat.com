# Dr. Ehsan Fesahat Educational Platform

**فارسی** · [English instructions](#english)

وب‌اپلیکیشن آموزشی دکتر احسان فصاحت، دارای دکترای پژوهشی علوم اعصاب، علوم روان‌شناختی و روان‌پزشکی و علوم حرکتی. این پروژه برای آموزش طراحی شده است. برای تشخیص، تجویز، دریافت پرونده پزشکی یا خدمات اورژانسی از آن استفاده نکنید.

## فارسی

### ۱. راه‌اندازی محلی

۱. Node.js نسخه ۲۴، npm و Git را نصب کنید. فایل فشرده را استخراج کنید و ترمینال را در پوشه‌ای که package.json در آن قرار دارد باز کنید.

```sh
npm ci
node -e "require('fs').copyFileSync('.env.example','.env.local',1)"
```

۲. در [Supabase](https://supabase.com/dashboard) یک پروژه تازه بسازید. در SQL Editor کل فایل [schema.sql](supabase/schema.sql) را یک بار اجرا کنید. این فایل برای بانک خالی نوشته شده و شامل نقش‌ها، سیاست‌های RLS، جدول تنظیمات، جست‌وجو، سهمیه‌ها و نمونه‌های آموزشی است. در Storage خصوصی بودن باکت voices را کنترل کنید. برای این باکت سیاست دسترسی عمومی نسازید.

۳. مقادیر فایل محلی محیط را طبق جدول مشترک پایین صفحه تنظیم کنید. نشانی محلی را دقیقاً http://localhost:3000 بگذارید. کلید سطح سرویس فقط برای سرور است. کلیدهای شخصی هوش مصنوعی را اینجا قرار ندهید.

۴. در بخش Authentication ارائه‌دهنده ایمیل و تأیید ایمیل را فعال کنید. در URL Configuration نشانی سایت و چهار مسیر بازگشت جدول زیر را با دامنه واقعی خود ثبت کنید. برای تأیید، دعوت و بازیابی، لینک‌های الگوی ایمیل بخش مشترک را بگذارید. برای کاربران واقعی SMTP معتبر تنظیم کنید. ارسال PDF از طریق Resend تنظیم جداگانه دارد.

۵. در [Resend](https://resend.com/domains) دامنهٔ ارسال را تأیید و یک کلید ارسال ایجاد کنید. متغیرهای RESEND_FROM و RESEND_API_KEY را در محیط محلی و Vercel بگذارید. بدون این مقادیر، در حالت توسعه فقط یک پیام آزمایشی بدون اطلاعات شخصی ثبت می‌شود. در حالت تولید ارسال ناموفق خواهد بود.

۶. برنامه را اجرا کنید. پس از تغییر محیط آن را دوباره راه‌اندازی کنید.

```sh
npm run dev
```

[صفحه فارسی](http://localhost:3000/fa) و [صفحه انگلیسی](http://localhost:3000/en) را باز کنید. اگر Chromium محلی شما در ویندوز، مک یا لینوکس مسیر اختصاصی دارد، CHROME_PATH را به فایل اجرایی آن تنظیم کنید. در Vercel مسیر را خالی بگذارید.

### ۲. مدیر، کاربران و محتوای سایت

۱. ثبت‌نام و ایمیل خود را تأیید کنید. شناسهٔ UUID حساب تأییدشده را در بخش Users بررسی کنید و فقط همان حساب را با دستور مشترک مدیر ارشد کنید. هیچ حساب پیش‌فرضی مدیر نیست. پس از ورود مجدد مسیر /fa/admin را باز کنید.

۲. همکار را دعوت کنید. پس از قبول دعوت، همکار در حساب خود رضایت را ثبت و رمز را تعیین می‌کند. در بخش کاربران نقش و گزینه‌ها را ذخیره کنید. برای خواندن صدا، «صندوق پرسش‌ها» و «دسترسی به صدا» هر دو لازم‌اند. برای پاسخ‌نویسی، «صندوق پرسش‌ها» و «پیش‌نویس» را بدهید. برای لغو دسترسی نقش را کاربر کنید.

۳. همکار پیش‌نویس پاسخ را برای بررسی می‌فرستد و مدیر پاسخ را برای همان کاربر تأیید می‌کند. برای انتشار عمومی، مطلب جدید بدون اطلاعات شخصی بسازید. برای هر زبان، تنظیمات سربرگ، اطلاعیه و متن سلب مسئولیت را در همان زبان ذخیره کنید. بندهای الزامی در صورت حذف به خروجی برمی‌گردند. اسناد امضا ندارند.

۴. از تنظیمات هوش مصنوعی سرویس را انتخاب و کلید شخصی را آزمایش و ذخیره کنید. در حالت عادی کلید در نشست همان زبانه می‌ماند. نگهداری در مرورگر اختیاری است. خروج، کلید را از فضای همان مرورگر حذف می‌کند. سؤال و پاسخ برای تاریخچه ذخیره می‌شوند. برای صوت از بخش تیم علمی استفاده کنید. تبدیل صدا به متن اختیاری است.

۵. پیش از استفاده عمومی، حذف حساب آزمایشی، محدودیت‌های دسترسی، کیفیت صدا و متن سلب مسئولیت را بررسی کنید. حذف مدیر ارشد به تعیین جانشین و تنزل نقش توسط مالک بانک نیاز دارد.

### ۳. انتشار

یک مخزن خالی ترجیحاً خصوصی در GitHub ایجاد کنید. دستورات بخش مشترک را با نشانی مخزن خود اجرا کنید. در Vercel گزینهٔ Add New → Project را انتخاب و مخزن را وارد کنید. Framework را Next.js و Node را ۲۴ بگذارید. متغیرهای محیط را وارد و Deploy کنید. برای دامنهٔ drfesahat.com ابتدا دامنه را به پروژه اضافه و DNS را مطابق Vercel تنظیم کنید. پس از فعال شدن HTTPS نشانی نهایی محیط و مسیرهای بازگشت Supabase را مطابق دامنه هماهنگ کنید و مجدداً Deploy کنید. این مخزن نیاز به سرور دارد و از طریق GitHub Pages اجرا نمی‌شود.

## English

### 1. Local setup

1. Install Node.js 24, npm and Git. Extract the archive and open the directory containing package.json. Run the two commands below once. The second command refuses to overwrite an existing environment file.

```sh
npm ci
node -e "require('fs').copyFileSync('.env.example','.env.local',1)"
```

2. Create a fresh [Supabase project](https://supabase.com/dashboard). Run the entire [schema](supabase/schema.sql) once in SQL Editor. This initial migration assumes an empty application schema. It adds roles, private storage, initial educational examples, disclaimer templates, quotas and RLS. Check that voices is private and no other bucket policies grant general access. Keep the public schema available via the Data API.
3. Fill in .env.local using the shared table. Enable email authentication and email confirmation. In Authentication → URL Configuration set the Site URL and allow the four callback URLs below, replacing the example host. Use the email templates below, particularly for invitations across devices. Configure production SMTP for Supabase Auth separately.
4. Verify your sender domain in [Resend](https://resend.com/domains), create a sending key and set the two Resend variables. Only the current confirmed account receives attachments. In development missing settings produce a mock notification without a message body or address. In production the endpoint fails closed.
5. Run npm run dev. Visit [English](http://localhost:3000/en) or [Persian](http://localhost:3000/fa). Restart after changing environment variables. Set CHROME_PATH to a local Chrome executable if needed, especially on macOS and Windows. Leave it empty on Vercel.
6. Sign up and verify email. Promote only the confirmed owner using the SQL below, then sign in again at /en/admin. Invite a staff member and grant individual permissions after invitation. Invitees should accept consent and set their password in Account. Change a staff role to user to revoke access. To remove an owner, first appoint a successor, then demote the outgoing administrator through trusted SQL access.

### 2. Workflow

- The public library and search use published material in the selected locale. Signed-in search includes personal history across both languages. Search uses PostgreSQL simple and English dictionaries, Persian letter normalization and a substring fallback. Results are limited to the best 60. No Persian stemmer is assumed.
- Connect a key in AI settings. Choose a suggested model or enter a model ID allowed by the account. Testing uses a small billable request. Session storage is the default. Local persistence is opt-in. Keys remain readable by scripts running on the origin. Use restricted keys, avoid shared devices and revoke them at the provider if needed. Requests pass through a fixed-origin server adapter. The application stores questions and answers for history, never a provider credential field.
- AI answers are independent turns. Web mode requests OpenAI or Gemini grounding and expects source links. Some models or regions do not support this. No ungrounded answer is substituted if sources are missing. Anthropic is text-only here. Optional voice transcription uses OpenAI Whisper or the selected Gemini model.
- Ask → Editorial question supports text and private audio. A signed upload goes directly to Storage, then the server validates format and metadata before accepting a private copy. Playback grants last 120 seconds. Voice and draft permissions also require inbox access. Staff submit drafts to the owner for approval. Approval returns a private response. Publish a separate de-identified knowledge entry for public use. Staff with knowledge access can edit unpublished entries. Only the owner can publish or change public entries.
- Use the language switcher in Management to edit both PDF templates and public notices. A fixed platform title and mandatory paragraphs remain in exports. Download, print or email a complete answer. The server fetches the authorized record by ID. The PDF preserves the original plain text including any Markdown syntax. The browser print view uses the rendered answer. No document signing is included.
- Analytics show account, pending, answered and published totals. Audit events record management changes and staff playback grants without prompt content. Account deletion removes stored audio, the Auth account and cascading private records. Audit actors become null. Third-party provider copies, delivered email, backups and previously published editorial content require separate retention policies.

## Shared configuration / تنظیمات مشترک

| Variable | Value / مقدار |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Exact origin, e.g. http://localhost:3000 or https://drfesahat.com |
| NEXT_PUBLIC_SUPABASE_URL | Project URL / نشانی پروژه |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase public publishable or legacy anon key / کلید عمومی |
| SUPABASE_SERVICE_ROLE_KEY | Server only, privileged Supabase secret or legacy service role / کلید محرمانه سرور |
| RESEND_API_KEY | Server only / فقط سرور |
| RESEND_FROM | Verified sender, e.g. Education <education@example.org> |
| NEXT_PUBLIC_MAX_MB | Default 5 MiB, maximum 10 / حجم |
| NEXT_PUBLIC_MAX_SECONDS | Default 180, maximum 600 / مدت |
| CHROME_PATH | Optional local executable / مسیر اختیاری مرورگر |

**Auth return URLs / نشانی‌های بازگشت**

```text
http://localhost:3000/fa/auth
http://localhost:3000/en/auth
https://drfesahat.com/fa/auth
https://drfesahat.com/en/auth
```

**Email templates / الگوهای ایمیل**

Use the corresponding link as the template button href. Keep RedirectTo on the allowlist. Include both languages in each email. These token links work across devices. For reset links the Account screen allows a new password.

```html
<!-- Confirm signup / تأیید -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=email">Verify email | تأیید ایمیل</a>
<!-- Invite user / دعوت -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=invite">Accept invitation | پذیرش دعوت</a>
<!-- Reset password / بازیابی -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=recovery">Reset password | بازیابی رمز</a>
```

**Bootstrap owner / مدیر اولیه**

Replace the placeholder with the verified UUID in Supabase SQL Editor. Check that one row is returned.

```sql
update public.profiles p set role='super_admin'
from auth.users u
where p.id=u.id and u.email_confirmed_at is not null
and u.id='REPLACE_WITH_OWNER_UUID'::uuid
returning p.id,p.email,p.role;
```

**Checks / آزمون**

```sh
npm test
npm run check
npm run build
npm start
```

Tests run PostgreSQL in PGlite with stand-ins for Auth and Storage metadata. They cover permissions, private drafts, search, quotas, deletion and mandatory text. They do not send email or make paid AI calls.

**GitHub and Vercel / انتشار**

Create an empty private GitHub repository. Replace OWNER and REPO before running these commands. Inspect git status and keep .env.local out of source control.

```sh
git init -b main
git add .
git status
git commit -m "Initial bilingual educational platform"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

In Vercel select Add New → Project, import the repository, choose Next.js and Node 24, keep the root at the directory containing package.json and use npm run build. Configure all environment values for the target deployment before building. Use separate staging credentials for previews. Add a custom domain and follow the DNS records Vercel displays. Verify HTTPS, set the exact public origin and Supabase redirect URLs and redeploy. Requests from mismatched origins are rejected. This app requires server functions. GitHub Pages cannot serve it.

### Release checklist / بررسی پیش از انتشار

- Verify signup, invite and reset with actual inboxes. Test every role in a separate browser, including revocation, unapproved drafts and attempts to open another account’s PDF or audio. Test account removal with a disposable user.
- Check recording and playback on iOS, Android and desktop over HTTPS. Exercise all four audio formats, invalid media and oversize inputs. Schedule cleanup through the Storage API for abandoned tmp- uploads older than one day and unreferenced objects. Metadata duration checks do not replace full media decoding for hostile uploads.
- Test each enabled provider, grounded citations, provider terms and error codes. Verify a long mixed-language PDF and its attachment on Vercel. Public assets and manifest are included. Private data is not cached for offline use.
- Review billing, storage lifecycle, regional processing, retention, privacy notices and liability wording with qualified advisors. Disable request-body capture in monitoring. Configure SMTP limits, bot protection, origin-level limits and backups before public launch. Application limits are hourly per account, including 20 PDF operations and 5 email deliveries.
- با حساب‌های جداگانه ورود، دعوت، مجوزها، حذف داده، ضبط روی دستگاه واقعی و تحویل ایمیل را آزمایش کنید. محدودیت‌های هزینه، پاک‌سازی فایل‌های موقت باقی‌مانده، شرایط پردازش داده‌ها و متن حقوقی را پیش از راه‌اندازی عمومی بازبینی کنید.
