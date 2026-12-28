begin;
create table public.roles(name text primary key);
insert into public.roles values ('user'),('staff'),('super_admin');
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 email text not null, name text not null default '', role text not null default 'user' references roles,
 permissions text[] not null default '{}', consent_at timestamptz, created_at timestamptz default now(),
 check(permissions <@ array['inbox','voice','draft','knowledge'])
);
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,email,consent_at) values(new.id,new.email,case when new.raw_user_meta_data->>'consent'='true' then now() end);
 return new;
end $$;
create trigger profile_created after insert on auth.users for each row execute function public.new_profile();
insert into profiles(id,email) select id,email from auth.users where email is not null on conflict do nothing;
create function public.can(p text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and (role='super_admin' or role='staff' and p=any(permissions)))
$$;
create table public.settings(lang text primary key check(lang in ('fa','en')), brand text not null default '',disclaimer text not null default '', notice text not null default '');
insert into settings(lang,disclaimer) values
('fa',$terms$این محتوا صرفاً برای اهداف علمی، آموزشی و اطلاع‌رسانی است و تشخیص، درمان یا تجویز پزشکی، روان‌پزشکی یا روان‌شناسی بالینی محسوب نمی‌شود و رابطهٔ درمانگر و بیمار ایجاد نمی‌کند.
این سند فاقد امضای شخصی دکتر احسان فصاحت است و به‌عنوان گواهی پزشکی، نسخه یا گزارش حقوقی اعتبار ندارد.
خروجی هوش مصنوعی با کلید شخصی ممکن است خطا، حذف اطلاعات یا مطالب قدیمی داشته باشد و باید مستقلاً بررسی شود.
برای علائم حاد یا نگرانی دارویی با متخصص دارای مجوز مشورت کنید. در وضعیت اضطراری فوراً با اورژانس محلی تماس بگیرید.
پردازش اطلاعات توسط سرویس‌های ثالث تابع شرایط حریم خصوصی سرویس انتخابی است.
تا حداکثر حد مجاز قانون، دکتر احسان فصاحت (دارای دکترای پژوهشی علوم اعصاب، علوم روان‌شناختی و روان‌پزشکی و علوم حرکتی) و گردانندگان پلتفرم هرگونه مسئولیت زیان ناشی از استفاده یا اتکا به این محتوا را از خود سلب می‌کنند. حقوق قانونی غیرقابل اسقاط محفوظ است.$terms$),
('en',$terms$This material is strictly for scientific, educational and informational purposes. It does not provide medical, psychiatric or clinical psychological diagnosis, treatment or prescriptions and creates no practitioner–patient relationship.
This unsigned document carries no personal signature of Dr. Ehsan Fesahat. It has no validity as a medical certificate, prescription or legal report.
AI outputs obtained with a personal API key may contain errors, omissions or outdated information. Independently verify them before use.
For acute symptoms or medication concerns, consult a licensed clinician. In an emergency, contact local emergency services immediately.
Third-party API processing is subject to the selected provider’s privacy terms.
To the fullest extent permitted by applicable law, Dr. Ehsan Fesahat (PhD in Neuroscience, Psychological and Psychiatric Sciences, and Movement Sciences, a research doctorate) and the platform operators disclaim all liability for loss or damage arising from use of or reliance on this material. Mandatory legal rights remain unaffected.$terms$);
create function public.normalize_search(t text) returns text language sql immutable as $$
 select lower(translate(replace(t,'‌',' '),'يك','یک'))
$$;
create table public.entries(
 id uuid primary key default gen_random_uuid(), owner uuid references profiles on delete cascade,
 lang text not null references settings, kind text not null check(kind in ('private','ai','faq','article','qa')),
 question text not null, answer text not null default '', audio text unique,
 state text not null check(state in ('pending','draft','review','published','answered')),
 created_at timestamptz not null default now(),
 check((kind in ('private','ai') and owner is not null and state in ('pending','answered')) or
 (kind in ('faq','article','qa') and owner is null and audio is null and state in ('draft','review','published'))),
 search_vector tsvector generated always as (
 to_tsvector('simple'::regconfig,public.normalize_search(question||' '||answer)) ||
 to_tsvector('english'::regconfig,public.normalize_search(question||' '||answer))) stored
);
create index entries_search on entries using gin(search_vector);
create index entries_owner on entries(owner,created_at desc);
create index entries_listing on entries(state,lang,created_at desc);
create table public.drafts(entry uuid primary key references entries on delete cascade, body text not null, submitted boolean not null default false);
create table public.audit(id bigint generated always as identity primary key, actor uuid references profiles on delete set null, action text not null, target uuid, created_at timestamptz default now());
create function public.log_settings() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit(actor,action) values(auth.uid(),'settings:'||new.lang);
 return new;
