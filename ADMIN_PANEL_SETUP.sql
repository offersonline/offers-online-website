-- Offers Online Admin Panel: additional RLS permissions
-- Run this in Supabase Dashboard > SQL Editor.
-- Assumes public.is_admin() already exists and returns true for the signed-in admin.

drop policy if exists "offers_admin_read_all_orders" on public.orders;
create policy "offers_admin_read_all_orders"
on public.orders for select to authenticated
using (public.is_admin());

drop policy if exists "offers_admin_update_orders" on public.orders;
create policy "offers_admin_update_orders"
on public.orders for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "offers_admin_read_order_files" on public.order_files;
create policy "offers_admin_read_order_files"
on public.order_files for select to authenticated
using (public.is_admin());

drop policy if exists "offers_admin_read_private_storage" on storage.objects;
create policy "offers_admin_read_private_storage"
on storage.objects for select to authenticated
using (bucket_id = 'order-files' and public.is_admin());
