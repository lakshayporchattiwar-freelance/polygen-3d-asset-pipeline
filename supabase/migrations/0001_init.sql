-- Migration 0001_init.sql
-- PolyGen database schema (Supabase PostgreSQL)
-- Applied via Supabase CLI to dev project first.

-- Profiles (linked to auth.users)
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Generation jobs
create table if not exists public.generation_jobs (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  prompt         text not null check (char_length(prompt) between 10 and 500),
  quality        text not null default 'standard'
                   check (quality in ('draft','standard','high')),
  status         text not null default 'queued'
                   check (status in ('queued','processing','optimizing','completed','failed')),
  progress       smallint not null default 0 check (progress between 0 and 100),
  selected_model text,
  error_code     text,
  error_message  text,
  created_at     timestamptz not null default now(),
  started_at     timestamptz,
  completed_at   timestamptz,
  updated_at     timestamptz not null default now(),
  constraint chk_failed_has_error
    check (status <> 'failed' or error_code is not null),
  constraint chk_terminal_has_completed_at
    check (status not in ('completed','failed') or completed_at is not null)
);

-- Generated assets
create table if not exists public.generated_assets (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  generation_job_id uuid not null unique references public.generation_jobs(id) on delete cascade,
  asset_name        text not null check (char_length(asset_name) <= 120),
  file_format       text not null default 'glb' check (file_format in ('glb','gltf')),
  file_size         bigint check (file_size >= 0),
  polygon_count     integer check (polygon_count >= 0),
  vertex_count      integer check (vertex_count >= 0),
  has_texture       boolean not null default false,
  created_at        timestamptz not null default now()
);

-- Asset files
create table if not exists public.asset_files (
  id              uuid primary key default gen_random_uuid(),
  asset_id        uuid not null references public.generated_assets(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  storage_bucket  text not null default 'generated-assets',
  storage_path    text not null,
  file_type       text not null
                    check (file_type in ('model_glb','texture_base_color','texture_normal','preview_image')),
  content_type    text not null,
  file_size       bigint check (file_size >= 0),
  checksum_sha256 text,
  created_at      timestamptz not null default now(),
  unique (storage_bucket, storage_path),
  constraint chk_path_owner check (storage_path like user_id::text || '/%')
);

-- Generation metrics
create table if not exists public.generation_metrics (
  id                 uuid primary key default gen_random_uuid(),
  generation_job_id  uuid not null unique references public.generation_jobs(id) on delete cascade,
  model_name         text not null,
  model_version      text,
  gpu_name           text,
  inference_ms       integer, texture_ms integer, optimize_ms integer,
  export_ms          integer, total_ms integer,
  peak_vram_mb       integer,
  raw_polygon_count  integer, final_polygon_count integer,
  created_at         timestamptz not null default now()
);

-- updated_at trigger
drop trigger if exists trg_profiles_updated on public.profiles;
drop trigger if exists trg_jobs_updated on public.generation_jobs;

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger trg_jobs_updated before update on public.generation_jobs
  for each row execute function public.set_updated_at();

-- Indexes
create index if not exists idx_jobs_user_created on public.generation_jobs (user_id, created_at desc);
create index if not exists idx_jobs_active on public.generation_jobs (created_at)
  where status in ('queued','processing','optimizing');
create index if not exists idx_assets_user_created on public.generated_assets (user_id, created_at desc);
create index if not exists idx_files_asset on public.asset_files (asset_id);

-- RLS
alter table public.profiles enable row level security;
alter table public.generation_jobs enable row level security;
alter table public.generated_assets enable row level security;
alter table public.asset_files enable row level security;
alter table public.generation_metrics enable row level security;

-- RLS policies (read own only) — idempotent
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "jobs_select_own" on public.generation_jobs;
drop policy if exists "assets_select_own" on public.generated_assets;
drop policy if exists "files_select_own" on public.asset_files;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "jobs_select_own" on public.generation_jobs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "assets_select_own" on public.generated_assets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "files_select_own" on public.asset_files
  for select to authenticated using (user_id = (select auth.uid()));
