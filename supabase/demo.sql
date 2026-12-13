-- =====================================================================
-- โหมดเดโมสำหรับโชว์ผลงาน (รันหลัง schema.sql และสร้างผู้ใช้เดโมแล้ว)
--   • reset_demo(): ล้างข้อมูลกลับเป็นเมนูตั้งต้น + ออเดอร์ตัวอย่าง
--   • รีเซ็ตอัตโนมัติทุกชั่วโมงด้วย pg_cron
--   • บัญชีเดโมเปลี่ยนรหัสผ่าน/อีเมลไม่ได้ และเพิ่มข้อมูลได้จำกัด
-- =====================================================================

-- รหัสผ่านเดโม (ต้องตรงกับ src/config.ts)
create or replace function public.demo_password() returns text language sql immutable as $$ select 'mellowdemo' $$;

-- 0) สร้างบัญชีเดโม 2 บัญชีให้อัตโนมัติ (ถ้ายังไม่มี) ไม่ต้องสร้างเองในหน้า Authentication
do $$
declare e text; uid uuid;
begin
  foreach e in array array['demo-owner@mellowroast.app', 'demo-staff@mellowroast.app'] loop
    if not exists (select 1 from auth.users where email = e) then
      uid := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                              raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                              confirmation_token, recovery_token, email_change, email_change_token_new)
      values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
              extensions.crypt(public.demo_password(), extensions.gen_salt('bf')), now(),
              '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), uid, uid::text, 'email',
              jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), now(), now(), now());
    end if;
  end loop;
end $$;

-- 1) ผูกบัญชีเดโม 2 บัญชี
insert into public.admins (user_id, is_demo, role)
select id, true, case when email like 'demo-staff%' then 'staff' else 'owner' end
from auth.users where email in ('demo-owner@mellowroast.app', 'demo-staff@mellowroast.app')
on conflict (user_id) do update set is_demo = true, role = excluded.role;

-- 2) จำกัดจำนวนข้อมูลที่บัญชีเดโมเพิ่มได้
create or replace function public.demo_insert_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; lim int := tg_argv[0]::int;
begin
  if public.is_demo_admin() then
    execute format('select count(*) from public.%I', tg_table_name) into n;
    if n >= lim then raise exception 'บัญชีเดโมเพิ่มข้อมูลได้สูงสุด % รายการ', lim; end if;
  end if;
  return new;
end $$;
drop trigger if exists demo_limit on public.products;
create trigger demo_limit before insert on public.products for each row execute function public.demo_insert_limit(30);
drop trigger if exists demo_limit on public.categories;
create trigger demo_limit before insert on public.categories for each row execute function public.demo_insert_limit(10);
drop trigger if exists demo_limit on public.toppings;
create trigger demo_limit before insert on public.toppings for each row execute function public.demo_insert_limit(20);
drop trigger if exists demo_limit on public.promotions;
create trigger demo_limit before insert on public.promotions for each row execute function public.demo_insert_limit(10);

-- 3) บัญชีเดโมเปลี่ยนรหัสผ่าน/อีเมลไม่ได้ (ถ้าจะเปลี่ยน ให้แก้ demo_password() แล้วรัน select public.reset_demo())
create or replace function public.protect_demo_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- ระบบล็อกอินของ Supabase แก้ตารางนี้ในนามผู้ใช้ supabase_auth_admin จึงบล็อกทุกการแก้ที่ไม่ได้มาจาก reset_demo()
  if session_user <> 'postgres' and exists (select 1 from public.admins where user_id = old.id and is_demo)
     and (new.encrypted_password is distinct from old.encrypted_password or new.email is distinct from old.email) then
    raise exception 'บัญชีเดโมเปลี่ยนรหัสผ่านหรืออีเมลไม่ได้';
  end if;
  return new;
end $$;
drop trigger if exists protect_demo_user on auth.users;
create trigger protect_demo_user before update on auth.users for each row execute function public.protect_demo_user();

