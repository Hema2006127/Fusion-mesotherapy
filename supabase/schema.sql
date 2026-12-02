-- =================================================================
--  Fusion Mesotherapy — Supabase schema (storefront + admin)
--  Run in: Supabase Dashboard → SQL Editor → New query → Run
--  Safe to re-run.
-- =================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins
-- Who may use admin.html. Add yourself after creating a user in
-- Authentication → Users (see the end of this file).
create table if not exists public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- categories
create table if not exists public.categories (
  code       text primary key,
  name_en    text not null,
  name_ar    text not null,
  desc_en    text,
  desc_ar    text,
  image_url  text,
  sort       int  not null default 0
);
alter table public.categories add column if not exists image_url text;

-- ---------------------------------------------------------------- products
-- sizes: [{ "en": "30 ml · Dropper", "ar": "٣٠ مل · قطّارة", "price": 850 }, ...]
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category        text not null references public.categories(code) on update cascade,
  name_en         text not null,
  name_ar         text not null,
  description_en  text,
  description_ar  text,
  details_en      text,
  details_ar      text,
  how_to_use_en   text,
  how_to_use_ar   text,
  ingredients_en  text,
  ingredients_ar  text,
  sizes           jsonb not null default '[]'::jsonb
                  check (jsonb_typeof(sizes) = 'array' and jsonb_array_length(sizes) > 0),
  image_url       text,
  kind            text not null default 'dropper' check (kind in ('dropper','pump','ampoule','tube','jar','cylinder')),
  tone            text not null default 'white'   check (tone in ('white','black','graphite','smoke','glass')),
  height          int  not null default 320,
  badge_en        text,
  badge_ar        text,
  is_featured     boolean not null default false,
  in_stock        boolean not null default true,
  professional    boolean not null default false,
  is_active       boolean not null default true,
  sort            int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
alter table public.products add column if not exists image_url text;
create index if not exists products_category_idx on public.products(category);

-- ---------------------------------------------------------------- delivery zones
create table if not exists public.delivery_zones (
  code       text primary key,
  name_en    text not null,
  name_ar    text not null,
  fee        numeric(10,2) not null default 0 check (fee >= 0),
  is_active  boolean not null default true,
  sort       int not null default 0
);

-- ---------------------------------------------------------------- orders
create sequence if not exists public.order_no_seq start 1001;

create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_no        text not null unique default ('FM-' || nextval('public.order_no_seq')),
  status          text not null default 'pending'
                  check (status in ('pending','confirmed','dispatched','delivered','cancelled')),
  full_name       text not null,
  email           text,
  phone           text not null,
  alt_phone       text,
  city            text not null references public.delivery_zones(code) on update cascade,
  area            text not null,
  street          text not null,
  building        text,
  floor           text,
  apartment       text,
  notes           text,
  lang            text not null default 'ar' check (lang in ('ar','en')),
  payment_method  text not null default 'cod',
  subtotal        numeric(10,2) not null default 0,
  delivery_fee    numeric(10,2) not null default 0,
  total           numeric(10,2) not null default 0,
  created_at      timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  product_id    uuid references public.products(id) on delete set null,
  product_name  text not null,
  size_label    text,
  unit_price    numeric(10,2) not null,
  qty           int not null check (qty between 1 and 99),
  line_total    numeric(10,2) generated always as (unit_price * qty) stored
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------------------------------------------------------------- newsletter
create table if not exists public.subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  lang        text default 'ar',
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- site texts + settings (edited in admin)
-- site_content.key = a key from assets/i18n.js (e.g. "hero_title"); empty = default text
create table if not exists public.site_content (
  key         text primary key,
  en          text,
  ar          text,
  updated_at  timestamptz not null default now()
);
-- settings: whatsapp, phone, email, instagram
create table if not exists public.settings (
  key    text primary key,
  value  text
);

-- ---------------------------------------------------------------- updated_at triggers
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();

