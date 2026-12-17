-- Meldungen rechtswidriger Inhalte nach Art. 16 Digital Services Act.
create table public.content_reports (
  id           uuid primary key default gen_random_uuid(),
  url          text not null check (char_length(url) between 1 and 500),
  explanation  text not null check (char_length(explanation) between 1 and 4000),
  name         text check (char_length(name) <= 200),
  email        text check (char_length(email) <= 200),
  good_faith   boolean not null,
  created_at   timestamptz not null default now(),
  decided_at   timestamptz,
  decision     text
);
alter table public.content_reports enable row level security;
-- Keine Policies: nur der Server liest und schreibt.
