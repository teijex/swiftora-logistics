grant select on shipments, shipment_events, user_roles, website_settings to authenticated;
grant select on website_settings to anon;
grant update on website_settings to authenticated;
grant insert on shipment_events to authenticated;
