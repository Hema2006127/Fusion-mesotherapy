-- =================================================================
--  Table privileges (GRANTs) for the Data API roles.
--  Newer Supabase projects do NOT grant these automatically, which
--  shows up as "permission denied for table …".
--  Row Level Security still decides WHICH rows each role can touch:
--  visitors only read public data; only admins can write.
--  Safe to run more than once.
-- =================================================================
grant usage on schema public to anon, authenticated;

-- storefront (visitors + signed-in users): read catalog & texts
grant select on public.categories, public.products, public.delivery_zones,
                public.site_content, public.settings to anon, authenticated;
-- newsletter sign-up
grant insert on public.subscribers to anon, authenticated;

-- admin panel (signed-in; RLS policies require public.is_admin())
grant select, insert, update, delete on public.categories, public.products, public.delivery_zones,
      public.orders, public.order_items, public.subscribers, public.site_content, public.settings
      to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- RPC functions
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.place_order(jsonb) to anon, authenticated;
