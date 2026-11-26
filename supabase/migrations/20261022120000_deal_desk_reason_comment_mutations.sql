-- Deal Desk: reason for request + comment edit/delete by author or managers.

alter table public.deal_desk_requests
  add column if not exists reason text;

update public.deal_desk_requests
set reason = 'new_deal_scenario'
where reason is null;

alter table public.deal_desk_requests
  alter column reason set default 'new_deal_scenario';

alter table public.deal_desk_requests
  alter column reason set not null;

alter table public.deal_desk_requests
  drop constraint if exists deal_desk_requests_reason_check;

alter table public.deal_desk_requests
  add constraint deal_desk_requests_reason_check
  check (reason in ('new_deal_scenario', 'second_voice_pitch', 'cd_pitch'));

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
     or new.reason is distinct from old.reason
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

alter table public.deal_desk_comments
  add column if not exists updated_at timestamptz;

grant update, delete on table public.deal_desk_comments to authenticated;

drop policy if exists deal_desk_comments_update on public.deal_desk_comments;
create policy deal_desk_comments_update
  on public.deal_desk_comments
  for update
  to authenticated
  using (
    author_user_id = auth.uid()
    or public.current_user_role() in ('executive', 'admin', 'manager')
  )
  with check (
    author_user_id = auth.uid()
    or public.current_user_role() in ('executive', 'admin', 'manager')
  );

drop policy if exists deal_desk_comments_delete on public.deal_desk_comments;
create policy deal_desk_comments_delete
  on public.deal_desk_comments
  for delete
  to authenticated
  using (
    author_user_id = auth.uid()
    or public.current_user_role() in ('executive', 'admin', 'manager')
  );

comment on column public.deal_desk_requests.reason is
  'Why the LO submitted: new_deal_scenario, second_voice_pitch, or cd_pitch.';
