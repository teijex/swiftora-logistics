alter table shipments add column sender_name text, add column sender_phone text, add column sender_address text,
  add column recipient_name text, add column recipient_phone text, add column recipient_address text;
grant insert (sender_name, sender_phone, sender_address, recipient_name, recipient_phone, recipient_address) on shipments to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shipment-photos', 'shipment-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);

create policy photos_read on storage.objects for select to authenticated using (bucket_id = 'shipment-photos'
  and exists (select 1 from public.shipments s where s.id::text = (storage.foldername(objects.name))[1]));
create policy photos_add on storage.objects for insert to authenticated with check (bucket_id = 'shipment-photos'
  and exists (select 1 from public.shipments s where s.id::text = (storage.foldername(objects.name))[1]
    and (s.customer_id = auth.uid() or public.has_role('super_admin','administrator','operations_manager','shipment_officer'))));
create policy photos_remove on storage.objects for delete to authenticated using (bucket_id = 'shipment-photos'
  and public.has_role('super_admin','administrator','operations_manager','shipment_officer'));
