-- Gästemappe: eine Zeile pro Ferienwohnung.

create table public.properties (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Öffentlicher, nicht erratbarer Teil der Gäste-Adresse (64 Bit Zufall).
  slug         text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
  name         text not null check (char_length(name) between 1 and 100),
  guide        jsonb not null default '{}'::jsonb,
  languages    text[] not null default '{en}',
  translations jsonb not null default '{}'::jsonb,
  published    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint languages_allowed check (languages <@ array['en','nl','da','fr','pl']::text[]),
  constraint guide_size check (pg_column_size(guide) < 200000),
  constraint translations_size check (pg_column_size(translations) < 1000000)
);

create index properties_owner_idx on public.properties (owner_id);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger properties_touch before update on public.properties
for each row execute function public.touch_updated_at();

-- Zeilenschutz: Gastgeber sehen und ändern nur ihre eigenen Wohnungen.
alter table public.properties enable row level security;

create policy "owner reads"   on public.properties for select to authenticated using (owner_id = (select auth.uid()));
create policy "owner inserts" on public.properties for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "owner updates" on public.properties for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "owner deletes" on public.properties for delete to authenticated using (owner_id = (select auth.uid()));

-- Gäste haben KEINEN Lesezugriff auf die Tabelle. Sonst könnte man alle
-- Wohnungen samt WLAN-Passwörtern auflisten. Sie bekommen genau eine Mappe,
-- und nur, wenn sie den Code aus dem QR-Code kennen.
create function public.get_guide(p_slug text)
returns table (name text, guide jsonb, languages text[], translations jsonb)
language sql stable security definer set search_path = '' as $$
  select p.name, p.guide, p.languages, p.translations
  from public.properties p
  where p.slug = p_slug and p.published
$$;

revoke all on function public.get_guide(text) from public;
grant execute on function public.get_guide(text) to anon, authenticated;
