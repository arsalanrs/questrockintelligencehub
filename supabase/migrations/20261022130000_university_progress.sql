-- QuestRock University progress: orientation, watch, quiz points, seat certs.

create table if not exists public.university_progress (
  user_id uuid primary key references public.users (id) on delete cascade,
  orientation text[] not null default '{}',
  watched text[] not null default '{}',
  completed jsonb not null default '{}'::jsonb,
  certs text[] not null default '{}',
  points_total int not null default 0,
  updated_at timestamptz not null default now()
);

drop trigger if exists university_progress_set_updated_at on public.university_progress;
create trigger university_progress_set_updated_at
  before update on public.university_progress
  for each row execute function public.set_updated_at();

alter table public.university_progress enable row level security;

revoke all on table public.university_progress from anon;
grant select, insert, update on table public.university_progress to authenticated;
grant select, insert, update, delete on table public.university_progress to service_role;

drop policy if exists university_progress_select_own on public.university_progress;
create policy university_progress_select_own
  on public.university_progress
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists university_progress_insert_own on public.university_progress;
create policy university_progress_insert_own
  on public.university_progress
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists university_progress_update_own on public.university_progress;
create policy university_progress_update_own
  on public.university_progress
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

comment on table public.university_progress is
  'Per-user QuestRock University orientation, lesson checks, points, and seat certificates.';

insert into storage.buckets (id, name, public, file_size_limit)
values ('university-media', 'university-media', true, 104857600)
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit;

drop policy if exists university_media_public_read on storage.objects;
create policy university_media_public_read
  on storage.objects
  for select
  to public
  using (bucket_id = 'university-media');
