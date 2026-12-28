# راه‌اندازی نهایی / Deployment fixes

## ۱. Supabase → Authentication → URL Configuration

Site URL: https://drfesahat-com.vercel.app

Redirect URLs (add all four):
- https://drfesahat-com.vercel.app/fa/auth
- https://drfesahat-com.vercel.app/en/auth
- https://drfesahat.com/fa/auth
- https://drfesahat.com/en/auth

Keep Site URL on the working Vercel host until the custom domain is verified. Then update it to https://drfesahat.com. Old OTP links may be expired; request a fresh link.

## ۲. Supabase → SQL Editor → New query

On the new/empty project run all of supabase/schema.sql once. Do not execute it again if the tables already exist. Check Table Editor for profiles, entries and settings. Existing Auth users are backfilled by the initial schema; they may need to accept privacy consent in Account.

## ۳. Supabase → Authentication → Email Templates

Use these links in the respective templates (edit the email body; keep the two braces):
- Confirm signup: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=email">تأیید ایمیل | Confirm email</a>
- Reset password: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=recovery">بازنشانی رمز | Reset password</a>
- Invite: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=invite">پذیرش دعوت | Accept invitation</a>

Request a new link after saving. For production configure custom SMTP in Supabase; the built-in email service has delivery and recipient limits.

## ۴. Vercel → Project → Settings → Environment Variables

NEXT_PUBLIC_SITE_URL = https://drfesahat-com.vercel.app

Verify the integration added NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY. The server requires SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY (never NEXT_PUBLIC). Do not share values in screenshots or GitHub. Redeploy after changes.

For PDF email: configure RESEND_API_KEY and RESEND_FROM with a verified sender.

## ۵. Test

Verify a fresh email, login, accept consent if prompted, then AI settings → choose provider/model → personal API key → Test Connection → Save. API usage is billed separately by the provider. Verify private voice submission, history, PDF download and email with authorized test accounts. Public educational topics and database links work even before the schema is initialized. Research links open external databases and do not claim to have retrieved papers.
