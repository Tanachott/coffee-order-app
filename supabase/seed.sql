-- ข้อมูลเมนูตั้งต้น (รันหลัง schema.sql) — แก้ทีหลังได้ในหน้าผู้จัดการ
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
