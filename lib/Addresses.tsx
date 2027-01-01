'use client';
import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

const box = 'w-full border-2 border-(--ink) bg-white p-3';

export default function Addresses({ client }: { client: SupabaseClient }) {
  const [rows, setRows] = useState<any[]>([]);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const root = useRef<HTMLDivElement>(null);
  async function load() {
    const { data, error } = await client.from('addresses').select('*').order('label');
    if (error) setMsg(error.message); else setRows(data);
  }
  useEffect(() => { load(); }, []);
  const field = (name: string) => root.current!.closest('form')!.elements.namedItem(name) as HTMLInputElement;

  function use(who: string, id: string) {
    setPicked({ ...picked, [who]: id });
    const a = rows.find(r => r.id === id);
    if (a) for (const k of ['name', 'phone', 'address']) field(who + '_' + k).value = a[k];
  }
  async function save(who: string) {
    const name = field(who + '_name').value.trim(), phone = field(who + '_phone').value.trim(), address = field(who + '_address').value.trim();
    if (!name || !phone || !address) return setMsg('Fill in the ' + who + ' name, phone and address first.');
    const label = (root.current!.querySelector('[data-label="' + who + '"]') as HTMLInputElement).value.trim() || name;
    const { error } = await client.from('addresses').insert({ label: label.slice(0, 60), name, phone, address });
    setMsg(error ? error.message : 'Address saved.');
    load();
  }
  async function remove(who: string) {
    if (!confirm('Delete this saved address?')) return;
    const { error } = await client.from('addresses').delete().eq('id', picked[who]);
    setMsg(error ? error.message : 'Address deleted.');
    setPicked({ ...picked, [who]: '' });
    load();
  }

  return (
    <div ref={root} className="space-y-3 bg-(--mist) p-3">
      <p className="font-semibold">Saved addresses</p>
      {['sender', 'recipient'].map(who => (
        <div key={who} className="space-y-2">
          <select className={box} value={picked[who] ?? ''} onChange={e => use(who, e.target.value)} aria-label={'Saved ' + who}>
            <option value="">Choose a saved {who}</option>
            {rows.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          <input className={box} data-label={who} maxLength={60} placeholder={'Label to save this ' + who + ', e.g. My brother'} aria-label={'Label for ' + who} />
          <button type="button" className="mr-4 underline" onClick={() => save(who)}>Save {who} below</button>
          {picked[who] && <button type="button" className="underline" onClick={() => remove(who)}>Delete selected</button>}
        </div>
      ))}
      <p role="status">{msg}</p>
    </div>
  );
}
