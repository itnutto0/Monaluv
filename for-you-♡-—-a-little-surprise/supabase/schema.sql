-- Run this SQL script once in Supabase Dashboard -> SQL Editor
-- Creates tables for surprise config & server-hashed admin auth + public image bucket

create table if not exists public.surprise_configs (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_auth (
  id text primary key,
  salt text not null,
  hash text not null,
  claimed_at timestamptz not null default now()
);

-- Keep tables locked from direct browser/anon access; server API uses service_role key
alter table public.surprise_configs enable row level security;
alter table public.admin_auth enable row level security;

-- Create public-read bucket for couple photos uploaded from Admin Dashboard
insert into storage.buckets (id, name, public)
values ('surprise-uploads', 'surprise-uploads', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read surprise uploads'
  ) then
    create policy "Public read surprise uploads"
      on storage.objects for select
      using (bucket_id = 'surprise-uploads');
  end if;
end $$;
