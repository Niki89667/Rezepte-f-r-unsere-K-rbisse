-- Abos (Paddle) und Kündigungen.

create table public.subscriptions (
  owner_id               uuid primary key references auth.users (id) on delete cascade,
  paddle_subscription_id text not null unique,
  paddle_customer_id     text,
  status                 text not null,
  quantity               integer not null default 1 check (quantity between 0 and 1000),
  price_id               text,
  current_period_end     timestamptz,
  cancel_at              timestamptz,
  last_event_at          timestamptz not null,
  updated_at             timestamptz not null default now()
);

create trigger subscriptions_touch before update on public.subscriptions
for each row execute function public.touch_updated_at();

-- Gastgeber dürfen ihr Abo lesen. Schreiben darf nur der Server (Webhook von Paddle).
alter table public.subscriptions enable row level security;
create policy "owner reads" on public.subscriptions for select to authenticated using (owner_id = (select auth.uid()));

-- Kündigungsbutton nach § 312k BGB: Kündigungen kommen auch ohne Anmeldung an.
create table public.cancellation_requests (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 200),
  email       text not null check (char_length(email) between 3 and 200),
  contract    text check (char_length(contract) <= 500),
  timing      text not null check (timing in ('ordentlich', 'ausserordentlich')),
  reason      text check (char_length(reason) <= 2000),
  created_at  timestamptz not null default now(),
  processed_at timestamptz
);
-- Niemand außer dem Server liest oder schreibt hier (keine Policies = kein Zugriff für anon/authenticated).
alter table public.cancellation_requests enable row level security;

-- Gästeseite: eine Wohnung ist erreichbar, wenn sie innerhalb der erlaubten Anzahl liegt
-- (ohne aktives Abo: die erste Wohnung; mit Abo: so viele wie gebucht, älteste zuerst).
create or replace function public.get_guide(p_slug text)
returns table (name text, guide jsonb, languages text[], translations jsonb)
language sql stable security definer set search_path = '' as $$
  with target as (
    select p.* from public.properties p where p.slug = p_slug and p.published
  ),
  ranked as (
    select t.*,
      (select count(*) from public.properties q
        where q.owner_id = t.owner_id and (q.created_at, q.id) <= (t.created_at, t.id)) as pos,
      coalesce(
        (select greatest(1, s.quantity) from public.subscriptions s
          where s.owner_id = t.owner_id and s.status in ('active', 'trialing', 'past_due')),
        1) as allowed
    from target t
  )
  select r.name, r.guide, r.languages, r.translations from ranked r where r.pos <= r.allowed
$$;
