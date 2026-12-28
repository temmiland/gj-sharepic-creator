-- Vollständiger Stand der Datenbank ab Version 2.0.0
-- Lässt sich im SQL Editor beliebig oft ausführen, vorhandene Daten bleiben erhalten.
--
-- Vorher einmalig den anon-Schlüssel (Legacy, beginnt mit eyJ) für den Aufräum-Job hinterlegen:
--   select vault.create_secret('<anon-key>', 'supabase_anon_key');
-- Die Function dazu: npx supabase functions deploy cleanup-images --project-ref <project-ref>

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Zusätzliche Vorlagen --------------------------------------------------------
-- Die normalen Vorlagen stehen in src/constants/templates. Aktive Einträge mit
-- eigener ID erscheinen zusätzlich im Editor, ohne neues Deployment.

create table if not exists default_templates (
  id uuid primary key default gen_random_uuid(),
  template jsonb not null,
  template_type text not null check (template_type = any (array['sharepic', 'overlay'])),
  enabled boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table default_templates enable row level security;

drop policy if exists "anon read enabled" on default_templates;
create policy "anon read enabled" on default_templates
  for select to anon using (enabled = true);

-- Geteilte Vorlagen -----------------------------------------------------------
-- Speichern darf jede*r, lesen nur, wer die ID aus dem Link kennt.

create table if not exists shared_templates (
  id uuid primary key default gen_random_uuid(),
  template jsonb not null constraint template_size_limit check (pg_column_size(template) < 524288),
  created_at timestamptz default now()
);

alter table shared_templates enable row level security;

drop policy if exists "anon insert" on shared_templates;
create policy "anon insert" on shared_templates
  for insert to anon with check (true);

-- Liefert genau eine Vorlage, ein Auflisten ist darüber nicht möglich
create or replace function get_shared_template(template_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select template from public.shared_templates where id = template_id;
$$;

revoke execute on function get_shared_template(uuid) from public;
grant execute on function get_shared_template(uuid) to anon;

-- Eingereichte Vorlagen -------------------------------------------------------
-- Einreichen darf jede*r, lesen geht nur im Dashboard.

create table if not exists template_submissions (
  id uuid primary key default gen_random_uuid(),
  template jsonb not null,
  message text,
  submitted_at timestamptz not null default now()
);

alter table template_submissions enable row level security;

drop policy if exists "Allow anonymous inserts" on template_submissions;
create policy "Allow anonymous inserts" on template_submissions
  for insert to anon with check (true);

-- Hochgeladene Fotos ----------------------------------------------------------
-- Über ihre Adresse öffentlich, aber ohne SELECT-Policy nicht auflistbar.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 153600, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "Allow anonymous uploads 1ffg0oo_0" on storage.objects;
create policy "Allow anonymous uploads 1ffg0oo_0" on storage.objects
  for insert to anon with check (bucket_id = 'images');

-- Löschfristen ----------------------------------------------------------------
-- Stehen auch in src/constants/retention.ts, in der Datenschutzerklärung
-- und in functions/cleanup-images. Uhrzeiten in UTC.

select cron.schedule('delete-old-shared-templates', '0 3 * * *',
  $$delete from public.shared_templates where created_at < now() - interval '90 days'$$);

select cron.schedule('delete-old-submissions', '0 3 * * *',
  $$delete from public.template_submissions where submitted_at < now() - interval '1 year'$$);

select cron.schedule('cleanup-images', '0 3 * * *', $$
  select net.http_post(
    url := 'https://yoisyvglqzytlxjnlnrs.supabase.co/functions/v1/cleanup-images',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'supabase_anon_key')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$$);
