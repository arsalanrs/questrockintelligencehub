-- Deal Desk: Express/Strategy tracks, split loan IDs, comment threads, LO-only visibility.

alter table public.deal_desk_requests
  add column if not exists lendingpad_loan_number text,
  add column if not exists shape_id text,
  add column if not exists track text not null default 'express';

update public.deal_desk_requests
set lendingpad_loan_number = nullif(trim(loan_identifier), '')
where lendingpad_loan_number is null
  and shape_id is null
  and nullif(trim(loan_identifier), '') is not null;

alter table public.deal_desk_requests
  drop constraint if exists deal_desk_requests_track_check;
alter table public.deal_desk_requests
  add constraint deal_desk_requests_track_check
  check (track in ('express', 'strategy'));

alter table public.deal_desk_requests
  drop constraint if exists deal_desk_requests_identifier_present;
alter table public.deal_desk_requests
  add constraint deal_desk_requests_identifier_present
  check (
    coalesce(nullif(trim(lendingpad_loan_number), ''), '') <> ''
    or coalesce(nullif(trim(shape_id), ''), '') <> ''
  );

create or replace function public.deal_desk_requests_lock_identity()
returns trigger
language plpgsql
as $$
begin
  if new.borrower_name is distinct from old.borrower_name
     or new.loan_identifier is distinct from old.loan_identifier
     or new.lendingpad_loan_number is distinct from old.lendingpad_loan_number
     or new.shape_id is distinct from old.shape_id
     or new.request_details is distinct from old.request_details
     or new.submitted_by_user_id is distinct from old.submitted_by_user_id
     or new.submitted_by_name is distinct from old.submitted_by_name
     or new.submitted_by_email is distinct from old.submitted_by_email
     or new.created_at is distinct from old.created_at
  then
    raise exception 'Only status and track can be updated on a Deal Desk request';
  end if;
  return new;
end;
$$;

create table if not exists public.deal_desk_comments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.deal_desk_requests (id) on delete cascade,
  author_user_id uuid references public.users (id) on delete set null,
  author_name text not null,
  author_email text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint deal_desk_comments_body_len check (char_length(body) between 1 and 4000)
);

create index if not exists deal_desk_comments_request_created_idx
  on public.deal_desk_comments (request_id, created_at);

create table if not exists public.deal_desk_thread_reads (
  user_id uuid not null references public.users (id) on delete cascade,
  request_id uuid not null references public.deal_desk_requests (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (user_id, request_id)
);

alter table public.deal_desk_comments enable row level security;
alter table public.deal_desk_thread_reads enable row level security;

revoke all on table public.deal_desk_comments from anon;
revoke all on table public.deal_desk_thread_reads from anon;
grant select, insert on table public.deal_desk_comments to authenticated;
grant select, insert, update on table public.deal_desk_thread_reads to authenticated;
grant select, insert, update, delete on table public.deal_desk_comments to service_role;
grant select, insert, update, delete on table public.deal_desk_thread_reads to service_role;

drop policy if exists deal_desk_requests_select_authenticated on public.deal_desk_requests;
create policy deal_desk_requests_select_authenticated
  on public.deal_desk_requests
  for select
  to authenticated
  using (
    submitted_by_user_id = auth.uid()
    or public.current_user_role() in ('executive', 'admin', 'manager')
  );

drop policy if exists deal_desk_comments_select on public.deal_desk_comments;
create policy deal_desk_comments_select
  on public.deal_desk_comments
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.deal_desk_requests r
      where r.id = request_id
        and (
          r.submitted_by_user_id = auth.uid()
          or public.current_user_role() in ('executive', 'admin', 'manager')
        )
    )
  );

drop policy if exists deal_desk_comments_insert on public.deal_desk_comments;
create policy deal_desk_comments_insert
  on public.deal_desk_comments
  for insert
  to authenticated
  with check (
    author_user_id = auth.uid()
    and lower(author_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and exists (
      select 1
      from public.deal_desk_requests r
      where r.id = request_id
        and (
          r.submitted_by_user_id = auth.uid()
          or public.current_user_role() in ('executive', 'admin', 'manager')
        )
    )
  );

drop policy if exists deal_desk_thread_reads_select on public.deal_desk_thread_reads;
create policy deal_desk_thread_reads_select
  on public.deal_desk_thread_reads
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists deal_desk_thread_reads_insert on public.deal_desk_thread_reads;
create policy deal_desk_thread_reads_insert
  on public.deal_desk_thread_reads
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists deal_desk_thread_reads_update on public.deal_desk_thread_reads;
create policy deal_desk_thread_reads_update
  on public.deal_desk_thread_reads
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

comment on column public.deal_desk_requests.track is
  'express = 3-4 hours; strategy = up to 5 days.';