end $$;
create trigger settings_changed after update on settings for each row execute function public.log_settings();
revoke execute on function public.log_settings from public,anon,authenticated;
create table public.limits(actor uuid references profiles on delete cascade, bucket text, slot bigint, hits int,primary key(actor,bucket,slot));
create function public.take_quota(u uuid,b text,n int) returns boolean language plpgsql security definer set search_path='' as $$
declare c int; s bigint:=floor(extract(epoch from now())/3600);
begin
 delete from public.limits where actor=u and slot<s-1;
 insert into public.limits values(u,b,s,1) on conflict(actor,bucket,slot) do update set hits=public.limits.hits+1 returning hits into c;
 return c<=n;
end $$;
alter table roles enable row level security;
alter table profiles enable row level security;
alter table settings enable row level security;
alter table entries enable row level security;
alter table drafts enable row level security;
alter table audit enable row level security;
alter table limits enable row level security;
revoke all on roles,profiles,settings,entries,drafts,audit,limits from public,anon,authenticated;
grant all on roles,profiles,settings,entries,drafts,audit,limits to service_role;
grant select on profiles,entries,drafts,audit,settings to authenticated;
grant select on entries,settings to anon;
grant update (brand,notice,disclaimer) on settings to authenticated;
create policy own_profile on profiles for select to authenticated using(id=auth.uid() or public.can('admin'));
create policy public_settings on settings for select using(true);
create policy admin_settings on settings for update to authenticated using(public.can('admin')) with check(public.can('admin'));
create policy read_entries on entries for select using(
 state='published' or owner=auth.uid() or (kind='private' and public.can('inbox')) or
 (owner is null and public.can('knowledge')));
create policy review on drafts for select to authenticated using(public.can('draft') and public.can('inbox'));
create policy admin_audit on audit for select to authenticated using(public.can('admin'));
create function public.search_entries(q text,l text) returns setof public.entries language sql stable security invoker set search_path='' as $$
 with terms as (select websearch_to_tsquery('simple',public.normalize_search(q)) || websearch_to_tsquery('english',public.normalize_search(q)) as query)
 select e.* from public.entries e,terms where (e.owner=auth.uid() or (e.state='published' and e.lang=l))
 and (e.search_vector @@ terms.query or strpos(public.normalize_search(e.question||' '||e.answer),public.normalize_search(q))>0)
 order by ts_rank(e.search_vector,terms.query) desc,e.created_at desc limit 60
$$;
revoke execute on function public.take_quota,public.new_profile from public,anon,authenticated;
grant execute on function public.take_quota to service_role;
grant execute on function public.can,public.search_entries to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('voices','voices',false,10485760,array['audio/mpeg','audio/mp4','audio/wav','audio/webm']);
-- Only the server issues short-lived upload and playback grants. No client bucket policies.
insert into entries(lang,kind,question,answer,state) values
('fa','faq','چطور سؤال صوتی بفرستم؟','وارد حساب شوید، بخش پرسش را باز کنید و ضبط یا انتخاب فایل را بزنید. پیش از ارسال می‌توانید صدا را گوش کنید.','published'),
('en','faq','How can I send a voice question?','Sign in and open Ask. Record or choose an audio file. Listen to the preview before submitting.','published'),
('fa','article','خواب و حافظه','در پژوهش‌های خواب، دانشمندان بررسی می‌کنند تجربه‌های روز چگونه در حافظه تثبیت می‌شوند. [مرور پژوهش‌ها](https://pubmed.ncbi.nlm.nih.gov/23589831/)','published'),
('en','article','Sleep and memory','Sleep researchers study how daytime experiences become lasting memories. [Read the review](https://pubmed.ncbi.nlm.nih.gov/23589831/)','published'),
('fa','qa','توجه انتخابی چیست؟','در محیطی شلوغ می‌توانید گفت‌وگوی یک نفر را دنبال کنید. این نمونه‌ای از توجه انتخابی است.','published'),
('en','qa','What is selective attention?','Following one conversation in a noisy room is an example of selective attention.','published');
commit;
