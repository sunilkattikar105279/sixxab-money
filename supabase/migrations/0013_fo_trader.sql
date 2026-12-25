-- SIXXAB F&O Trader: owner-only Nifty options signals, approvals and orders for two accounts
-- (Groww ₹2,00,000 manual, Zerodha ₹1,00,000 automatic). Service role only: no member can read or write.
-- The caps here repeat src/lib/fo.ts so a bug in app code still cannot place an order outside the rules.

create table if not exists public.fo_accounts (
  broker text primary key check (broker in ('groww', 'kite')),
  capital numeric not null,
  max_risk numeric not null default 2000 check (max_risk <= 2000),
  weekly_loss numeric not null default 4000,
  monthly_loss numeric not null default 6000,
  drawdown_to_paper numeric not null,
  max_lots integer not null default 1 check (max_lots between 1 and 2),
  simulation boolean not null default true,       -- Zerodha stays simulated until validation passes
  armed_on date,                                  -- the IST trading day the owner armed automatic mode
  updated_at timestamptz not null default now()
);
insert into public.fo_accounts (broker, capital, drawdown_to_paper) values ('groww', 200000, 15000), ('kite', 100000, 10000)
  on conflict (broker) do nothing;

create table if not exists public.fo_settings (
  id integer primary key default 1 check (id = 1),
  kill_switch boolean not null default false,
  paused_until date,
  updated_at timestamptz not null default now()
);
insert into public.fo_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.fo_signals (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  valid_until timestamptz not null,
  grade text not null check (grade in ('A', 'B', 'C')),
  score integer not null check (score between 0 and 100),
  side text not null check (side in ('CE', 'PE')),
  expiry date not null,
  strike integer not null,
  entry numeric not null, stop numeric not null, target numeric not null,
  gates jsonb not null default '[]',
  factors jsonb not null default '{}',
  why text,                                       -- Explainer agent text; never changes the score
  vetoes jsonb not null default '[]',
  status text not null default 'sent' check (status in ('sent', 'approved', 'skipped', 'vetoed', 'logged', 'expired')),
  decided_at timestamptz, skip_reason text,
  check (stop < entry and target > entry)
);
create index if not exists fo_signals_recent on public.fo_signals (created_at desc);

create table if not exists public.fo_orders (
  id bigserial primary key,
  signal_id bigint not null references public.fo_signals (id),
  account text not null references public.fo_accounts (broker),
  lots integer not null check (lots between 1 and 2),
  qty integer generated always as (lots * 65) stored,
  entry numeric not null, stop numeric not null, exit numeric,
  status text not null default 'pending' check (status in ('pending', 'open', 'closed', 'cancelled', 'rejected')),
  placed_by text not null check (placed_by in ('auto', 'owner')),
  broker_order_id text, stop_order_id text, exit_reason text,
  rules_followed boolean, note text,              -- journal
  opened_on date not null default ((now() at time zone 'Asia/Kolkata')::date),
  created_at timestamptz not null default now(), closed_at timestamptz,
  unique (signal_id, account)
);
create index if not exists fo_orders_recent on public.fo_orders (opened_on desc);

create table if not exists public.fo_agent_runs (
  id bigserial primary key,
  agent text not null,
  kind text not null default 'code' check (kind in ('code', 'ai')),
  status text not null check (status in ('ok', 'waiting', 'error')),
  note text,
  ran_at timestamptz not null default now()
);
create index if not exists fo_agent_runs_recent on public.fo_agent_runs (agent, ran_at desc);

create table if not exists public.fo_proposals (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  title text not null, why text not null, change jsonb not null default '{}',
  status text not null default 'proposed' check (status in ('proposed', 'approved', 'rejected', 'testing', 'live')),
  decided_at timestamptz
);

create table if not exists public.fo_audit (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text not null,
  event text not null,
  detail jsonb not null default '{}'
);
create index if not exists fo_audit_recent on public.fo_audit (at desc);

-- Audit log is append-only.
create or replace function public.fo_audit_no_change() returns trigger language plpgsql as $$
begin raise exception 'fo_audit is append-only'; end $$;
drop trigger if exists fo_audit_lock on public.fo_audit;
create trigger fo_audit_lock before update or delete on public.fo_audit for each row execute function public.fo_audit_no_change();

-- Every order passes the same caps as src/lib/fo.ts.
create or replace function public.fo_order_gate() returns trigger language plpgsql as $$
declare
  s public.fo_signals; a public.fo_accounts; st public.fo_settings;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  wk date := today - ((extract(isodow from today)::int) - 1);
  mo date := date_trunc('month', today)::date;
  risk numeric; other_risk numeric; n integer;
