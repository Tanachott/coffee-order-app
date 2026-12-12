-- =====================================================================
-- Mellow Roast: โครงสร้างฐานข้อมูล (รันใน Supabase → SQL Editor ครั้งเดียว)
-- =====================================================================

-- ---------- ผู้จัดการ ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
-- is_demo = บัญชีเดโมสำหรับโชว์ผลงาน (แก้ได้ แต่ลบข้อมูลหลักไม่ได้)
alter table public.admins add column if not exists is_demo boolean not null default false;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create or replace function public.is_demo_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and is_demo) $$;

-- ผู้จัดการตัวจริง (ไม่ใช่เดโม) เท่านั้นที่ลบข้อมูลได้
create or replace function public.is_full_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and not is_demo) $$;

-- ---------- เมนู ----------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  emoji text not null default '☕',
  sort_order int not null default 0,
  default_topping_ids text[] not null default '{}'  -- ท็อปปิ้งตั้งต้นของหมวด
);

create table if not exists public.toppings (
  id text primary key,
  name text not null,
  price numeric(10,2) not null default 0 check (price >= 0),
  active boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.products (
  id text primary key default ('p' || substr(md5(random()::text), 1, 8)),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  category_id text not null references public.categories (id) on update cascade,
  badge text,
  hot boolean not null default false,
  colors text[] not null default '{"#c9a27d","#eadbc6"}',  -- สีรูปแก้ว (ถ้าไม่มีรูป)
  image_url text,
  topping_ids text[],               -- null = ใช้ท็อปปิ้งตั้งต้นของหมวด
  has_sweetness boolean not null default true,
  has_ice boolean not null default true,
  sold_out boolean not null default false,
  active boolean not null default true,  -- false = ซ่อนจากหน้าลูกค้า
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- โปรโมชัน / โค้ดส่วนลด ----------
create table if not exists public.promotions (
  id bigint generated always as identity primary key,
  code text not null unique,
  description text not null default '',
  percent int not null check (percent between 1 and 100),
  min_total numeric(10,2) not null default 0,
  active boolean not null default true,
  show_banner boolean not null default false,  -- แสดงเป็นแบนเนอร์ในหน้าลูกค้า
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- ออเดอร์ ----------
do $$ begin
  create type public.order_status as enum ('received', 'preparing', 'ready', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

create sequence if not exists public.order_no_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no int not null default nextval('public.order_no_seq'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null,
  phone text,
  mode text not null check (mode in ('pickup', 'delivery')),
  store text,
  address text,
  items jsonb not null,           -- [{product_id,name,qty,unit_price,sweetness,ice,toppings:[{id,name,price}],note}]
  subtotal numeric(10,2) not null,
  promo_code text,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  status public.order_status not null default 'received'
);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.toppings enable row level security;
alter table public.products enable row level security;
alter table public.promotions enable row level security;
alter table public.orders enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- ทุกคนอ่านเมนูได้ / ผู้จัดการแก้ได้
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "admin write categories" on public.categories;
drop policy if exists "admin insert categories" on public.categories;
create policy "admin insert categories" on public.categories for insert with check (public.is_admin());
drop policy if exists "admin update categories" on public.categories;
create policy "admin update categories" on public.categories for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete categories" on public.categories;
create policy "admin delete categories" on public.categories for delete using (public.is_full_admin());

drop policy if exists "public read toppings" on public.toppings;
create policy "public read toppings" on public.toppings for select using (active or public.is_admin());
drop policy if exists "admin write toppings" on public.toppings;
drop policy if exists "admin insert toppings" on public.toppings;
create policy "admin insert toppings" on public.toppings for insert with check (public.is_admin());
drop policy if exists "admin update toppings" on public.toppings;
create policy "admin update toppings" on public.toppings for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete toppings" on public.toppings;
create policy "admin delete toppings" on public.toppings for delete using (public.is_full_admin());

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (active or public.is_admin());
drop policy if exists "admin write products" on public.products;
drop policy if exists "admin insert products" on public.products;
create policy "admin insert products" on public.products for insert with check (public.is_admin());
drop policy if exists "admin update products" on public.products;
create policy "admin update products" on public.products for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete products" on public.products;
create policy "admin delete products" on public.products for delete using (public.is_full_admin());

-- ลูกค้าเห็นเฉพาะโปรที่เป็นแบนเนอร์ (โค้ดอื่นตรวจผ่านฟังก์ชัน check_promo)
drop policy if exists "public read banners" on public.promotions;
create policy "public read banners" on public.promotions for select
  using ((active and show_banner and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_admin());
drop policy if exists "admin write promotions" on public.promotions;
drop policy if exists "admin insert promotions" on public.promotions;
create policy "admin insert promotions" on public.promotions for insert with check (public.is_admin());
drop policy if exists "admin update promotions" on public.promotions;
create policy "admin update promotions" on public.promotions for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete promotions" on public.promotions;
create policy "admin delete promotions" on public.promotions for delete using (public.is_full_admin());

-- ออเดอร์: ลูกค้าสร้างผ่าน place_order เท่านั้น, ผู้จัดการอ่าน/แก้ได้ทั้งหมด
drop policy if exists "admin all orders" on public.orders;
drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders for select using (public.is_admin());
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete orders" on public.orders;
create policy "admin delete orders" on public.orders for delete using (public.is_full_admin());

-- ---------- ฟังก์ชันสำหรับลูกค้า ----------
create or replace function public.find_promo(p_code text, p_subtotal numeric)
returns public.promotions
language sql stable security definer set search_path = public
as $$
  select * from public.promotions
  where upper(code) = upper(trim(p_code)) and active
    and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())
    and p_subtotal >= min_total
  limit 1
$$;

-- ตรวจโค้ดส่วนลด: คืนค่าเปอร์เซ็นต์ (null = ใช้ไม่ได้)
create or replace function public.check_promo(p_code text, p_subtotal numeric)
returns int
language sql stable security definer set search_path = public
as $$ select (public.find_promo(p_code, p_subtotal)).percent $$;

-- สร้างออเดอร์: คำนวณราคาใหม่จากฐานข้อมูลทั้งหมด (กันการแก้ราคาจากฝั่งลูกค้า)
-- p_items: [{product_id, qty, sweetness, ice, topping_ids:[...], note}]
create or replace function public.place_order(
  p_customer_name text, p_phone text, p_mode text, p_store text, p_address text,
  p_items jsonb, p_promo_code text
) returns table (id uuid, order_no int, total numeric)
language plpgsql security definer set search_path = public
as $$
declare
  it jsonb;
  prod public.products;
  allowed text[];
  tops jsonb;
  tops_price numeric;
  unit numeric;
  qty int;
  lines jsonb := '[]'::jsonb;
  sub numeric := 0;
  promo public.promotions;
  disc numeric := 0;
  new_id uuid;
  new_no int;
begin
  if coalesce(trim(p_customer_name), '') = '' then raise exception 'กรุณาใส่ชื่อ'; end if;
  if p_mode not in ('pickup', 'delivery') then raise exception 'รูปแบบการรับไม่ถูกต้อง'; end if;
  if p_mode = 'delivery' and coalesce(trim(p_address), '') = '' then raise exception 'กรุณาใส่ที่อยู่จัดส่ง'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'ตะกร้าว่าง'; end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'รายการมากเกินไป'; end if;
  -- ร้านเดโม: กันสแปมออเดอร์ (ไม่เกิน 30 ออเดอร์ใน 10 นาที)
  if exists (select 1 from public.admins a where a.is_demo)
     and (select count(*) from public.orders o where o.created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'ร้านเดโมรับออเดอร์เต็มแล้ว ลองใหม่อีกครั้งใน 10 นาที';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    select * into prod from public.products p where p.id = it->>'product_id' and p.active;
    if not found then raise exception 'ไม่พบเมนู %', it->>'product_id'; end if;
    if prod.sold_out then raise exception '% หมดแล้ว', prod.name; end if;
    qty := greatest(1, least(50, coalesce((it->>'qty')::int, 1)));

    allowed := coalesce(prod.topping_ids, (select c.default_topping_ids from public.categories c where c.id = prod.category_id), '{}');
    select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'price', t.price) order by t.sort_order), '[]'::jsonb),
           coalesce(sum(t.price), 0)
      into tops, tops_price
      from public.toppings t
     where t.active and t.id = any (allowed)
       and t.id in (select jsonb_array_elements_text(coalesce(it->'topping_ids', '[]'::jsonb)));

    unit := prod.price + tops_price;
    sub := sub + unit * qty;
    lines := lines || jsonb_build_object(
      'product_id', prod.id, 'name', prod.name, 'qty', qty, 'unit_price', unit,
      'sweetness', case when prod.has_sweetness then left(it->>'sweetness', 30) end,
      'ice', case when prod.has_ice and not prod.hot then left(it->>'ice', 30) end,
      'toppings', tops, 'note', left(coalesce(it->>'note', ''), 100));
  end loop;

  if coalesce(trim(p_promo_code), '') <> '' then
    promo := public.find_promo(p_promo_code, sub);
    if promo.id is null then raise exception 'โค้ดส่วนลดใช้ไม่ได้'; end if;
    disc := round(sub * promo.percent / 100.0);
  end if;

  insert into public.orders (customer_name, phone, mode, store, address, items, subtotal, promo_code, discount, total)
  values (left(trim(p_customer_name), 60), left(p_phone, 20), p_mode, left(p_store, 60), left(p_address, 300),
          lines, sub, promo.code, disc, sub - disc)
  returning orders.id, orders.order_no into new_id, new_no;

  return query select new_id, new_no, sub - disc;
end $$;

-- ลูกค้าดูสถานะออเดอร์ของตัวเองด้วยรหัสออเดอร์ (uuid เดาไม่ได้)
create or replace function public.get_order(p_id uuid)
returns table (id uuid, order_no int, created_at timestamptz, status public.order_status, mode text, store text, items jsonb, subtotal numeric, discount numeric, total numeric)
language sql stable security definer set search_path = public
as $$ select o.id, o.order_no, o.created_at, o.status, o.mode, o.store, o.items, o.subtotal, o.discount, o.total from public.orders o where o.id = p_id $$;

-- อัปเดตเวลาแก้ไขอัตโนมัติ
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

-- สิทธิ์เรียกฟังก์ชัน
revoke all on function public.place_order(text, text, text, text, text, jsonb, text) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb, text) to anon, authenticated;
grant execute on function public.check_promo(text, numeric) to anon, authenticated;
grant execute on function public.get_order(uuid) to anon, authenticated;
grant execute on function public.is_demo_admin() to authenticated;
revoke all on function public.find_promo(text, numeric) from public, anon, authenticated;

-- ออเดอร์ใหม่เด้งขึ้นจอผู้จัดการแบบสด (Realtime)
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when others then null; end $$;
