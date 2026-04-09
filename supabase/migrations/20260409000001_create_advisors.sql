-- ============================================================
-- Migration: Create advisors table
-- Description: Stores advisor profiles who receive daily
--              AI-generated email briefings about their
--              at-risk students.
-- ============================================================

create table if not exists public.advisors (
  id          bigint generated always as identity primary key,
  name        text    not null,
  email       text    not null,
  is_active   boolean not null default true,
  timezone    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Unique constraint so we never duplicate an advisor by email
alter table public.advisors
  add constraint advisors_email_unique unique (email);

-- Index on is_active for the daily "fetch all active advisors" query
create index if not exists idx_advisors_is_active
  on public.advisors (is_active)
  where is_active = true;

-- Auto-update updated_at on row changes
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_advisors_updated_at
  before update on public.advisors
  for each row
  execute function public.set_updated_at();

-- Enable Row Level Security (enforce policies at the API layer)
alter table public.advisors enable row level security;

comment on table  public.advisors            is 'Advisor profiles for the briefing system.';
comment on column public.advisors.is_active   is 'Only active advisors receive daily briefings.';
comment on column public.advisors.timezone    is 'IANA timezone string (e.g. America/Chicago). Nullable; defaults handled in app.';
