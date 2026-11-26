-- Deal Desk Help queue for Intelligence Hub.
-- Every signed-in loan officer can read the shared queue and submit a request.
-- Executives, admins, and managers can move status. Identity fields stay fixed.

create table if not exists public.deal_desk_requests (
  id uuid primary key default gen_random_uuid(),
  borrower_name text not null,
  loan_identifier text not null,
  request_details text not null,
  submitted_by_user_id uuid references public.users (id) on delete set null,
  submitted_by_name text not null,
  submitted_by_email text not null,
  status text not null default 'received',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deal_desk_requests_status_check
    check (status in ('received', 'in_review', 'resolved')),
  constraint deal_desk_requests_borrower_name_len
    check (char_length(borrower_name) between 1 and 200),
  constraint deal_desk_requests_loan_identifier_len
    check (char_length(loan_identifier) between 1 and 120),
  constraint deal_desk_requests_details_len
    check (char_length(request_details) between 1 and 8000)
);

create index if not exists deal_desk_requests_created_at_idx
  on public.deal_desk_requests (created_at desc);

create or replace function public.deal_desk_requests_lock_identity()
returns trigger
language plpgsql
as $$
begin
  if new.borrower_name is distinct from old.borrower_name
     or new.loan_identifier is distinct from old.loan_identifier
     or new.request_details is distinct from old.request_details
     or new.submitted_by_user_id is distinct from old.submitted_by_user_id
     or new.submitted_by_name is distinct from old.submitted_by_name
     or new.submitted_by_email is distinct from old.submitted_by_email
     or new.created_at is distinct from old.created_at
  then
    raise exception 'Only status can be updated on a Deal Desk request';
  end if;
  return new;
end;
$$;

drop trigger if exists deal_desk_requests_lock_identity on public.deal_desk_requests;
create trigger deal_desk_requests_lock_identity
  before update on public.deal_desk_requests
  for each row execute function public.deal_desk_requests_lock_identity();

drop trigger if exists deal_desk_requests_set_updated_at on public.deal_desk_requests;
create trigger deal_desk_requests_set_updated_at
  before update on public.deal_desk_requests
  for each row execute function public.set_updated_at();

alter table public.deal_desk_requests enable row level security;

revoke all on table public.deal_desk_requests from anon;
grant select, insert, update on table public.deal_desk_requests to authenticated;
grant select, insert, update, delete on table public.deal_desk_requests to service_role;

drop policy if exists deal_desk_requests_select_authenticated on public.deal_desk_requests;
create policy deal_desk_requests_select_authenticated
  on public.deal_desk_requests
  for select
  to authenticated
  using (true);

drop policy if exists deal_desk_requests_insert_own on public.deal_desk_requests;
create policy deal_desk_requests_insert_own
  on public.deal_desk_requests
  for insert
  to authenticated
  with check (
    submitted_by_user_id = auth.uid()
    and lower(submitted_by_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists deal_desk_requests_update_status on public.deal_desk_requests;
create policy deal_desk_requests_update_status
  on public.deal_desk_requests
  for update
  to authenticated
  using (public.current_user_role() in ('executive', 'admin', 'manager'))
  with check (public.current_user_role() in ('executive', 'admin', 'manager'));

comment on table public.deal_desk_requests is
  'Shared Deal Desk Help queue submitted from Intelligence Hub.';