begin
  select * into s from public.fo_signals where id = new.signal_id;
  select * into a from public.fo_accounts where broker = new.account;
  select * into st from public.fo_settings where id = 1;
  if st.kill_switch then raise exception 'Kill switch is on'; end if;
  if st.paused_until is not null and today <= st.paused_until then raise exception 'Signals are paused'; end if;
  if s.grade <> 'A' then raise exception 'Only Grade A signals can be traded'; end if;
  if s.expiry = today then raise exception 'No option buying on expiry day'; end if;
  if new.lots > a.max_lots then raise exception 'Above the lot cap for %', new.account; end if;
  if new.stop >= new.entry then raise exception 'Stop must sit below the entry premium'; end if;
  risk := (new.entry - new.stop) * 65 * new.lots;
  if risk > a.max_risk then raise exception 'Risk ₹% is above the ₹% cap', round(risk), a.max_risk; end if;
  select coalesce(sum((entry - stop) * 65 * lots), 0) into other_risk from public.fo_orders where signal_id = new.signal_id and account <> new.account;
  if risk + other_risk > 4000 then raise exception 'Combined risk on one signal is above ₹4,000'; end if;
  if new.account = 'groww' and new.placed_by <> 'owner' then raise exception 'Groww orders are placed by the owner only'; end if;
  if new.placed_by = 'auto' then
    if new.account <> 'kite' or a.simulation or a.armed_on is distinct from today then raise exception 'Automatic mode is not armed for today'; end if;
  elsif s.status <> 'approved' then raise exception 'Signal has not been approved';
  end if;
  select count(distinct signal_id) into n from public.fo_orders where opened_on = today and signal_id <> new.signal_id;
  if n >= 1 then raise exception 'Already traded today (1 a day)'; end if;
  select count(distinct signal_id) into n from public.fo_orders where opened_on >= wk and signal_id <> new.signal_id;
  if n >= 2 then raise exception 'Weekly trade cap reached (2 a week)'; end if;
  select count(distinct signal_id) into n from public.fo_orders where opened_on >= mo and signal_id <> new.signal_id;
  if n >= 5 then raise exception 'Monthly trade cap reached (5 a month)'; end if;
  if (select coalesce(sum(greatest(0, (entry - exit) * 65 * lots)), 0) from public.fo_orders where account = new.account and status = 'closed' and opened_on >= wk) >= a.weekly_loss
    then raise exception 'Weekly loss cap reached for %', new.account; end if;
  if exists (select 1 from public.fo_accounts x where (select coalesce(sum(greatest(0, (o.entry - o.exit) * 65 * o.lots)), 0) from public.fo_orders o where o.account = x.broker and o.status = 'closed' and o.opened_on >= mo) >= x.monthly_loss)
    then raise exception 'An account hit its monthly loss cap, so both stop'; end if;
  if (select coalesce(sum(greatest(0, (entry - exit) * 65 * lots)), 0) from public.fo_orders where status = 'closed' and opened_on >= wk) >= 8000 then raise exception 'Combined weekly loss cap reached'; end if;
  if (select coalesce(sum(greatest(0, (entry - exit) * 65 * lots)), 0) from public.fo_orders where status = 'closed' and opened_on >= mo) >= 12000 then raise exception 'Combined monthly loss cap reached'; end if;
  return new;
end $$;
drop trigger if exists fo_order_gate on public.fo_orders;
create trigger fo_order_gate before insert on public.fo_orders for each row execute function public.fo_order_gate();

-- Size can only rise with a written change: max_lots above 1 needs the account to be out of simulation.
create or replace function public.fo_account_gate() returns trigger language plpgsql as $$
begin
  if new.max_lots > 1 and new.simulation then raise exception 'Raise size only after live validation'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists fo_account_gate on public.fo_accounts;
create trigger fo_account_gate before update on public.fo_accounts for each row execute function public.fo_account_gate();

-- Log every change to signals, orders, accounts, settings and proposals.
create or replace function public.fo_log() returns trigger language plpgsql as $$
begin
  insert into public.fo_audit (actor, event, detail)
  values (coalesce(current_setting('fo.actor', true), 'system'), tg_table_name || ' ' || lower(tg_op), to_jsonb(new));
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['fo_signals', 'fo_orders', 'fo_accounts', 'fo_settings', 'fo_proposals'] loop
    execute format('drop trigger if exists %I_log on public.%I', t, t);
    execute format('create trigger %I_log after insert or update on public.%I for each row execute function public.fo_log()', t, t);
  end loop;
end $$;

alter table public.fo_accounts enable row level security;
alter table public.fo_settings enable row level security;
alter table public.fo_signals enable row level security;
alter table public.fo_orders enable row level security;
alter table public.fo_agent_runs enable row level security;
alter table public.fo_proposals enable row level security;
alter table public.fo_audit enable row level security;
-- No policies: only the service role (server routes and scheduled agents) can touch these tables.
