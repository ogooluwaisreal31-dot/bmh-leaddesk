-- BMH LeadDesk database schema v1
-- Run this in Supabase SQL Editor on a fresh project.

create extension if not exists pgcrypto;

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    email text,
    created_at timestamptz default now()
);

create table public.leads (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    name text not null,
    email text,
    phone text,
    company text,
    source text,
    status text not null default 'New'
        check (status in ('New','Contacted','Qualified','Proposal sent','Converted','Lost')),
    notes text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table public.activities (
    id uuid primary key default gen_random_uuid(),
    lead_id uuid not null references public.leads(id) on delete cascade,
    activity_type text not null,
    description text,
    created_at timestamptz default now()
);

create table public.follow_ups (
    id uuid primary key default gen_random_uuid(),
    lead_id uuid not null references public.leads(id) on delete cascade,
    due_at timestamptz not null,
    status text not null default 'Pending'
        check (status in ('Pending','Completed','Cancelled')),
    notes text,
    created_at timestamptz default now()
);

create index leads_user_id_idx on public.leads(user_id);
create index leads_status_idx on public.leads(status);
create index activities_lead_id_idx on public.activities(lead_id);
create index followups_lead_id_idx on public.follow_ups(lead_id);
create index followups_due_at_idx on public.follow_ups(due_at);

alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.activities enable row level security;
alter table public.follow_ups enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can manage own leads" on public.leads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage activities for own leads" on public.activities for all
using (exists (select 1 from public.leads where leads.id = activities.lead_id and leads.user_id = auth.uid()))
with check (exists (select 1 from public.leads where leads.id = activities.lead_id and leads.user_id = auth.uid()));

create policy "Users can manage follow-ups for own leads" on public.follow_ups for all
using (exists (select 1 from public.leads where leads.id = follow_ups.lead_id and leads.user_id = auth.uid()))
with check (exists (select 1 from public.leads where leads.id = follow_ups.lead_id and leads.user_id = auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
