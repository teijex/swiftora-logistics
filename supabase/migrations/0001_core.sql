create type app_role as enum ('super_admin','administrator','operations_manager','shipment_officer','finance_officer','support_agent');
create type shipment_status as enum ('Booking Created','Awaiting Payment','Payment Confirmed','Shipment Confirmed','Pickup Scheduled','Shipment Picked Up','Arrived at Origin Facility','Processing at Origin Facility','Departed Origin Country','In Transit','Arrived at Destination Country','Customs Clearance','Customs Cleared','Arrived at Destination Facility','Out for Delivery','Delivered','Delivery Attempted','On Hold','Exception','Cancelled');

create table user_roles (
  user_id uuid primary key references auth.users on delete cascade,
  role app_role not null
);
create function has_role(variadic r app_role[]) returns boolean
language sql stable security definer set search_path = public as
$$ select exists(select 1 from user_roles where user_id = auth.uid() and role = any(r)) $$;

create table shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_no text not null unique default 'SW' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
  customer_id uuid not null references auth.users,
  origin text not null, destination text not null, service text not null,
  description text not null, weight_kg numeric not null check (weight_kg > 0),
  status shipment_status not null default 'Booking Created',
  estimated_delivery date,
  created_at timestamptz not null default now()
);
create index on shipments (customer_id);

create table shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references shipments,
  status shipment_status not null, location text not null, description text not null default '',
  staff_id uuid not null default auth.uid() references auth.users,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on shipment_events (shipment_id, occurred_at);

-- History is append-only; the newest event sets the shipment status.
create function block_change() returns trigger language plpgsql as
$$ begin raise exception 'Tracking events cannot be changed'; end $$;
create trigger events_immutable before update or delete on shipment_events
for each row execute function block_change();
create function apply_event() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update shipments set status = (select status from shipment_events where shipment_id = new.shipment_id
    order by occurred_at desc, created_at desc limit 1) where id = new.shipment_id;
  return new;
end $$;
create trigger events_apply after insert on shipment_events for each row execute function apply_event();

create table website_settings (
  id boolean primary key default true check (id),
  company_name text not null default 'Swiftora Logistics',
  tagline text not null default 'Moving the World. Delivering Possibilities.',
  primary_color text not null default '#FFCC00' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_color text not null default '#D40511' check (secondary_color ~ '^#[0-9A-Fa-f]{6}$')
);
insert into website_settings default values;

alter table user_roles enable row level security;
alter table shipments enable row level security;
alter table shipment_events enable row level security;
alter table website_settings enable row level security;

create policy own_role on user_roles for select using (user_id = auth.uid());
create policy read_shipments on shipments for select using (customer_id = auth.uid()
  or has_role('super_admin','administrator','operations_manager','shipment_officer','finance_officer','support_agent'));
create policy book on shipments for insert with check (customer_id = auth.uid());
create policy read_events on shipment_events for select using (exists(select 1 from shipments s where s.id = shipment_id));
create policy add_events on shipment_events for insert with check (staff_id = auth.uid()
  and has_role('super_admin','administrator','operations_manager','shipment_officer'));
create policy read_settings on website_settings for select using (true);
create policy edit_settings on website_settings for update using (has_role('super_admin','administrator'));

-- Customers cannot choose their tracking number or status.
revoke insert, update, delete on shipments from anon, authenticated;
grant insert (customer_id, origin, destination, service, description, weight_kg) on shipments to authenticated;

-- Public lookup: no names, addresses, staff IDs or customer IDs.
create function track_shipment(p_tracking text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('status', s.status, 'origin', s.origin, 'destination', s.destination,
    'service', s.service, 'estimated_delivery', s.estimated_delivery,
    'events', coalesce((select json_agg(json_build_object('status', e.status, 'location', e.location,
      'description', e.description, 'occurred_at', e.occurred_at) order by e.occurred_at desc)
      from shipment_events e where e.shipment_id = s.id), '[]'::json))
  from shipments s where s.tracking_no = upper(trim(p_tracking))
$$;
grant execute on function track_shipment(text) to anon, authenticated;
