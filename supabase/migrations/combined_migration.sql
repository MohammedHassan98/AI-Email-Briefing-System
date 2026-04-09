-- ============================================================
-- Combined Migration: All tables for AI Email Briefing System
-- Run this in the Supabase Dashboard SQL Editor in one go.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Shared trigger function
-- ────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ────────────────────────────────────────────────────────────
-- 2. advisors
-- ────────────────────────────────────────────────────────────

create table if not exists public.advisors (
  id          bigint generated always as identity primary key,
  name        text    not null,
  email       text    not null,
  is_active   boolean not null default true,
  timezone    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.advisors
  add constraint advisors_email_unique unique (email);

create index if not exists idx_advisors_is_active
  on public.advisors (is_active)
  where is_active = true;

create trigger trg_advisors_updated_at
  before update on public.advisors
  for each row
  execute function public.set_updated_at();

alter table public.advisors enable row level security;

comment on table  public.advisors            is 'Advisor profiles for the briefing system.';
comment on column public.advisors.is_active   is 'Only active advisors receive daily briefings.';
comment on column public.advisors.timezone    is 'IANA timezone string (e.g. America/Chicago).';

-- ────────────────────────────────────────────────────────────
-- 3. students
-- ────────────────────────────────────────────────────────────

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

alter table public.students
  add constraint students_risk_level_check
  check (risk_level in ('low', 'medium', 'high', 'critical'));

create index if not exists idx_students_advisor_at_risk
  on public.students (advisor_id, risk_level desc, last_name)
  where is_at_risk = true;

create index if not exists idx_students_email
  on public.students (email)
  where email is not null;

create trigger trg_students_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

alter table public.students enable row level security;

comment on table  public.students              is 'Student records with risk indicators, linked to advisors.';
comment on column public.students.advisor_id   is 'FK → advisors.id. Cascade-deletes when the advisor is removed.';
comment on column public.students.risk_level   is 'One of: low, medium, high, critical.';
comment on column public.students.is_at_risk   is 'App-level flag; only at-risk students appear in daily briefings.';

-- ────────────────────────────────────────────────────────────
-- 4. advisor_actions
-- ────────────────────────────────────────────────────────────

create table if not exists public.advisor_actions (
  id          bigint generated always as identity primary key,
  advisor_id  bigint      not null references public.advisors (id) on delete cascade,
  student_id  bigint               references public.students (id) on delete set null,
  action      text        not null,
  created_at  timestamptz not null default now()
);

alter table public.advisor_actions
  add constraint advisor_actions_action_check
  check (action in ('CALL', 'REF', 'DONE', '1', '2', '3', 'OTHER'));

create index if not exists idx_advisor_actions_advisor_id
  on public.advisor_actions (advisor_id, created_at desc);

create index if not exists idx_advisor_actions_student_id
  on public.advisor_actions (student_id)
  where student_id is not null;

alter table public.advisor_actions enable row level security;

comment on table  public.advisor_actions             is 'Append-only action log from advisor email replies.';
comment on column public.advisor_actions.action       is 'Command string: CALL, REF, DONE, 1, 2, 3, or OTHER.';
comment on column public.advisor_actions.student_id   is 'Optional FK → students.id. Set null if the student is deleted.';

-- ────────────────────────────────────────────────────────────
-- 5. briefing_runs
-- ────────────────────────────────────────────────────────────

create table if not exists public.briefing_runs (
  id          bigint generated always as identity primary key,
  advisor_id  bigint      not null references public.advisors (id) on delete cascade,
  status      text        not null,
  details     jsonb       not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

alter table public.briefing_runs
  add constraint briefing_runs_status_check
  check (status in ('success', 'failure'));

create index if not exists idx_briefing_runs_advisor_id
  on public.briefing_runs (advisor_id, created_at desc);

alter table public.briefing_runs enable row level security;

comment on table  public.briefing_runs           is 'Audit log of daily briefing executions per advisor.';
comment on column public.briefing_runs.status    is 'Outcome of the briefing run: success or failure.';
comment on column public.briefing_runs.details   is 'Free-form JSONB payload with run metadata.';
