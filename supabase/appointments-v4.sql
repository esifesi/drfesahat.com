-- Additive migration for the existing Fesahat database. Run this file only once.
begin;
create table public.appointments (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references public.profiles(id) on delete cascade,
 display_name text not null check(length(display_name) between 2 and 100),
 service text not null check(service in ('education','referral','research','workshop')),
 lang text not null check(lang in ('fa','en')),
 starts_at timestamptz not null check (mod(extract(epoch from starts_at),3600)=0),
 state text not null default 'requested' check(state in ('requested','confirmed','declined','cancelled')),
 meeting text check(meeting is null or (state='confirmed' and length(meeting)<=500 and meeting like 'https://%')),
 created_at timestamptz not null default now()
);
alter table public.appointments enable row level security;
revoke all on public.appointments from public,anon,authenticated;
grant select on public.appointments to authenticated;
grant select,insert,update on public.appointments to service_role;
create policy appointments_read on public.appointments for select to authenticated
 using (owner=auth.uid() or public.can('admin'));
-- Each appointment reserves exactly one UTC hour. Requests can compete until accepted.
create unique index appointments_confirmed_hour on public.appointments(starts_at) where state='confirmed';
create unique index appointments_active_owner on public.appointments(owner,starts_at) where state in ('requested','confirmed');
create index appointments_future on public.appointments(starts_at);
create function public.lock_appointment_hour() returns trigger language plpgsql
security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock((extract(epoch from new.starts_at)/3600)::bigint);
 if new.state in ('requested','confirmed') and exists (
 select 1 from public.appointments where starts_at=new.starts_at and state='confirmed' and id<>new.id
 ) then raise unique_violation using message='Slot already reserved'; end if;
 if new.state='confirmed' then
 update public.appointments set state='declined' where id<>new.id and starts_at=new.starts_at and state='requested';
 end if;
 return new;
end $$;
revoke execute on function public.lock_appointment_hour() from public, anon, authenticated;
create trigger appointment_hour before insert or update of state on public.appointments
 for each row when (new.state in ('requested','confirmed')) execute function public.lock_appointment_hour();
commit;
