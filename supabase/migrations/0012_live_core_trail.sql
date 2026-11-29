-- Owner live trading v2: index core + swing slice with a trailing stop.
alter table public.live_trades add column if not exists init_stop numeric;   -- the stop at entry (sets the 1R distance for trailing)
alter table public.live_trades add column if not exists best numeric;        -- best close since the fill
alter table public.live_trades add column if not exists kind text not null default 'swing'; -- 'swing' or 'core'