-- 4) รีเซ็ตข้อมูลเดโม
create or replace function public.reset_demo() returns void
language plpgsql security definer set search_path = public, extensions as $fn$
begin
  delete from public.orders where true;
  alter sequence public.order_no_seq restart with 1;
  delete from public.products where true;
  delete from public.categories where true;
  delete from public.toppings where true;
  delete from public.promotions where true;
  delete from public.branches where true;

insert into public.toppings (id, name, price, sort_order) values
  ('shot', 'เพิ่มช็อตกาแฟ', 15, 1), ('oat', 'เปลี่ยนเป็นนมโอ๊ต', 15, 2), ('vanilla', 'ไซรัปวานิลลา', 10, 3),
  ('caramel', 'ซอสคาราเมล', 10, 4), ('whip', 'วิปครีม', 10, 5), ('cheese', 'ชีสโฟม', 20, 6),
  ('pearl', 'ไข่มุกบราวน์ชูการ์', 10, 7), ('jelly', 'เยลลี่บุก', 10, 8), ('mint', 'ใบมิ้นต์สด', 5, 9),
  ('warm', 'อุ่นร้อน', 0, 10), ('butter', 'เนยสดเพิ่ม', 10, 11), ('honey', 'ราดน้ำผึ้ง', 10, 12)
on conflict (id) do nothing;

insert into public.categories (id, name, emoji, sort_order, default_topping_ids) values
  ('signature', 'ซิกเนเจอร์', '✨', 1, '{shot,oat,cheese,whip}'),
  ('coffee', 'กาแฟ', '☕', 2, '{shot,oat,vanilla,caramel}'),
  ('noncoffee', 'ไม่ใช่กาแฟ', '🥛', 3, '{whip,cheese,pearl,oat}'),
  ('tea', 'ชา', '🍵', 4, '{pearl,cheese,whip,jelly}'),
  ('fruity', 'ผลไม้', '🍑', 5, '{jelly,mint}'),
  ('bakery', 'เบเกอรี่', '🥐', 6, '{warm,butter,honey}')
on conflict (id) do nothing;

insert into public.products (id, name, description, price, category_id, badge, hot, colors, topping_ids, has_sweetness, has_ice, sort_order) values
  ('p1', 'Mellow Dirty', 'ช็อตเอสเปรสโซ่บนนมสดเย็นจัด', 79, 'signature', 'ขายดี', false, '{"#f1e6d4","#4a2c1d"}', null, true, true, 1),
  ('p2', 'Honey Oat Latte', 'นมโอ๊ต น้ำผึ้งดอกไม้', 85, 'signature', null, false, '{"#d8b58c","#efe0c8"}', null, true, true, 2),
  ('p3', 'Peach Cold Brew', 'โคลด์บรูว์ ชาพีช สดชื่น', 89, 'signature', 'ใหม่', false, '{"#7a4527","#f2a27c"}', '{jelly,mint,shot}', true, true, 3),
  ('p4', 'Americano', 'เมล็ดคั่วกลาง หอมถั่วและคาราเมล', 55, 'coffee', null, false, '{"#2e1c14","#2e1c14"}', null, true, true, 4),
  ('p5', 'Latte', 'นมสดเนียนนุ่ม', 65, 'coffee', null, true, '{"#c9a27d","#eadbc6"}', null, true, false, 5),
  ('p6', 'Cappuccino', 'ฟองนมหนานุ่ม', 65, 'coffee', null, true, '{"#a77a56","#f5ece0"}', null, true, false, 6),
  ('p7', 'Coconut Espresso', 'น้ำมะพร้าวกับเอสเปรสโซ่', 75, 'coffee', null, false, '{"#f3efe3","#5a3726"}', '{shot,jelly}', true, true, 7),
  ('p8', 'Cocoa Cloud', 'โกโก้เข้มข้น ท็อปครีมชีส', 75, 'noncoffee', null, false, '{"#5c3a2a","#f7efe6"}', null, true, true, 8),
  ('p9', 'Strawberry Milk', 'ซอสสตรอว์เบอร์รีทำเอง', 69, 'noncoffee', null, false, '{"#f3b5b5","#fbeaea"}', null, true, true, 9),
  ('p10', 'Matcha Latte', 'มัทฉะเกรดพิธีชง', 79, 'tea', null, false, '{"#f0ecd9","#8fae6a"}', null, true, true, 10),
  ('p11', 'Thai Tea', 'ชาไทยหอมเข้ม หวานน้อยได้', 59, 'tea', null, false, '{"#e18a43","#f5d9b8"}', null, true, true, 11),
  ('p12', 'Yuzu Soda', 'ส้มยูซุ โซดา ใบมิ้นต์', 69, 'fruity', null, false, '{"#f6d36b","#fff6d1"}', null, true, true, 12),
  ('p13', 'Butter Croissant', 'อบใหม่ทุกเช้า', 55, 'bakery', null, false, '{"#d9a35f","#d9a35f"}', null, false, false, 13),
  ('p14', 'Banana Bread', 'กล้วยหอม วอลนัท', 65, 'bakery', null, false, '{"#9b6a3f","#9b6a3f"}', null, false, false, 14)
