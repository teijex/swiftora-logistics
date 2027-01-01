'use client';
import { FormEvent, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { db } from '../../lib/browser';
import Photos from '../../lib/Photos';
import Payment from '../../lib/Payment';

const statuses = ['Booking Created', 'Awaiting Payment', 'Payment Confirmed', 'Shipment Confirmed', 'Pickup Scheduled', 'Shipment Picked Up', 'Arrived at Origin Facility', 'Processing at Origin Facility', 'Departed Origin Country', 'In Transit', 'Arrived at Destination Country', 'Customs Clearance', 'Customs Cleared', 'Arrived at Destination Facility', 'Out for Delivery', 'Delivered', 'Delivery Attempted', 'On Hold', 'Exception', 'Cancelled'];
const box = 'w-full border-2 border-(--ink) bg-white p-3';

export default function Admin() {
  const [client, setClient] = useState<SupabaseClient>();
  const [allowed, setAllowed] = useState<boolean>();
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load(c: SupabaseClient, term = '') {
    let query = c.from('shipments').select('*').order('created_at', { ascending: false }).limit(50);
    if (term) query = query.ilike('tracking_no', `%${term.trim()}%`);
    const { data, error } = await query;
    if (error) setMessage(error.message);
    else setRows(data);
  }

  useEffect(() => {
    const c = db();
    setClient(c);
    (async () => {
      const { data: { user } } = await c.auth.getUser();
      if (!user) return setAllowed(false);
      const { data, error } = await c.from('user_roles').select('role').eq('user_id', user.id).maybeSingle();
      if (error) setMessage(error.message);
      setAllowed(!!data);
      if (data) await load(c);
    })();
  }, []);

  async function update(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    setBusy(true);
    const { error } = await client!.from('shipment_events').insert({ ...f, shipment_id: id });
    if (error) setMessage(error.message);
    else { form.reset(); setMessage('Update added.'); await load(client!, search); }
    setBusy(false);
  }

  if (allowed === undefined) return <p className="p-6">Loading…</p>;
  if (!allowed) return <p className="p-6">{message || 'This page is for staff only.'} <a className="underline" href="/account">Log in</a></p>;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Admin: shipments</h1>
      <nav className="mb-6 grid grid-cols-2 gap-2">{[["support", "Support"], ["overview", "Overview"], ["branding", "Branding"], ["media", "Homepage"], ["pages", "Pages"], ["rates", "Shipping rates"], ["bank", "Bank details"]].map(([p, t]) => <a key={p} href={"/admin/" + p} className="rounded-xl bg-(--yellow) p-4 text-center font-semibold">{t}</a>)}</nav>
      <form onSubmit={e => { e.preventDefault(); load(client!, search); }} className="mb-4 flex gap-2">
        <input className={box} value={search} onChange={e => setSearch(e.target.value)} placeholder="Tracking number" aria-label="Search tracking number" />
        <button className="bg-(--ink) px-5 text-white">Search</button>
      </form>
      {message && <p role="status" className="sticky top-20 border-l-4 border-(--red) bg-(--mist) p-4">{message}</p>}
      {!rows.length && <p>No shipments found.</p>}
      {rows.map(r => (
        <details key={r.id} className="border-t-2 border-(--mist) py-4">
          <summary><strong className="text-(--red)">{r.tracking_no}</strong><br />{r.origin} to {r.destination}<br />{r.status}</summary>
          <p className="my-3">{r.service}: {r.description}, {r.weight_kg} kg</p>
          <p>From: {r.sender_name}, {r.sender_phone}, {r.sender_address}</p>
          <p>To: {r.recipient_name}, {r.recipient_phone}, {r.recipient_address}</p>
          <Photos client={client!} id={r.id} staff />
          <Payment client={client!} id={r.id} reference={r.tracking_no} staff />
          <form onSubmit={e => update(e, r.id)} className="space-y-3">
            <select className={box} name="status" defaultValue={r.status} aria-label="Status">{statuses.map(s => <option key={s}>{s}</option>)}</select>
            <input className={box} name="location" required placeholder="Current location" aria-label="Location" />
            <input className={box} name="description" placeholder="Note (customers can see this)" aria-label="Note" />
            <button className="w-full bg-(--red) p-4 font-semibold text-white disabled:opacity-50" disabled={busy}>Add update</button>
          </form>
        </details>
      ))}
    </div>
  );
}