-- =================================================================
--  Row Level Security
--  Visitors: read active products / categories / zones / texts / settings,
--            subscribe, place orders ONLY via place_order().
--  Admins (rows in public.admins): full access to everything.
-- =================================================================
alter table public.admins         enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.subscribers    enable row level security;
alter table public.site_content   enable row level security;
alter table public.settings       enable row level security;

-- public read
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products for select to anon, authenticated using (is_active);
drop policy if exists "public read active zones" on public.delivery_zones;
create policy "public read active zones" on public.delivery_zones for select to anon, authenticated using (is_active);
drop policy if exists "public read content" on public.site_content;
create policy "public read content" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select to anon, authenticated using (true);
drop policy if exists "anyone can subscribe" on public.subscribers;
create policy "anyone can subscribe" on public.subscribers for insert to anon, authenticated with check (true);

-- admin: full access
do $$
declare tbl text;
begin
  foreach tbl in array array['categories','products','delivery_zones','orders','order_items','subscribers','site_content','settings'] loop
    execute format('drop policy if exists "admin all %1$s" on public.%1$I', tbl);
    execute format('create policy "admin all %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', tbl);
  end loop;
end $$;
drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins for select to authenticated using (public.is_admin());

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

-- =================================================================
--  Storage: public bucket "media" for product / category photos.
--  Anyone can view; only admins can upload / replace / delete.
-- =================================================================
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "admin upload media" on storage.objects;
create policy "admin upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- =================================================================
--  place_order(payload) — the only way the storefront writes orders.
--  Prices and delivery fee are recomputed here from the database.
-- =================================================================
create or replace function public.place_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_no       text;
  v_fee      numeric(10,2);
  v_sub      numeric(10,2) := 0;
  v_item     jsonb;
  v_p        public.products%rowtype;
  v_size     jsonb;
  v_qty      int;
  v_idx      int;
begin
  if coalesce(btrim(payload->>'full_name'), '') = ''
     or coalesce(btrim(payload->>'phone'), '') = ''
     or coalesce(btrim(payload->>'area'), '') = ''
     or coalesce(btrim(payload->>'street'), '') = '' then
    raise exception 'missing_required_fields';
  end if;
  if (payload->>'phone') !~ '^\+201[0125][0-9]{8}$' then raise exception 'invalid_phone'; end if;
  if jsonb_typeof(payload->'items') <> 'array' or jsonb_array_length(payload->'items') = 0 then raise exception 'empty_cart'; end if;
  if jsonb_array_length(payload->'items') > 50 then raise exception 'too_many_items'; end if;

  select fee into v_fee from public.delivery_zones where code = payload->>'city' and is_active;
  if not found then raise exception 'invalid_city'; end if;

  insert into public.orders (full_name, email, phone, alt_phone, city, area, street,
                             building, floor, apartment, notes, lang, delivery_fee)
  values (left(btrim(payload->>'full_name'), 120),
          nullif(left(btrim(payload->>'email'), 160), ''),
          payload->>'phone',
          nullif(left(btrim(payload->>'alt_phone'), 20), ''),
          payload->>'city',
          left(btrim(payload->>'area'), 120),
          left(btrim(payload->>'street'), 240),
          nullif(left(btrim(payload->>'building'), 40), ''),
          nullif(left(btrim(payload->>'floor'), 20), ''),
          nullif(left(btrim(payload->>'apartment'), 20), ''),
          nullif(left(btrim(payload->>'notes'), 500), ''),
          case when payload->>'lang' = 'en' then 'en' else 'ar' end,
          v_fee)
  returning id, order_no into v_order_id, v_no;

  for v_item in select * from jsonb_array_elements(payload->'items') loop
    v_qty := greatest(1, least(99, coalesce((v_item->>'qty')::int, 1)));
    v_idx := greatest(0, coalesce((v_item->>'size_index')::int, 0));
    select * into v_p from public.products where id = (v_item->>'product_id')::uuid and is_active and in_stock;
    if not found then raise exception 'product_unavailable'; end if;
    v_size := v_p.sizes -> v_idx;
    if v_size is null then raise exception 'invalid_size'; end if;
    insert into public.order_items (order_id, product_id, product_name, size_label, unit_price, qty)
    values (v_order_id, v_p.id, v_p.name_en, v_size->>'en', (v_size->>'price')::numeric, v_qty);
    v_sub := v_sub + (v_size->>'price')::numeric * v_qty;
  end loop;

  update public.orders set subtotal = v_sub, total = v_sub + v_fee where id = v_order_id;
  return jsonb_build_object('order_no', v_no, 'subtotal', v_sub, 'delivery_fee', v_fee, 'total', v_sub + v_fee);
