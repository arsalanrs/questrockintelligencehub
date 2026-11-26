-- What computer a new hire already has. No checkout yet — we look first.

alter table public.university_progress
  add column if not exists equipment jsonb not null default '{}'::jsonb;

comment on column public.university_progress.equipment is
  'Computer the person already has, or a flag that they need one.';
