'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

const slots = [['hero', 'Top heading'], ['banner', 'Yellow banner'], ['parcel', 'Parcel section'], ['cargo', 'Cargo section'], ['about', 'Follow your shipment card'], ['card1', 'Photo card 1'], ['card2', 'Photo card 2'], ['card3', 'Photo card 3']];
const box = 'mb-2 w-full border-2 border-(--ink) p-3';

export default function Words() {
  const [rows, setRows] = useState<any[]>();
  const [msg, setMsg] = useState<Record<string, string>>({});
  useEffect(() => { db().from('site_text').select('*').then(r => setRows(r.data ?? [])); }, []);
  async function save(e: FormEvent<HTMLFormElement>, slot: string) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const { error } = await db().from('site_text').upsert({ slot, ...f });
    setMsg({ [slot]: error ? 'Not saved: ' + error.message : 'Saved. Refresh your homepage.' });
  }
  if (!rows) return <p>Loading text…</p>;
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-extrabold">Homepage text</h2>
      <p className="mb-4">Leave a box empty to use the original wording.</p>
      {slots.map(([slot, label]) => {
        const r = rows.find(x => x.slot === slot);
        return (
          <form key={slot} onSubmit={e => save(e, slot)} className="border-t-2 border-(--mist) py-4">
            <strong>{label}</strong>
            <input className={box} name="title" defaultValue={r?.title} placeholder="Title" aria-label={label + ' title'} />
            {slot !== 'hero' && <textarea className={box} name="body" defaultValue={r?.body} placeholder="Description" aria-label={label + ' description'} />}
            <button className="bg-(--red) px-5 py-2 font-semibold text-white">Save</button>
            <p role="status">{msg[slot]}</p>
          </form>
        );
      })}
    </div>
  );
}