on conflict (id) do nothing;

insert into public.promotions (code, description, percent, active, show_banner) values
  ('MELLOW20', 'ใช้โค้ด MELLOW20 ลด 20% ทั้งตะกร้า', 20, true, true)
on conflict (code) do nothing;

insert into public.branches (id, name, address, hours, is_open, pickup, delivery, delivery_fee, free_delivery_min, sort_order) values
  ('siam', 'สาขาสยาม', 'ชั้น 1 อาคารตัวอย่าง ถ.พระราม 1', '07:00-20:00', true, true, true, 30, 150, 1),
  ('asok', 'สาขาอโศก', 'ใกล้ BTS อโศก ทางออก 3', '07:00-18:00', true, true, true, 35, 200, 2),
  ('ari', 'สาขาอารีย์', 'ซ.อารีย์ 1', '08:00-17:00', true, true, false, 0, 0, 3),
  ('bangna', 'สาขาบางนา', 'ถ.บางนา-ตราด กม.3', '08:00-19:00', false, true, true, 40, 250, 4)
on conflict (id) do nothing;

  -- ประวัติยอดขาย 14 วันย้อนหลัง (ให้หน้ารายงานมีข้อมูล)
  -- ตั้งค่าร้านเดโม (เลขพร้อมเพย์ปลอม: สแกนแล้วโอนจริงไม่ได้)
  update public.shop_settings set shop_name = 'Mellow Roast', promptpay_id = '0000000000', promptpay_name = 'ร้านเดโม (ห้ามโอนจริง)' where id = 1;

  insert into public.orders (customer_name, mode, store, items, subtotal, promo_code, discount, total, status, created_at, branch_id, payment_method)
  select 'ลูกค้า', case when random() < 0.7 then 'pickup' else 'delivery' end, 'สาขาสยาม',
         jsonb_build_array(jsonb_build_object('product_id', p.id, 'name', p.name, 'qty', q, 'unit_price', p.price,
                                              'sweetness', null, 'ice', null, 'toppings', '[]'::jsonb, 'note', '')),
         p.price * q, case when disc then 'MELLOW20' end, case when disc then round(p.price * q * 0.2) else 0 end,
         p.price * q - case when disc then round(p.price * q * 0.2) else 0 end,
         case when random() < 0.05 then 'cancelled'::public.order_status else 'completed' end,
         date_trunc('day', now() at time zone 'Asia/Bangkok') at time zone 'Asia/Bangkok'
           - (day || ' days')::interval + (((array[7,8,8,8,9,9,10,11,12,12,12,13,14,15,15,16,17,18])[1 + floor(random() * 18)::int]) || ' hours')::interval + (floor(random() * 60) || ' minutes')::interval,
         'siam', (array['cash','cash','transfer','promptpay','promptpay'])[1 + floor(random() * 5)::int]
  from generate_series(1, 14) day,
       lateral generate_series(1, 12 + (random() * 14)::int + case when extract(isodow from now() - (day || ' days')::interval) >= 6 then 10 else 0 end) n,
       lateral (select * from public.products where active order by random() + n * 0 + day * 0 limit 1) p,
       lateral (select 1 + (random() + n * 0 < 0.25)::int as q, random() + day * 0 < 0.2 as disc) r;
  update public.orders set payment_status = 'paid', paid_at = created_at + interval '1 minute',
         verify_note = case when payment_method = 'promptpay' then 'ตรวจสลิปอัตโนมัติผ่าน' end
   where status = 'completed';

  -- ออเดอร์ตัวอย่างให้จอผู้จัดการไม่ว่าง
  insert into public.orders (customer_name, phone, mode, store, address, items, subtotal, promo_code, discount, total, status, created_at, branch_id, payment_method, delivery_fee) values
    ('คุณมิว', '0811111111', 'pickup', 'สาขาสยาม', null,
     '[{"product_id":"p1","name":"Mellow Dirty","qty":1,"unit_price":99,"sweetness":"หวานน้อย","ice":"แยกน้ำแข็ง","toppings":[{"id":"cheese","name":"ชีสโฟม","price":20}],"note":""},{"product_id":"p13","name":"Butter Croissant","qty":1,"unit_price":55,"sweetness":null,"ice":null,"toppings":[{"id":"warm","name":"อุ่นร้อน","price":0}],"note":""}]',
     154, null, 0, 154, 'preparing', now() - interval '6 minutes', 'siam', 'cash', 0),
    ('คุณบอส', '0822222222', 'delivery', 'สาขาสยาม', '99/1 ซ.อารีย์ 2 พญาไท กทม.',
     '[{"product_id":"p10","name":"Matcha Latte","qty":2,"unit_price":89,"sweetness":"หวานปกติ","ice":"น้ำแข็งน้อย","toppings":[{"id":"pearl","name":"ไข่มุกบราวน์ชูการ์","price":10}],"note":"ฝากไว้ที่ป้อม รปภ."}]',
     178, 'MELLOW20', 36, 142, 'received', now() - interval '2 minutes', 'siam', 'promptpay', 0),
    ('คุณแพร', null, 'pickup', 'สาขาอโศก', null,
     '[{"product_id":"p4","name":"Americano","qty":1,"unit_price":55,"sweetness":"ไม่หวาน","ice":"น้ำแข็งปกติ","toppings":[],"note":""}]',
     55, null, 0, 55, 'ready', now() - interval '12 minutes', 'asok', 'cash', 0);
  update public.orders set payment_status = 'paid', paid_at = now() - interval '1 minute', slip_ref = 'DEMO-SAMPLE-1',
         verify_note = 'ตรวจสลิปอัตโนมัติผ่าน: ยอดตรง บัญชีผู้รับตรง'
   where customer_name = 'คุณบอส';

  -- คืนรหัสผ่านบัญชีเดโม (เผื่อถูกเปลี่ยน)
  update auth.users set encrypted_password = crypt(public.demo_password(), gen_salt('bf'))
   where id in (select user_id from public.admins where is_demo);
end $fn$;
revoke all on function public.reset_demo() from public, anon, authenticated;

-- 5) ตั้งเวลารีเซ็ตทุกชั่วโมง (นาทีที่ 0)
create extension if not exists pg_cron;
select cron.unschedule('reset-demo') where exists (select 1 from cron.job where jobname = 'reset-demo');
select cron.schedule('reset-demo', '0 * * * *', 'select public.reset_demo()');

-- 6) เจ้าของร้านตัวจริง: บัญชีอื่นที่ไม่ใช่เดโม (สร้างใน Authentication → Users ก่อนรัน) กลายเป็นเจ้าของร้าน
--    ทำเฉพาะครั้งแรกที่ยังไม่มีเจ้าของร้านตัวจริง (รันซ้ำแล้วไม่ไปเปลี่ยนสิทธิ์พนักงาน)
insert into public.admins (user_id, role)
select u.id, 'owner' from auth.users u
where u.email not in ('demo-owner@mellowroast.app', 'demo-staff@mellowroast.app')
  and not exists (select 1 from public.admins a where not a.is_demo)
on conflict (user_id) do nothing;

-- รีเซ็ตครั้งแรกเลย
select public.reset_demo();
