create extension if not exists "pgcrypto";

create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  approved boolean not null default false,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.invitation_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  campus_id uuid references public.campuses(id) on delete cascade,
  used_by uuid references auth.users(id),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete cascade,
  report_type text not null default 'lost' check (report_type in ('lost', 'found')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 3000),
  latitude double precision,
  longitude double precision,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.campuses enable row level security;
alter table public.profiles enable row level security;
alter table public.invitation_codes enable row level security;
alter table public.reports enable row level security;

create policy "Approved users read campuses"
on public.campuses for select
to authenticated
using (true);

create policy "Users read own profile"
on public.profiles for select
to authenticated
using (user_id = auth.uid());

create policy "Invitation codes cannot be read"
on public.invitation_codes for select
to authenticated
using (false);

create policy "Authenticated users read visible reports"
on public.reports for select
to authenticated
using (hidden = false);

create policy "Approved users insert reports"
on public.reports for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where user_id = auth.uid() and approved = true
  )
);

create policy "Owners delete own reports"
on public.reports for delete
to authenticated
using (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Approved member'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
