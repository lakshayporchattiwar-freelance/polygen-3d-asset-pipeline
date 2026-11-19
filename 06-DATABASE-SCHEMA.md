# 06 — Database Schema and Data Dictionary

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review. **SQL is documentation only: nothing has been executed against any Supabase project** |
| Scope | Supabase PostgreSQL schema, RLS, storage layout for PolyGen |
| Related | [02-TRD](02-TRD.md), [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [07-Security](07-SECURITY-AND-VULNERABILITY-TESTING.md), [10-API](10-API-CONTRACT.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending.

## 1. Database overview
Supabase PostgreSQL is the selected primary database [C]. No other database is used. Supabase Auth (`auth.users`) and Supabase Storage are proposed and not yet configured [P, OD-04, OD-05]. Metadata and storage paths live in PostgreSQL; GLB and texture binaries live in object storage, never in rows.

## 2. Database architecture
FastAPI is the only writer for pipeline data and connects with the service role (bypasses RLS) **after** it verifies the caller's JWT and checks ownership explicitly. RLS is enabled on every table as defense in depth and for any direct client reads. The frontend never receives the service-role key.

## 3. Entity relationships

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "id = id"
    PROFILES ||--o{ GENERATION_JOBS : "owns"
    GENERATION_JOBS ||--o| GENERATED_ASSETS : "produces"
    PROFILES ||--o{ GENERATED_ASSETS : "owns"
    GENERATED_ASSETS ||--o{ ASSET_FILES : "has"
    GENERATION_JOBS ||--o| GENERATION_METRICS : "measured by"

    PROFILES {
        uuid id PK
        text display_name
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }
    GENERATION_JOBS {
        uuid id PK
        uuid user_id FK
        text prompt
        text quality
        text status
        smallint progress
        text selected_model
        text error_code
        text error_message
        timestamptz created_at
        timestamptz started_at
        timestamptz completed_at
        timestamptz updated_at
    }
    GENERATED_ASSETS {
        uuid id PK
        uuid user_id FK
        uuid generation_job_id FK
        text asset_name
        text file_format
        bigint file_size
        int polygon_count
        int vertex_count
        boolean has_texture
        timestamptz created_at
    }
    ASSET_FILES {
        uuid id PK
        uuid asset_id FK
        uuid user_id FK
        text storage_bucket
        text storage_path
        text file_type
        text content_type
        bigint file_size
        text checksum_sha256
        timestamptz created_at
    }
    GENERATION_METRICS {
        uuid id PK
        uuid generation_job_id FK
        text model_name
        text model_version
        text gpu_name
        int inference_ms
        int texture_ms
        int optimize_ms
        int export_ms
        int total_ms
        int peak_vram_mb
        int raw_polygon_count
        int final_polygon_count
        timestamptz created_at
    }
```

### Entity evaluation
| Proposed entity | Decision | Reason |
|---|---|---|
| `profiles` | Keep [P] | App-level user data linked to `auth.users` |
| `generation_jobs` | Keep [P] | Core job state |
| `generated_assets` | Keep [P] | Asset-level metadata, separate from job state |
| `asset_files` | Keep [P] | GLB now, textures/previews later; storage references |
| `generation_metrics` | Add [P] | Needed to benchmark the unproven 60 s target and GPU limits |
| `model_registry` | Defer | One model in MVP; use config |
| `audit_logs` | Defer | Use application logs; revisit with admin features |

**Naming note:** the status column is `status` (not `generation_status`) so the database column and the API field are identical.

## 4–11. Table definitions (SQL, documentation only)

```sql
-- Migration 0001_init.sql  (EXAMPLE — not executed)

create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.generation_jobs (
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

create table public.generated_assets (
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

create table public.asset_files (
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
  -- path must start with the owner's id (guards against cross-user paths)
  constraint chk_path_owner check (storage_path like user_id::text || '/%')
);

create table public.generation_metrics (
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
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger trg_jobs_updated before update on public.generation_jobs
  for each row execute function public.set_updated_at();

-- profile auto-create on signup (only if Supabase Auth is adopted)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
```

### Key summary

| Table | PK | Foreign keys | Unique | Notable checks |
|---|---|---|---|---|
| `profiles` | `id` | `id → auth.users.id` | — | display_name length |
| `generation_jobs` | `id` | `user_id → profiles.id` | — | prompt length, status/quality enums, progress range, failed has error |
| `generated_assets` | `id` | `user_id → profiles.id`, `generation_job_id → generation_jobs.id` | `generation_job_id` | non-negative sizes/counts |
| `asset_files` | `id` | `asset_id → generated_assets.id`, `user_id → profiles.id` | `(storage_bucket, storage_path)` | file_type enum, path starts with owner id |
| `generation_metrics` | `id` | `generation_job_id → generation_jobs.id` | `generation_job_id` | — |

`asset_files.user_id` is deliberately denormalized so RLS and storage-path checks need no joins.

## 10. Indexing strategy

```sql
create index idx_jobs_user_created on public.generation_jobs (user_id, created_at desc);
create index idx_jobs_active on public.generation_jobs (created_at)
  where status in ('queued','processing','optimizing');
create index idx_assets_user_created on public.generated_assets (user_id, created_at desc);
create index idx_files_asset on public.asset_files (asset_id);
```
Rationale: history listing (user + recency), worker scan/restart recovery (partial index on active states), per-asset file lookup. Primary and unique keys are indexed automatically. Do not add more until query plans justify it.

## 12. Data lifecycle

```mermaid
flowchart LR
    A["Job created (queued)"] --> B["processing / optimizing"]
    B --> C["completed: asset + file rows, GLB in storage"]
    B --> D["failed: error_code and message kept"]
    C --> E["User deletes asset (optional)"]
    C --> F["Retention expiry [D]"]
    D --> F
    E --> G["Storage object + rows removed"]
    F --> G
```

## 13. Row Level Security (examples, not executed)

```sql
alter table public.profiles           enable row level security;
alter table public.generation_jobs    enable row level security;
alter table public.generated_assets   enable row level security;
alter table public.asset_files        enable row level security;
alter table public.generation_metrics enable row level security;  -- no policies = no client access

-- profiles: own row only
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- jobs/assets/files: read own only; writes are done by FastAPI with the service role
create policy "jobs_select_own" on public.generation_jobs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "assets_select_own" on public.generated_assets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "files_select_own" on public.asset_files
  for select to authenticated using (user_id = (select auth.uid()));
-- No insert/update/delete policies for authenticated: clients cannot create or edit jobs directly.
```

**Service-role caveat:** the service role bypasses RLS. Therefore every FastAPI query that handles user data must filter by the verified `user_id` (`WHERE id = :job_id AND user_id = :verified_user`) and return `404` (not `403`) for foreign IDs. These checks are covered by security tests SEC-AZ-01..04.

## 14. Storage architecture [P]
Private bucket `generated-assets`. Logical path: `{user_id}/{generation_job_id}/model.glb`. Additional files (textures, preview) share the prefix.

```sql
-- Storage policy example (defense in depth; the backend normally uses the service role)
create policy "assets_read_own_folder" on storage.objects
  for select to authenticated
  using (bucket_id = 'generated-assets'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
-- No insert/update/delete policies for authenticated users.
```
Delivery: backend-created signed URLs (default TTL 15 min [P]) after ownership check. The bucket must be created as **private**; a security test verifies unauthenticated access fails.

## 15. Migration strategy
SQL files in `supabase/migrations/` named `NNNN_description.sql`, applied in order with the Supabase CLI to a dev project first. Every schema change is a new migration reviewed in a pull request by both developers; no manual dashboard edits to schema. Rollback = a new forward migration.

## 16. Backup considerations [D]
Rely on Supabase platform backups for the chosen plan (verify what the plan includes). Keep migrations in Git so schema is reproducible. Stored GLBs are regenerable from prompts only approximately (generation is non-deterministic), so important assets should be downloaded by the user.

## 17. Data retention [D, OD-08]
Proposed defaults for discussion: keep completed assets until the user deletes them; delete `failed` job rows and temp files after 30 days; keep `generation_metrics` as long as needed for benchmarking. Not decided.

## 18. Example records

`generation_jobs`
| id | user_id | prompt | quality | status | progress | selected_model | error_code |
|---|---|---|---|---|---|---|---|
| `7b1c…e2` | `a3f9…01` | A medieval sword with a glowing blue sapphire | standard | completed | 100 | (model chosen in OD-02) | null |
| `9d44…7a` | `a3f9…01` | An ancient stone castle | high | failed | 45 | (model chosen in OD-02) | OUT_OF_MEMORY |

`generated_assets`: `asset_name='medieval-sword'`, `file_format='glb'`, `polygon_count` and `vertex_count` set from the final mesh, `has_texture=true`.

`asset_files`: `storage_path='a3f9…01/7b1c…e2/model.glb'`, `file_type='model_glb'`, `content_type='model/gltf-binary'`.

(Illustrative placeholders only; no real data exists.)

## API ↔ database field mapping

| API field | Source |
|---|---|
| `job_id` | `generation_jobs.id` |
| `status`, `progress` | `generation_jobs.status`, `.progress` |
| `prompt`, `quality` | `generation_jobs.prompt`, `.quality` |
| `error.code`, `error.message` | `generation_jobs.error_code`, `.error_message` |
| `created_at`, `started_at`, `completed_at` | same-named columns |
| `result.asset_id`, `result.polygon_count`, `result.vertex_count`, `result.file_size_bytes` | `generated_assets.id`, `.polygon_count`, `.vertex_count`, `.file_size` |
| `result.viewer_url` | Signed URL built from `asset_files.storage_path` (not stored) |
| Backend-only (never returned) | `user_id`, `selected_model`, `storage_path`, `generation_metrics.*` |

## Open questions
Supabase Auth adoption (OD-04); Storage adoption vs local disk (OD-05); retention (OD-08); history/delete in MVP (OD-10).
