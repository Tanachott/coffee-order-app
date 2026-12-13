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
-- role: owner = เจ้าของร้าน (ทุกอย่าง + รายงานยอดขาย), staff = พนักงาน (ออเดอร์ + ตั้งของหมด)
alter table public.admins add column if not exists role text not null default 'owner';
do $$ begin
  alter table public.admins add constraint admins_role_check check (role in ('owner', 'staff'));
exception when duplicate_object then null; end $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create or replace function public.is_demo_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and is_demo) $$;

create or replace function public.is_owner()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner') $$;

-- เจ้าของร้านตัวจริง (ไม่ใช่เดโม) เท่านั้นที่ลบข้อมูลได้
create or replace function public.is_full_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner' and not is_demo) $$;

-- บทบาทของผู้ใช้ที่ล็อกอินอยู่: 'owner' / 'staff' / null
create or replace function public.my_role()
returns text
language sql stable security definer set search_path = public
as $$ select role from public.admins where user_id = auth.uid() $$;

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

-- ---------- สาขา ----------
create table if not exists public.branches (
  id text primary key default ('b' || substr(md5(random()::text), 1, 6)),
  name text not null,
  address text not null default '',
  hours text not null default '07:00-18:00',
  is_open boolean not null default true,      -- ปิดรับออเดอร์ชั่วคราวได้
  pickup boolean not null default true,       -- รับเองที่ร้านได้
  delivery boolean not null default true,     -- จัดส่งได้
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  free_delivery_min numeric(10,2) not null default 0,  -- สั่งครบเท่านี้ส่งฟรี (0 = ไม่มี)
  sort_order int not null default 0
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
alter table public.orders add column if not exists branch_id text;
alter table public.orders add column if not exists payment_method text not null default 'cash';
alter table public.orders add column if not exists delivery_fee numeric(10,2) not null default 0;
alter table public.orders drop constraint if exists orders_payment_check;
alter table public.orders add constraint orders_payment_check check (payment_method in ('cash', 'transfer', 'promptpay'));

-- ---------- การชำระเงินด้วย QR พร้อมเพย์ + ตรวจสลิป ----------
-- unpaid = ยังไม่จ่าย, pending = ส่งสลิปแล้วรอตรวจ, paid = จ่ายแล้ว, rejected = สลิปไม่ผ่าน
alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders add column if not exists slip_path text;      -- ไฟล์สลิปใน Storage (bucket: slips)
alter table public.orders add column if not exists slip_ref text;       -- เลขอ้างอิงธุรกรรมจากสลิป (กันสลิปซ้ำ)
alter table public.orders add column if not exists slip_attempts int not null default 0;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists verify_note text;
do $$ begin
  alter table public.orders add constraint orders_payment_status_check check (payment_status in ('unpaid', 'pending', 'paid', 'rejected'));
exception when duplicate_object then null; end $$;
create unique index if not exists orders_slip_ref_key on public.orders (slip_ref) where slip_ref is not null;

-- ---------- ตั้งค่าร้าน (มีแถวเดียว) ----------
create table if not exists public.shop_settings (
  id int primary key default 1 check (id = 1),
  shop_name text not null default 'Mellow Roast',
  promptpay_id text not null default '',     -- เบอร์มือถือ / เลขบัตรประชาชน / เลขผู้เสียภาษี
  promptpay_name text not null default '',   -- ชื่อบัญชีที่ลูกค้าจะเห็น
  updated_at timestamptz not null default now()
);
insert into public.shop_settings (id) values (1) on conflict do nothing;

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.toppings enable row level security;
alter table public.products enable row level security;
alter table public.promotions enable row level security;
alter table public.orders enable row level security;
alter table public.branches enable row level security;
alter table public.shop_settings enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- ทุกคนอ่านเมนูได้ / ผู้จัดการแก้ได้
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "admin write categories" on public.categories;
drop policy if exists "admin insert categories" on public.categories;
create policy "admin insert categories" on public.categories for insert with check (public.is_owner());
drop policy if exists "admin update categories" on public.categories;
create policy "admin update categories" on public.categories for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete categories" on public.categories;
create policy "admin delete categories" on public.categories for delete using (public.is_full_admin());

drop policy if exists "public read toppings" on public.toppings;
create policy "public read toppings" on public.toppings for select using (active or public.is_admin());
drop policy if exists "admin write toppings" on public.toppings;
drop policy if exists "admin insert toppings" on public.toppings;
create policy "admin insert toppings" on public.toppings for insert with check (public.is_owner());
drop policy if exists "admin update toppings" on public.toppings;
create policy "admin update toppings" on public.toppings for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete toppings" on public.toppings;
create policy "admin delete toppings" on public.toppings for delete using (public.is_full_admin());

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (active or public.is_admin());
drop policy if exists "admin write products" on public.products;
drop policy if exists "admin insert products" on public.products;
create policy "admin insert products" on public.products for insert with check (public.is_owner());
drop policy if exists "admin update products" on public.products;
create policy "admin update products" on public.products for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete products" on public.products;
create policy "admin delete products" on public.products for delete using (public.is_full_admin());

drop policy if exists "public read branches" on public.branches;
create policy "public read branches" on public.branches for select using (true);
drop policy if exists "admin insert branches" on public.branches;
create policy "admin insert branches" on public.branches for insert with check (public.is_owner());
drop policy if exists "admin update branches" on public.branches;
create policy "admin update branches" on public.branches for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete branches" on public.branches;
create policy "admin delete branches" on public.branches for delete using (public.is_full_admin());

drop policy if exists "public read settings" on public.shop_settings;
create policy "public read settings" on public.shop_settings for select using (true);
drop policy if exists "owner update settings" on public.shop_settings;
create policy "owner update settings" on public.shop_settings for update using (public.is_owner()) with check (public.is_owner());

-- ลูกค้าเห็นเฉพาะโปรที่เป็นแบนเนอร์ (โค้ดอื่นตรวจผ่านฟังก์ชัน check_promo)
drop policy if exists "public read banners" on public.promotions;
create policy "public read banners" on public.promotions for select
  using ((active and show_banner and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_owner());
drop policy if exists "admin write promotions" on public.promotions;
drop policy if exists "admin insert promotions" on public.promotions;
create policy "admin insert promotions" on public.promotions for insert with check (public.is_owner());
drop policy if exists "admin update promotions" on public.promotions;
create policy "admin update promotions" on public.promotions for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete promotions" on public.promotions;
create policy "admin delete promotions" on public.promotions for delete using (public.is_full_admin());

-- ออเดอร์: ลูกค้าสร้างผ่าน place_order เท่านั้น, ผู้จัดการอ่าน/แก้ได้ทั้งหมด
drop policy if exists "admin all orders" on public.orders;
drop policy if exists "admin read orders" on public.orders;
-- พนักงานเห็นออเดอร์ 2 วันล่าสุด (พอสำหรับทำงาน) / เจ้าของเห็นทั้งหมด
create policy "admin read orders" on public.orders for select
  using (public.is_owner() or (public.is_admin() and created_at > now() - interval '2 days'));
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "admin delete orders" on public.orders;
create policy "admin delete orders" on public.orders for delete using (public.is_full_admin());

-- ---------- ฟังก์ชันสำหรับพนักงาน (แก้ได้เฉพาะช่องที่จำเป็น) ----------
create or replace function public.set_order_status(p_id uuid, p_status public.order_status)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  update public.orders set status = p_status where id = p_id;
end $$;

create or replace function public.set_product_sold_out(p_id text, p_sold_out boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  update public.products set sold_out = p_sold_out where id = p_id;
end $$;

create or replace function public.set_topping_active(p_id text, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  update public.toppings set active = p_active where id = p_id;
end $$;

create or replace function public.set_branch_open(p_id text, p_open boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  update public.branches set is_open = p_open where id = p_id;
end $$;

-- พนักงานยืนยัน / ปฏิเสธการชำระเงินเอง (กรณีระบบตรวจสลิปอัตโนมัติไม่ได้)
create or replace function public.set_payment_status(p_id uuid, p_status text, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  if p_status not in ('unpaid', 'pending', 'paid', 'rejected') then raise exception 'สถานะไม่ถูกต้อง'; end if;
  update public.orders
     set payment_status = p_status,
         paid_at = case when p_status = 'paid' then now() end,
         verify_note = coalesce(p_note, case p_status when 'paid' then 'พนักงานยืนยันยอดแล้ว'
                                                     when 'rejected' then 'พนักงานตรวจแล้วไม่พบยอดโอน' end)
   where id = p_id;
end $$;

-- ร้านเดโม: จำลองการตรวจสลิป (ใช้ได้เฉพาะตอนมีบัญชีเดโมในระบบ)
create or replace function public.demo_verify_slip(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  if not exists (select 1 from public.admins a where a.is_demo) then raise exception 'ใช้ได้เฉพาะร้านเดโม'; end if;
  select * into o from public.orders where id = p_id;
  if not found or o.payment_method <> 'promptpay' then raise exception 'ไม่พบออเดอร์'; end if;
  if o.payment_status = 'paid' then return 'paid'; end if;
  if o.slip_attempts >= 5 then raise exception 'ส่งสลิปเกินจำนวนครั้งที่กำหนด กรุณาติดต่อร้าน'; end if;
  update public.orders set payment_status = 'paid', paid_at = now(), slip_attempts = slip_attempts + 1,
         slip_ref = 'DEMO-' || replace(p_id::text, '-', ''), verify_note = 'เดโม: จำลองการตรวจสลิปผ่าน'
   where id = p_id;
  return 'paid';
end $$;

-- ---------- ทีมงาน (เจ้าของร้านตัวจริงเท่านั้น) ----------
-- พนักงานสมัครบัญชีเองที่หน้า #/admin แล้วเจ้าของร้านเพิ่มอีเมลเข้าทีม
create or replace function public.list_team()
returns table (user_id uuid, email text, role text, is_demo boolean, last_sign_in_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select a.user_id, u.email::text, a.role, a.is_demo, u.last_sign_in_at
  from public.admins a join auth.users u on u.id = a.user_id
  where public.is_owner()
  order by a.role, u.email
$$;

create or replace function public.add_team_member(p_email text, p_role text)
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not public.is_full_admin() then raise exception 'เฉพาะเจ้าของร้าน (บัญชีเดโมเพิ่มทีมงานไม่ได้)'; end if;
  if p_role not in ('owner', 'staff') then raise exception 'บทบาทไม่ถูกต้อง'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'ไม่พบบัญชีนี้ ให้พนักงานกด "สมัครบัญชีพนักงาน" ที่หน้าเข้าสู่ระบบก่อน'; end if;
  insert into public.admins (user_id, role) values (uid, p_role)
  on conflict (user_id) do update set role = excluded.role;
end $$;

create or replace function public.remove_team_member(p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_full_admin() then raise exception 'เฉพาะเจ้าของร้าน (บัญชีเดโมลบทีมงานไม่ได้)'; end if;
  if p_user_id = auth.uid() then raise exception 'ลบบัญชีตัวเองไม่ได้'; end if;
  delete from public.admins where user_id = p_user_id;
end $$;

-- ---------- รายงานยอดขาย (เจ้าของร้านเท่านั้น) ----------
-- ช่วงวันที่ตามเวลาไทย, ไม่นับออเดอร์ที่ยกเลิก
create or replace function public.sales_report(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_owner() then raise exception 'เฉพาะเจ้าของร้าน'; end if;
  with o as (
    select *, (created_at at time zone 'Asia/Bangkok')::date as d
    from public.orders
    where (created_at at time zone 'Asia/Bangkok')::date between p_from and p_to
  ), ok as (select * from o where status <> 'cancelled'),
  items as (
    select i->>'name' as name, (i->>'qty')::int as qty, (i->>'qty')::int * (i->>'unit_price')::numeric as revenue
    from ok, jsonb_array_elements(ok.items) i
  )
  select jsonb_build_object(
    'summary', (select jsonb_build_object(
        'orders', count(*), 'gross', coalesce(sum(subtotal), 0), 'discount', coalesce(sum(discount), 0),
        'net', coalesce(sum(total), 0), 'avg', coalesce(round(avg(total), 2), 0),
        'cups', (select coalesce(sum(qty), 0) from items),
        'cancelled', (select count(*) from o where status = 'cancelled'),
        'pickup', count(*) filter (where mode = 'pickup'), 'delivery', count(*) filter (where mode = 'delivery'),
        'delivery_fee', coalesce(sum(delivery_fee), 0),
        'cash', coalesce(sum(total) filter (where payment_method = 'cash'), 0),
        'transfer', coalesce(sum(total) filter (where payment_method = 'transfer'), 0),
        'promptpay', coalesce(sum(total) filter (where payment_method = 'promptpay'), 0))
      from ok),
    'hours', (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'orders', coalesce(x.n, 0), 'net', coalesce(x.net, 0)) order by h), '[]')
              from generate_series(6, 22) h
              left join (select extract(hour from created_at at time zone 'Asia/Bangkok')::int hr, count(*) n, sum(total) net from ok group by 1) x on x.hr = h),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('date', g.d::date, 'orders', coalesce(x.orders, 0), 'gross', coalesce(x.gross, 0),
                                                           'discount', coalesce(x.discount, 0), 'net', coalesce(x.net, 0)) order by g.d), '[]')
              from generate_series(p_from, p_to, interval '1 day') as g(d)
              left join (select d, count(*) orders, sum(subtotal) gross, sum(discount) discount, sum(total) net from ok group by d) x on x.d = g.d::date),
    'top', (select coalesce(jsonb_agg(t order by t.qty desc, t.revenue desc), '[]')
            from (select name, sum(qty) qty, sum(revenue) revenue from items group by name order by sum(qty) desc, sum(revenue) desc limit 10) t)
  ) into result;
  return result;
end $$;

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
drop function if exists public.place_order(text, text, text, text, text, jsonb, text);
create or replace function public.place_order(
  p_customer_name text, p_phone text, p_mode text, p_branch_id text, p_address text,
  p_items jsonb, p_promo_code text, p_payment_method text default 'cash'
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
  br public.branches;
  fee numeric := 0;
begin
  if coalesce(trim(p_customer_name), '') = '' then raise exception 'กรุณาใส่ชื่อ'; end if;
  if p_mode not in ('pickup', 'delivery') then raise exception 'รูปแบบการรับไม่ถูกต้อง'; end if;
  if p_mode = 'delivery' and coalesce(trim(p_address), '') = '' then raise exception 'กรุณาใส่ที่อยู่จัดส่ง'; end if;
  if coalesce(p_payment_method, 'cash') not in ('cash', 'transfer', 'promptpay') then raise exception 'วิธีชำระเงินไม่ถูกต้อง'; end if;
  select * into br from public.branches b where b.id = p_branch_id;
  if not found then raise exception 'กรุณาเลือกสาขา'; end if;
  if not br.is_open then raise exception '% ปิดรับออเดอร์อยู่', br.name; end if;
  if p_mode = 'pickup' and not br.pickup then raise exception '% ไม่มีบริการรับเองที่ร้าน', br.name; end if;
  if p_mode = 'delivery' and not br.delivery then raise exception '% ไม่มีบริการจัดส่ง', br.name; end if;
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
  if p_mode = 'delivery' and not (br.free_delivery_min > 0 and sub - disc >= br.free_delivery_min) then
    fee := br.delivery_fee;
  end if;

  insert into public.orders (customer_name, phone, mode, branch_id, store, address, items, subtotal, promo_code, discount,
                             delivery_fee, total, payment_method)
  values (left(trim(p_customer_name), 60), left(p_phone, 20), p_mode, br.id, br.name, left(p_address, 300),
          lines, sub, promo.code, disc, fee, sub - disc + fee, coalesce(p_payment_method, 'cash'))
  returning orders.id, orders.order_no into new_id, new_no;

  return query select new_id, new_no, sub - disc + fee;
end $$;

-- ลูกค้าดูสถานะออเดอร์ของตัวเองด้วยรหัสออเดอร์ (uuid เดาไม่ได้)
drop function if exists public.get_order(uuid);
create or replace function public.get_order(p_id uuid)
returns table (id uuid, order_no int, created_at timestamptz, status public.order_status, mode text, store text, items jsonb,
               subtotal numeric, discount numeric, delivery_fee numeric, total numeric, payment_method text,
               payment_status text, verify_note text, paid_at timestamptz)
language sql stable security definer set search_path = public
as $$ select o.id, o.order_no, o.created_at, o.status, o.mode, o.store, o.items, o.subtotal, o.discount, o.delivery_fee, o.total, o.payment_method,
             o.payment_status, o.verify_note, o.paid_at
      from public.orders o where o.id = p_id $$;

-- อัปเดตเวลาแก้ไขอัตโนมัติ
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

-- สิทธิ์เรียกฟังก์ชัน
revoke all on function public.place_order(text, text, text, text, text, jsonb, text, text) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb, text, text) to anon, authenticated;
grant execute on function public.set_branch_open(text, boolean) to authenticated;
grant execute on function public.list_team() to authenticated;
grant execute on function public.add_team_member(text, text) to authenticated;
grant execute on function public.remove_team_member(uuid) to authenticated;
grant execute on function public.check_promo(text, numeric) to anon, authenticated;
grant execute on function public.get_order(uuid) to anon, authenticated;
grant execute on function public.is_demo_admin() to authenticated;
grant execute on function public.my_role() to authenticated;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated;
grant execute on function public.set_product_sold_out(text, boolean) to authenticated;
grant execute on function public.set_topping_active(text, boolean) to authenticated;
grant execute on function public.sales_report(date, date) to authenticated;
grant execute on function public.set_payment_status(uuid, text, text) to authenticated;
grant execute on function public.demo_verify_slip(uuid) to anon, authenticated;

-- ห้ามบัญชีเดโมเปลี่ยนเลขพร้อมเพย์ (กันคนแปลกหน้าใส่เลขตัวเองให้ลูกค้าโอน)
create or replace function public.protect_demo_settings() returns trigger language plpgsql as $$
begin
  if public.is_demo_admin() and (new.promptpay_id is distinct from old.promptpay_id or new.promptpay_name is distinct from old.promptpay_name) then
    raise exception 'บัญชีเดโมแก้เลขพร้อมเพย์ไม่ได้';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists shop_settings_protect on public.shop_settings;
create trigger shop_settings_protect before update on public.shop_settings for each row execute function public.protect_demo_settings();

-- ---------- ที่เก็บรูปสลิป (ส่วนตัว: อัปโหลดผ่าน Edge Function, ผู้จัดการดูได้) ----------
do $$ begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('slips', 'slips', false, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
  on conflict (id) do nothing;
exception when undefined_table then null; end $$;
do $$ begin
  drop policy if exists "admin read slips" on storage.objects;
  create policy "admin read slips" on storage.objects for select using (bucket_id = 'slips' and public.is_admin());
exception when undefined_table then null; end $$;
revoke all on function public.find_promo(text, numeric) from public, anon, authenticated;

-- ---------- สิทธิ์ระดับตาราง (โปรเจกต์ Supabase ใหม่ไม่ให้สิทธิ์อัตโนมัติแล้ว) ----------
-- RLS ยังคุมว่าแต่ละคนเห็น/แก้แถวไหนได้ ส่วนนี้แค่เปิดประตูให้ผ่าน API
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.toppings, public.products, public.branches, public.promotions, public.shop_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.toppings, public.products, public.branches, public.promotions to authenticated;
grant update on public.shop_settings to authenticated;
grant select, update, delete on public.orders to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin(), public.is_owner(), public.is_full_admin(), public.is_demo_admin(), public.my_role() to anon, authenticated;

-- ออเดอร์ใหม่เด้งขึ้นจอผู้จัดการแบบสด (Realtime)
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when others then null; end $$;
