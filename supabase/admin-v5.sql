-- Add only public editorial text and booking hours. No accounts, appointments or grants are replaced.
begin;
alter table public.settings add column if not exists site_config jsonb not null default '{}'::jsonb;
commit;
