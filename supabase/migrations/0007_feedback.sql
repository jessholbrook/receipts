-- Site feedback: a short message, an optional email for a reply, and the page it was sent from.
-- Anyone can send it; nobody can read it through the public API. Moderators read it at /admin.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(btrim(message)) between 3 and 4000),
  email text check (email is null or (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 320)),
  page text check (page is null or (char_length(page) <= 300 and page like '/%')),
  handled boolean not null default false
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;

create policy "Anyone can send feedback"
  on public.feedback for insert
  to anon, authenticated
  with check (handled = false);

-- Moderator: list feedback, newest first. which = 'open' | 'handled' | 'all'.
create or replace function public.admin_list_feedback(token text, which text default 'open')
returns setof public.feedback
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._admin_ok(token) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  return query select * from public.feedback f
    where which = 'all' or (which = 'open' and not f.handled) or (which = 'handled' and f.handled)
    order by f.created_at desc
    limit 500;
end;
$$;

-- Moderator: mark one piece of feedback handled (or reopen it).
create or replace function public.admin_set_feedback_handled(token text, feedback_id uuid, value boolean default true)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public._admin_ok(token) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  update public.feedback set handled = value where id = feedback_id;
end;
$$;

-- Count sent feedback alongside the other anonymous events.
alter table public.events drop constraint if exists events_name_check;
alter table public.events add constraint events_name_check check (name in (
  'copy_citation', 'copy_link', 'copy_results_link', 'source_click', 'lucky',
  'filter', 'search', 'sheet_open', 'show_all', 'submit_success', 'share_landing',
  'feedback_sent'
));
