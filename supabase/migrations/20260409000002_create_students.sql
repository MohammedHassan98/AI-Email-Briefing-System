-- ============================================================
-- Migration: Create students table
-- Description: Stores student records with risk metadata.
--              Each student belongs to one advisor.
-- ============================================================

create table if not exists public.students (
  id                bigint generated always as identity primary key,
  advisor_id        bigint      not null references public.advisors (id) on delete cascade,
  first_name        text        not null,
  last_name         text        not null,
  email             text,
  risk_level        text        not null default 'low',
  risk_reason       text,
  last_activity_at  timestamptz,
  notes             text,
  is_at_risk        boolean     not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Constrain risk_level to known values
alter table public.students
  add constraint students_risk_level_check
  check (risk_level in ('low', 'medium', 'high', 'critical'));

-- Primary lookup: all at-risk students for a given advisor, ordered by risk
create index if not exists idx_students_advisor_at_risk
  on public.students (advisor_id, risk_level desc, last_name)
  where is_at_risk = true;

-- Optional: look up student by email
create index if not exists idx_students_email
  on public.students (email)
  where email is not null;

-- Reuse the shared set_updated_at() trigger function created in the advisors migration
create trigger trg_students_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

-- Enable Row Level Security
alter table public.students enable row level security;

comment on table  public.students              is 'Student records with risk indicators, linked to advisors.';
comment on column public.students.advisor_id   is 'FK → advisors.id.  Cascade-deletes when the advisor is removed.';
comment on column public.students.risk_level   is 'One of: low, medium, high, critical.';
comment on column public.students.is_at_risk   is 'App-level flag; only at-risk students appear in daily briefings.';
