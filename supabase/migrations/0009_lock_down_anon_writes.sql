-- Security hardening found in a signed-out audit of production.
--
-- 1. The primary/style tag write policies from 0007 had no role check, so
--    they applied to the anon role too (Supabase grants anon table
--    privileges by default). Re-create them so only signed-in users pass,
--    the same way the ingredient policies (0004) already do.
--
-- 2. shared_owner_id was meant to be internal, but 0005 only revoked
--    execute from PUBLIC. Supabase also grants execute to anon and
--    authenticated explicitly, so the function stayed callable. Revoke
--    from those roles too. The other shared_* functions are SECURITY
--    DEFINER and run as their owner, so they keep working.

drop policy if exists "tags_insert_primary_style" on public.tags;
drop policy if exists "tags_update_primary_style" on public.tags;
drop policy if exists "tags_delete_primary_style" on public.tags;

create policy "tags_insert_primary_style" on public.tags
  for insert with check (
    (select auth.role()) = 'authenticated'
    and type in ('primary', 'style') and owner_id is null
  );

create policy "tags_update_primary_style" on public.tags
  for update using (
    (select auth.role()) = 'authenticated'
    and type in ('primary', 'style')
  );

create policy "tags_delete_primary_style" on public.tags
  for delete using (
    (select auth.role()) = 'authenticated'
    and type in ('primary', 'style')
  );

revoke execute on function public.shared_owner_id(text) from public, anon, authenticated;
