-- Free join and trainings (Dec 2026).
-- 1. join_requests: every free-join or business enquiry is saved here first, so no one is lost if the sign-in
--    email fails (e.g. before custom SMTP is set up). Server-only: RLS on, no policies; the API writes with the
--    service role and admins read it on /admin/growth.
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email) and position('@' in email) > 1),
  kind text not null default 'retail' check (kind in ('retail', 'b2b')),
  name text,
  company text,
  plan text,
  note text,
  country text check (country is null or country in ('US', 'IN', 'OTHER')),
  ref_code text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  page text,
  status text not null default 'requested' check (status in ('requested', 'emailed', 'joined', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, kind)
);
alter table public.join_requests enable row level security;

-- When a requester finishes sign-up, mark their request joined (matched on email).
create or replace function public.mark_join_request_joined() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.join_requests j set status = 'joined', updated_at = now()
  from auth.users u where u.id = new.id and j.email = lower(u.email) and j.kind = 'retail' and j.status <> 'joined';
  return new;
end;
$$;
drop trigger if exists profiles_mark_join_request on public.profiles;
create trigger profiles_mark_join_request after insert on public.profiles for each row execute function public.mark_join_request_joined();

-- 2. trainings: stage-mapped trainings. The code ships a starter catalog (src/lib/trainings.ts); a row here
--    overrides a catalog item by id, and an admin's approval is what puts a training in front of members.
create table if not exists public.trainings (
  id text primary key,
  stage smallint not null check (stage between 1 and 6),
  title text not null,
  summary text not null default '',
  format text not null default 'lesson' check (format in ('video', 'lesson', 'worksheet', 'tool')),
  minutes smallint not null default 5,
  video_url text,
  poster text,
  script text,
  assets jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'approved', 'retired')),
  sort smallint not null default 0,
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.trainings enable row level security;
-- Signed-in members see approved trainings only; drafts and retired items stay with admins (service role).
drop policy if exists "members read approved trainings" on public.trainings;
create policy "members read approved trainings" on public.trainings for select to authenticated using (status = 'approved');
