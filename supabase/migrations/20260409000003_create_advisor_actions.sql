-- ============================================================
-- Migration: Create advisor_actions table
-- Description: Append-only log of actions taken by advisors
--              in response to briefing emails (e.g. CALL, REF,
--              DONE, or free-form replies classified by AI).
-- ============================================================

create table if not exists public.advisor_actions (
  id          bigint generated always as identity primary key,
  advisor_id  bigint      not null references public.advisors (id) on delete cascade,
  student_id  bigint               references public.students (id) on delete set null,
  action      text        not null,
  created_at  timestamptz not null default now()
);

-- Constrain action to the known command set
alter table public.advisor_actions
  add constraint advisor_actions_action_check
  check (action in ('CALL', 'REF', 'DONE', '1', '2', '3', 'OTHER'));

-- Lookup actions by advisor (recent-first)
create index if not exists idx_advisor_actions_advisor_id
  on public.advisor_actions (advisor_id, created_at desc);

-- Lookup actions for a specific student
create index if not exists idx_advisor_actions_student_id
  on public.advisor_actions (student_id)
  where student_id is not null;

-- Enable Row Level Security
alter table public.advisor_actions enable row level security;

comment on table  public.advisor_actions             is 'Append-only action log from advisor email replies.';
comment on column public.advisor_actions.action       is 'Command string: CALL, REF, DONE, 1, 2, 3, or OTHER.';
comment on column public.advisor_actions.student_id   is 'Optional FK → students.id.  Set null if the student is deleted.';
