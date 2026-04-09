-- ============================================================
-- Migration: Create briefing_runs table
-- Description: Logs every daily-briefing execution per advisor,
--              capturing success/failure status and a details
--              JSONB payload for debugging.
-- ============================================================

create table if not exists public.briefing_runs (
  id          bigint generated always as identity primary key,
  advisor_id  bigint      not null references public.advisors (id) on delete cascade,
  status      text        not null,
  details     jsonb       not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

-- Constrain status to the known set
alter table public.briefing_runs
  add constraint briefing_runs_status_check
  check (status in ('success', 'failure'));

-- Lookup runs by advisor (most recent first)
create index if not exists idx_briefing_runs_advisor_id
  on public.briefing_runs (advisor_id, created_at desc);

-- Enable Row Level Security
alter table public.briefing_runs enable row level security;

comment on table  public.briefing_runs           is 'Audit log of daily briefing executions per advisor.';
comment on column public.briefing_runs.status    is 'Outcome of the briefing run: success or failure.';
comment on column public.briefing_runs.details   is 'Free-form JSONB payload with run metadata (student count, errors, etc.).';
