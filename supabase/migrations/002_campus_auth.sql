alter table public.campuses
  add column if not exists workplace_name text not null default '',
  add column if not exists email_domain text,
  add column if not exists buildings text[] not null default '{}';

create unique index if not exists campuses_email_domain_unique
  on public.campuses (lower(email_domain))
  where email_domain is not null;

alter table public.profiles
  add column if not exists campus_id uuid references public.campuses(id) on delete set null,
  add column if not exists avatar_url text;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('member', 'campus_admin', 'admin'));

update public.profiles p
set display_name = split_part(u.email, '@', 1),
    avatar_url = coalesce(u.raw_user_meta_data->>'picture', u.raw_user_meta_data->>'avatar_url')
from auth.users u
where p.user_id = u.id
  and u.email is not null;

create table if not exists public.campus_setup_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid not null unique references auth.users(id) on delete cascade,
  requested_email text not null,
  email_domain text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.campus_setup_requests enable row level security;
revoke all on public.campus_setup_requests from anon, authenticated;
grant all on public.campus_setup_requests to service_role;

revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "Approved users read campuses" on public.campuses;
create policy "Authenticated users read campuses"
on public.campuses for select
to authenticated
using (true);

drop policy if exists "Authenticated users read visible reports" on public.reports;
create policy "Approved users read visible reports"
on public.reports for select
to authenticated
using (
  hidden = false
  and exists (
    select 1 from public.profiles
    where user_id = auth.uid() and approved = true
      and campus_id = reports.campus_id
  )
);

drop policy if exists "Approved users insert reports" on public.reports;
create policy "Approved users insert campus reports"
on public.reports for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where user_id = auth.uid()
      and approved = true
      and campus_id = reports.campus_id
  )
);

drop policy if exists "Owners delete own reports" on public.reports;
create policy "Approved owners delete own reports"
on public.reports for delete
to authenticated
using (
  user_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where user_id = auth.uid()
      and approved = true
      and campus_id = reports.campus_id
  )
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name, avatar_url)
  values (
    new.id,
    coalesce(split_part(new.email, '@', 1), ''),
    coalesce(new.raw_user_meta_data->>'picture', new.raw_user_meta_data->>'avatar_url')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create or replace function public.redeem_campus_setup(
  p_token_hash text,
  p_user_id uuid,
  p_email text,
  p_workplace_name text,
  p_campus_name text,
  p_latitude double precision,
  p_longitude double precision,
  p_buildings text[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  setup_request public.campus_setup_requests%rowtype;
  new_campus_id uuid;
begin
  select * into setup_request
  from public.campus_setup_requests
  where token_hash = p_token_hash
  for update;

  if not found then
    raise exception 'Setup link is invalid';
  end if;
  if setup_request.redeemed_at is not null then
    raise exception 'Setup link has already been used';
  end if;
  if setup_request.expires_at <= now() then
    raise exception 'Setup link has expired';
  end if;
  if setup_request.requested_by <> p_user_id
     or lower(setup_request.requested_email) <> lower(p_email)
     or lower(setup_request.email_domain) <> lower(split_part(p_email, '@', 2)) then
    raise exception 'Setup link does not match the signed-in university account';
  end if;
  if exists (
    select 1 from public.campuses
    where lower(email_domain) = lower(setup_request.email_domain)
  ) then
    raise exception 'A campus is already registered for this email domain';
  end if;

  insert into public.campuses (
    workplace_name, name, email_domain, latitude, longitude, buildings
  )
  values (
    p_workplace_name, p_campus_name, lower(setup_request.email_domain),
    p_latitude, p_longitude, coalesce(p_buildings, '{}')
  )
  returning id into new_campus_id;

  update public.profiles
  set campus_id = new_campus_id, approved = true, role = 'campus_admin'
  where user_id = p_user_id;

  if not found then
    raise exception 'User profile is missing';
  end if;

  update public.campus_setup_requests
  set redeemed_at = now()
  where id = setup_request.id;

  return new_campus_id;
end;
$$;

revoke all on function public.redeem_campus_setup(
  text, uuid, text, text, text, double precision, double precision, text[]
) from public, anon, authenticated;
grant execute on function public.redeem_campus_setup(
  text, uuid, text, text, text, double precision, double precision, text[]
) to service_role;