end;
$$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;

-- =================================================================
--  Seed data (placeholder prices — edit them in admin.html)
-- =================================================================
insert into public.categories (code, name_en, name_ar, desc_en, desc_ar, sort) values
  ('growth',    'Hair Growth',            'نمو الشعر',      'Serums and lotions for a fuller-looking scalp routine.',        'سيرومات ولوشنات لروتين فروة رأس أكثر كثافة.',     1),
  ('meso',      'Mesotherapy',            'الميزوثيرابي',   'Professional ampoules and cocktails for in-clinic protocols.',  'أمبولات وكوكتيلات احترافية لبروتوكولات العيادة.', 2),
  ('treatment', 'Hair Treatment',         'علاج الشعر',     'Intensive masks and concentrates for lengths in need of care.', 'ماسكات ومركّزات مكثّفة للشعر الذي يحتاج عناية.',  3),
  ('care',      'Hair Care',              'العناية بالشعر', 'Daily cleansing and conditioning, refined.',                    'تنظيف وترطيب يومي بلمسة راقية.',                   4),
  ('pro',       'Professional Solutions', 'حلول احترافية',  'Kits and back-bar formats for salons and clinics.',            'أطقم وأحجام احترافية للصالونات والعيادات.',        5)
on conflict (code) do nothing;

insert into public.delivery_zones (code, name_en, name_ar, fee, sort) values
  ('cairo',      'Cairo',             'القاهرة',     60,  1),
  ('giza',       'Giza',              'الجيزة',      60,  2),
  ('alexandria', 'Alexandria',        'الإسكندرية',  80,  3),
  ('other',      'Other governorate', 'محافظة أخرى', 100, 4)
on conflict (code) do nothing;

insert into public.settings (key, value) values
  ('whatsapp', ''), ('phone', ''), ('email', ''), ('instagram', '')
on conflict (key) do nothing;

