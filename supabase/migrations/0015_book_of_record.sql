-- SIXXAB Money Institutional, step 1: the book of record (one common data language for every product).
-- Instruments and prices are shared reference data; holdings and cash flows are each member's own (row-level security);
-- research notes move through desk -> risk -> compliance -> human sign-off before anyone sees them.
-- Safe to run more than once.

-- ---------- Reference data ----------
create table if not exists public.instruments (
  id text primary key,                           -- one SIXXAB ID per security, e.g. 'IN:RELIANCE', 'US:SPY', 'MF:120503', 'GOLD'
  symbol text not null,
  name text not null,
  isin text,
  exchange text,                                 -- NSE, BSE, NASDAQ, NYSE, AMFI, OTC
  country text not null default 'IN',            -- where the risk sits
  currency text not null default 'INR',
  asset_class text not null check (asset_class in ('equity', 'fund', 'etf', 'bond', 'cash', 'gold', 'commodity', 'derivative', 'property', 'retirement', 'crypto', 'other')),
  sector text,
  beta numeric,                                  -- vs Nifty 50 (India) or S&P 500 (US), refreshed by the data job
  updated_at timestamptz not null default now()
);
create index if not exists instruments_symbol on public.instruments (symbol);

create table if not exists public.prices_daily (
  instrument_id text not null references public.instruments (id) on delete cascade,
  day date not null,
  open numeric, high numeric, low numeric, close numeric not null, volume numeric,
  source text not null default 'yahoo',
  primary key (instrument_id, day)
);

alter table public.instruments enable row level security;
alter table public.prices_daily enable row level security;
drop policy if exists "public instruments" on public.instruments;
create policy "public instruments" on public.instruments for select using (true);
drop policy if exists "public prices" on public.prices_daily;
create policy "public prices" on public.prices_daily for select using (true);

-- ---------- Each member's whole portfolio ----------
create table if not exists public.wp_holdings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  account text not null default 'Main',          -- Groww, Zerodha, US broker, EPF, Property ...
  instrument_id text references public.instruments (id),
  label text not null,                           -- what the member calls it
  asset_class text not null check (asset_class in ('equity', 'fund', 'etf', 'bond', 'cash', 'gold', 'commodity', 'derivative', 'property', 'retirement', 'crypto', 'other')),
  sector text,
  country text not null default 'IN',
  currency text not null default 'INR',
  quantity numeric not null default 1 check (quantity >= 0),
  value numeric not null check (value >= 0),     -- current value in its own currency
  cost numeric check (cost is null or cost >= 0),
  beta numeric,
  updated_at timestamptz not null default now()
);
create index if not exists wp_holdings_member on public.wp_holdings (member_id);

create table if not exists public.wp_cash_flows (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  amount numeric not null,                       -- money put in is negative, money taken out is positive (XIRR convention)
  note text,
  created_at timestamptz not null default now()
);
create index if not exists wp_cash_flows_member on public.wp_cash_flows (member_id, day);

alter table public.wp_holdings enable row level security;
alter table public.wp_cash_flows enable row level security;
drop policy if exists "own holdings" on public.wp_holdings;
create policy "own holdings" on public.wp_holdings for all using (member_id = auth.uid()) with check (member_id = auth.uid());
drop policy if exists "own cash flows" on public.wp_cash_flows;
create policy "own cash flows" on public.wp_cash_flows for all using (member_id = auth.uid()) with check (member_id = auth.uid());

-- ---------- Research: every view an agent drafts, with its inputs and its sign-off ----------
create table if not exists public.research_notes (
  id bigserial primary key,
  desk text not null check (desk in ('macro', 'markets', 'equity', 'funds', 'rates_fx', 'personal')),
  agent text not null,                           -- Tide, Pivot, Quant, Fund, Carry, Mentor ...
  subject text not null,                         -- 'Nifty 50', 'RELIANCE', 'Parag Parikh Flexi Cap'
  title text not null,
  body text not null,
  view text check (view in ('positive', 'neutral', 'negative', 'info')),
  inputs jsonb not null default '[]',            -- every number used, with its source and date
  ai_disclosure text not null default 'Drafted with AI agents; reviewed and approved by a SEBI-registered research analyst before publication.',
  status text not null default 'draft' check (status in ('draft', 'risk_ok', 'compliance_ok', 'approved', 'published', 'rejected')),
  reasons jsonb not null default '[]',           -- why a step blocked it
  approved_by uuid references public.profiles (id),
  approved_at timestamptz,
  published_at timestamptz,
  outcome jsonb,                                 -- filled later: what happened, for the desk scorecard
  created_at timestamptz not null default now()
);
create index if not exists research_notes_status on public.research_notes (status, created_at desc);

alter table public.research_notes enable row level security;
drop policy if exists "published research" on public.research_notes;
create policy "published research" on public.research_notes for select using (status = 'published');

-- A note can only be published after a person approved it (the database refuses otherwise).
create or replace function public.research_note_guard() returns trigger language plpgsql as $$
begin
  if new.status = 'published' and (new.approved_by is null or new.approved_at is null) then
    raise exception 'research note % cannot be published without a human approval', new.id;
  end if;
  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  return new;
end $$;
drop trigger if exists research_note_guard on public.research_notes;
create trigger research_note_guard before insert or update on public.research_notes for each row execute function public.research_note_guard();

-- ---------- Risk runs: every calculation and what went into it ----------
create table if not exists public.risk_runs (
  id bigserial primary key,
  member_id uuid not null references public.profiles (id) on delete cascade,
  run_at timestamptz not null default now(),
  total numeric not null,
  result jsonb not null                          -- exposures, metrics, stress tests
);
create index if not exists risk_runs_member on public.risk_runs (member_id, run_at desc);
alter table public.risk_runs enable row level security;
drop policy if exists "own risk runs" on public.risk_runs;
create policy "own risk runs" on public.risk_runs for all using (member_id = auth.uid()) with check (member_id = auth.uid());
