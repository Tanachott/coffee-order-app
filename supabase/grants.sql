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
