-- =====================================================================
--  Fleur Antique — 2026 Korea First Allocation
--  Pre-order (Private Allocation) schema  ·  Supabase / PostgreSQL
--  Project: owhoo2 (ref: haoneatvwiliwueuunds)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Table
-- ---------------------------------------------------------------------
create table if not exists public.fleur_preorders (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique default (
                    'FA-' || to_char((now() at time zone 'Asia/Seoul'), 'YYMMDD') || '-' ||
                    upper(substr(md5(random()::text), 1, 4))
                  ),
  created_at      timestamptz not null default now(),
  customer_type   text not null check (customer_type in ('B2B 업장·바이어', 'VIP 개인')),
  name_or_company text not null check (char_length(btrim(name_or_company)) between 1 and 120),
  phone           text not null check (char_length(btrim(phone)) between 6 and 40),
  email           text not null check (char_length(btrim(email)) between 5 and 160
                                       and position('@' in email) > 1),
  cuvee           text not null check (cuvee in ('Gold Extra Brut',
                                                 'Rose Metal Extra Brut Rosé',
                                                 'Gold + Rose 세트')),
  quantity        integer not null check (quantity between 1 and 550),
  message         text check (message is null or char_length(message) <= 1000),
  status          text not null default 'received',
  source          text not null default 'web',
  consent_at      timestamptz not null default now()
);

comment on table public.fleur_preorders is
  'Fleur Antique 2026 Korea First Allocation — 사전 예약(Private Allocation) 신청';

create index if not exists fleur_preorders_created_at_idx
  on public.fleur_preorders (created_at desc);

-- ---------------------------------------------------------------------
-- 2. Row Level Security
--    · anon: INSERT only (사전 예약 접수)
--    · SELECT / UPDATE / DELETE: no policy → 서버(service_role)·대시보드만
-- ---------------------------------------------------------------------
alter table public.fleur_preorders enable row level security;

drop policy if exists "fleur_anon_insert" on public.fleur_preorders;
create policy "fleur_anon_insert" on public.fleur_preorders
  for insert to anon, authenticated
  with check (true);

revoke all on public.fleur_preorders from anon, authenticated;
grant insert on public.fleur_preorders to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Submit function
--    SECURITY DEFINER so the browser receives the server-generated
--    reservation reference without exposing any read access.
-- ---------------------------------------------------------------------
create or replace function public.fleur_preorder_submit(
  p_customer_type   text,
  p_name_or_company text,
  p_phone           text,
  p_email           text,
  p_cuvee           text,
  p_quantity        integer,
  p_message         text default null
)
returns table (reference text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reference  text;
  v_created_at timestamptz;
begin
  insert into public.fleur_preorders
    (customer_type, name_or_company, phone, email, cuvee, quantity, message)
  values
    (btrim(p_customer_type),
     btrim(p_name_or_company),
     btrim(p_phone),
     lower(btrim(p_email)),
     btrim(p_cuvee),
     p_quantity,
     nullif(btrim(coalesce(p_message, '')), ''))
  returning fleur_preorders.reference, fleur_preorders.created_at
    into v_reference, v_created_at;

  return query select v_reference, v_created_at;
end;
$$;

revoke all on function public.fleur_preorder_submit(text, text, text, text, text, integer, text) from public;
grant execute on function public.fleur_preorder_submit(text, text, text, text, text, integer, text)
  to anon, authenticated;
