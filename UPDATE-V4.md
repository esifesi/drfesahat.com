# به‌روزرسانی نسخهٔ ۴ سایت دکتر احسان فصاحت

این بسته برای نصب روی نسخهٔ سوم مخزن esifesi/drfesahat.com آماده شده است. پیش از شروع از نسخهٔ فعلی کد و پایگاه داده پشتیبان بگیرید.

1. در پروژهٔ drfesahat-db در Supabase وارد SQL Editor شوید و یک پرس‌وجوی جدید باز کنید. متن کامل supabase/appointments-v4.sql را یک بار اجرا کنید. فایل جداگانهٔ تحویلی با این فایل یکسان است. schema.sql قبلی را اجرا نکنید. اگر پیام خطا دریافت کردید قبل از انتشار کد علت را بررسی کنید.
2. در GitHub محتوای استخراج‌شدهٔ بسته را در ریشهٔ مخزن بارگذاری کنید. پوشه‌های app و components و سایر پوشه‌ها باید در سطح فعلی خودشان بمانند. فایل‌های قبلی خارج از این بسته را پاک نکنید. تغییرات را ثبت کنید و در Vercel منتظر وضعیت Ready بمانید. متغیر جدید یا کلید هوش مصنوعی لازم نیست.
3. با حساب عادی در [صفحهٔ فارسی](https://drfesahat.com/fa?tab=booking) و [صفحهٔ انگلیسی](https://drfesahat.com/en?tab=booking) روز و ساعت را بررسی و یک درخواست آزمایشی ثبت کنید. در [مدیریت](https://drfesahat.com/fa/admin) با حساب مدیر ارشد، «نوبت‌ها» را باز کنید. لینک اختصاصی جلسه را در Google Meet، Zoom یا Teams بسازید، وارد کنید و درخواست را تأیید کنید. با حساب عادی بخش «نوبت‌های من» را تازه کنید، لینک را بررسی و جلسهٔ آزمایشی را لغو کنید.

## شیوهٔ استفاده

- ساعت به وقت دستگاه هر نفر است. زمان‌های شروع در ۹۰ روز آینده از ساعت ۸ تا پیش از ۲۱ و روی ساعت کامل UTC پیشنهاد می‌شوند. در ایران شروع‌ها در دقیقهٔ ۳۰ هستند. هر جلسه ۶۰ دقیقه است. این ساعت‌ها برنامهٔ قطعی مدیر نیستند.
- تأیید یک جلسه، درخواست‌های دیگر برای همان ساعت را رد می‌کند. نتیجه و لینک در حساب کاربر قابل مشاهده است. ایمیل و پیامک خودکار ارسال نمی‌شود. برای هر جلسه لینک جداگانه بسازید.
- از ثبت شرح حال، مدارک پزشکی یا اطلاعات محرمانه خودداری کنید. گزینهٔ تراپی برای راهنمایی انتخاب متخصص است. قبل از شروع پذیرش عمومی، سیاست نگهداری و حذف اطلاعات نوبت را مشخص کنید.
- «استودیو EF» نام پیشنهادی برای امضای طراحی است. برای تغییر، مقدار credit را در هر دو فایل messages ویرایش کنید. لوگو در public/ef.png است. تصویر قدیمی مغز دیگر استفاده نمی‌شود.

## Installation for the existing V3 deployment

Back up the project. Apply supabase/appointments-v4.sql once in the existing Supabase SQL Editor. Do not rerun schema.sql. Merge the extracted files at the repository root, preserving paths and unrelated files. Commit and wait for Vercel to report Ready. No new environment variables are required.

Test a signed-in request on /en?tab=booking. As super admin, open /en/admin, select Appointments, supply a unique HTTPS meeting link and confirm. Refresh My appointments as the requester, verify the link and cancel the test appointment. Requests are provisional. Confirmation declines competing requests. Times are local to each device. There are no automated email or SMS reminders. Therapy guidance is for referrals only.
