-- F&O Trader on stock options: each signal and order carries its underlying and lot size.
-- Stock trades share the Nifty trade and loss caps (one budget). Run after 0013_fo_trader.sql.

alter table public.fo_signals add column if not exists underlying text not null default 'NIFTY';
alter table public.fo_signals add column if not exists lot integer not null default 65 check (lot > 0);
alter table public.fo_orders add column if not exists lot integer not null default 65 check (lot > 0);

-- qty followed the Nifty lot; rebuild it from the order's own lot.
alter table public.fo_orders drop column if exists qty;
alter table public.fo_orders add column qty integer generated always as (lots * lot) stored;

create index if not exists fo_signals_underlying on public.fo_signals (underlying, created_at desc);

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
  if new.lot <> s.lot then raise exception 'Order lot % does not match the contract lot %', new.lot, s.lot; end if;
  if new.lots > a.max_lots then raise exception 'Above the lot cap for %', new.account; end if;
  if new.stop >= new.entry then raise exception 'Stop must sit below the entry premium'; end if;
  risk := (new.entry - new.stop) * new.lot * new.lots;
  if risk > a.max_risk then raise exception 'Risk ₹% is above the ₹% cap', round(risk), a.max_risk; end if;
  select coalesce(sum((entry - stop) * lot * lots), 0) into other_risk from public.fo_orders where signal_id = new.signal_id and account <> new.account;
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
  if (select coalesce(sum(greatest(0, (entry - exit) * lot * lots)), 0) from public.fo_orders where account = new.account and status = 'closed' and opened_on >= wk) >= a.weekly_loss
    then raise exception 'Weekly loss cap reached for %', new.account; end if;
  if exists (select 1 from public.fo_accounts x where (select coalesce(sum(greatest(0, (o.entry - o.exit) * o.lot * o.lots)), 0) from public.fo_orders o where o.account = x.broker and o.status = 'closed' and o.opened_on >= mo) >= x.monthly_loss)
    then raise exception 'An account hit its monthly loss cap, so both stop'; end if;
  if (select coalesce(sum(greatest(0, (entry - exit) * lot * lots)), 0) from public.fo_orders where status = 'closed' and opened_on >= wk) >= 8000 then raise exception 'Combined weekly loss cap reached'; end if;
  if (select coalesce(sum(greatest(0, (entry - exit) * lot * lots)), 0) from public.fo_orders where status = 'closed' and opened_on >= mo) >= 12000 then raise exception 'Combined monthly loss cap reached'; end if;
  return new;
end $$;