insert into public.products (slug, category, name_en, name_ar, description_en, description_ar, sizes, kind, tone, height, badge_en, badge_ar, is_featured, in_stock, professional, sort) values
  ('growth-serum', 'growth', 'Growth Serum', 'سيروم النمو',
   'A lightweight scalp serum for the daily hair ritual — absorbs quickly and leaves no residue.',
   'سيروم خفيف لفروة الرأس لروتينك اليومي — يُمتص بسرعة ولا يترك أي أثر.',
   '[{"en":"30 ml · Dropper","ar":"٣٠ مل · قطّارة","price":850},{"en":"60 ml · Salon","ar":"٦٠ مل · صالون","price":1490}]',
   'dropper', 'white', 360, 'Bestseller', 'الأكثر مبيعًا', true, true, false, 1),
  ('meso-ampoule', 'meso', 'Meso Ampoule', 'أمبولة الميزو',
   'Single-dose professional ampoules for in-clinic mesotherapy protocols.',
   'أمبولات احترافية أحادية الجرعة لبروتوكولات الميزوثيرابي في العيادة.',
   '[{"en":"10 × 5 ml","ar":"١٠ × ٥ مل","price":1200}]',
   'ampoule', 'glass', 300, 'Pro', 'احترافي', true, true, true, 2),
  ('scalp-elixir', 'treatment', 'Scalp Elixir', 'إكسير فروة الرأس',
   'A concentrated scalp elixir that soothes and balances between treatments.',
   'إكسير مركّز لفروة الرأس يهدّئ ويوازن بين الجلسات.',
   '[{"en":"50 ml · Dropper","ar":"٥٠ مل · قطّارة","price":790}]',
   'dropper', 'graphite', 350, null, null, true, true, false, 3),
  ('repair-shampoo', 'care', 'Repair Shampoo', 'شامبو الإصلاح',
   'A gentle, low-foam shampoo that cleanses without stripping.',
   'شامبو لطيف قليل الرغوة ينظّف دون أن يجفف الشعر.',
   '[{"en":"250 ml · Pump","ar":"٢٥٠ مل · مضخة","price":520},{"en":"1000 ml · Salon","ar":"١٠٠٠ مل · صالون","price":1650}]',
   'pump', 'black', 380, null, null, true, true, false, 4),
  ('peptide-complex', 'meso', 'Peptide Complex', 'مركّب الببتيد',
   'A peptide-rich professional cocktail for clinic protocols.',
   'كوكتيل احترافي غني بالببتيدات لبروتوكولات العيادة.',
   '[{"en":"5 × 5 ml","ar":"٥ × ٥ مل","price":980}]',
   'ampoule', 'glass', 290, 'New', 'جديد', false, true, true, 5),
  ('density-mask', 'treatment', 'Density Mask', 'ماسك الكثافة',
   'A rich weekly mask that leaves lengths soft, supple and full.',
   'ماسك أسبوعي غني يترك الشعر ناعمًا ومرنًا وكثيفًا.',
   '[{"en":"200 ml · Jar","ar":"٢٠٠ مل · برطمان","price":640}]',
   'jar', 'white', 150, null, null, true, true, false, 6),
  ('fortifying-lotion', 'growth', 'Fortifying Lotion', 'لوشن التقوية',
   'A leave-in lotion that strengthens the daily scalp routine.',
   'لوشن يُترك على الشعر لتقوية روتين فروة الرأس اليومي.',
   '[{"en":"100 ml","ar":"١٠٠ مل","price":710}]',
   'cylinder', 'black', 340, null, null, false, true, false, 7),
  ('silk-conditioner', 'care', 'Silk Conditioner', 'بلسم الحرير',
   'A silky conditioner that detangles and adds shine without weight.',
   'بلسم حريري يفك التشابك ويمنح لمعانًا دون أن يثقل الشعر.',
   '[{"en":"200 ml · Tube","ar":"٢٠٠ مل · أنبوب","price":480}]',
   'tube', 'white', 330, null, null, false, false, false, 8),
  ('pro-cocktail-kit', 'pro', 'Pro Cocktail Kit', 'طقم الكوكتيل الاحترافي',
   'A complete back-bar kit for salon and clinic mesotherapy sessions.',
   'طقم احترافي متكامل لجلسات الميزوثيرابي في الصالون والعيادة.',
   '[{"en":"Kit · 20 sessions","ar":"طقم · ٢٠ جلسة","price":4200}]',
   'cylinder', 'smoke', 320, 'Pro', 'احترافي', false, true, true, 9),
  ('night-concentrate', 'treatment', 'Night Concentrate', 'مركّز الليل',
   'An overnight concentrate that works while you sleep.',
   'مركّز ليلي يعمل أثناء نومك.',
   '[{"en":"30 ml · Dropper","ar":"٣٠ مل · قطّارة","price":920}]',
   'dropper', 'black', 340, 'New', 'جديد', false, true, false, 10)
on conflict (slug) do nothing;

-- =================================================================
--  MAKE YOURSELF ADMIN
--  1) Authentication → Users → "Add user" (email + password, auto-confirm)
--  2) Run this line with your email:
--
--  insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
-- =================================================================
