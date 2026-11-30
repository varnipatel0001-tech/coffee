-- Run in Supabase SQL Editor.
create table if not exists public.hangout_responses (
  id uuid primary key default gen_random_uuid(),
  response text not null check (response in ('YES','MAYBE_ANOTHER_TIME')),
  selected_location text,
  custom_location text check (char_length(custom_location) <= 120),
  selected_date date,
  selected_time text check (char_length(selected_time) <= 20),
  additional_message text check (char_length(additional_message) <= 500),
  submitted_at timestamptz not null default now()
);
alter table public.hangout_responses enable row level security;
revoke all on public.hangout_responses from anon, authenticated;
grant insert on public.hangout_responses to anon;
grant select on public.hangout_responses to authenticated;

-- Anyone (Rahi) may submit; nobody anonymous may read.
create policy "public can submit" on public.hangout_responses
  for insert to anon with check (
    (response = 'YES' and selected_location is not null and selected_date is not null and selected_time is not null)
    or response = 'MAYBE_ANOTHER_TIME');

-- Only the admin account may read.
create policy "admin can read" on public.hangout_responses
  for select to authenticated using ((auth.jwt() ->> 'email') = 'varnipatel0001@gmail.com');
