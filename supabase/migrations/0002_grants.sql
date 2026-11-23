-- Grant permissions to service role (backend writes)
grant all on public.profiles to service_role;
grant all on public.generation_jobs to service_role;
grant all on public.generated_assets to service_role;
grant all on public.asset_files to service_role;
grant all on public.generation_metrics to service_role;

-- Grant read to authenticated (RLS filters by user)
grant select on public.profiles to authenticated;
grant select on public.generation_jobs to authenticated;
grant select on public.generated_assets to authenticated;
grant select on public.asset_files to authenticated;

-- Grant read to anon (for public access if needed, RLS still applies)
grant select on public.profiles to anon;
grant select on public.generation_jobs to anon;
grant select on public.generated_assets to anon;
grant select on public.asset_files to anon;

-- Grant usage on sequences
grant usage on all sequences in schema public to service_role;
grant usage on all sequences in schema public to authenticated;
