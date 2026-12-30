'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

const box = 'w-full border-2 border-(--ink) bg-white p-3';

export default function Rates() {
  const [rows, setRows] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  async function load() {
    const { data } = await db().from('shipping_rates').select('*');
    setRows(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const { error } = await db().from('shipping_rates').upsert(f);
    setMessage(error ? 'Not saved. Log in as an administrator. ' + error.message : 'Saved.');
    load();
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Shipping rates</h1>
      <form onSubmit={save} className="space-y-3">
        <select className={box} name="service" aria-label="Service">
          {['International Express', 'International Economy', 'Air Freight', 'Ocean Freight', 'Road Freight'].map(s => <option key={s}>{s}</option>)}
        </select>
        <input className={box} name="base_fee" type="number" min="0" step="0.01" required placeholder="Base fee (USD)" aria-label="Base fee" />
        <input className={box} name="per_kg" type="number" min="0" step="0.01" required placeholder="Price per kg (USD)" aria-label="Price per kg" />
        <input className={box} name="divisor" type="number" min="1" required defaultValue="5000" aria-label="Volumetric divisor" />
        <p className="text-sm">The last box is the volumetric divisor (cm³ per kg).</p>
        <button className="w-full bg-(--red) p-4 font-semibold text-white">Save rate</button>
      </form>
      <p role="status" className="my-3">{message}</p>
      <ul>{rows.map(r => <li key={r.service} className="border-t-2 border-(--mist) py-3">{r.service}: {r.currency} {r.base_fee} + {r.per_kg} per kg (divisor {r.divisor})</li>)}</ul>
    </div>
  );
}
