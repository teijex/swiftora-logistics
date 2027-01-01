'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

const roles = [['shipment_officer', 'Shipment officer'], ['finance_officer', 'Finance officer'], ['support_agent', 'Support agent'], ['operations_manager', 'Operations manager'], ['administrator', 'Administrator'], ['super_admin', 'Super administrator']];
const box = 'mb-2 w-full border-2 border-(--ink) p-3';

export default function Staff() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  async function load() {
    const { data, error } = await db().rpc('staff_list');
    if (error) setMsg(error.message); else setRows(data);
  }
  useEffect(() => { load(); }, []);
  async function set(email: string, role: string) {
    const { error } = await db().rpc('set_staff', { p_email: email, p_role: role });
    setMsg(error ? error.message : 'Saved.');
    if (!error) load();
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    set(String(f.get('email')), String(f.get('role')));
  }
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Staff</h1>
      <form onSubmit={add}>
        <input className={box} name="email" type="email" required placeholder="Worker's account email" aria-label="Email" />
        <select className={box} name="role" aria-label="Role">{roles.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        <button className="w-full bg-(--red) p-4 font-semibold text-white">Give role</button>
      </form>
      <p role="status" className="my-3 font-semibold">{msg}</p>
      {rows.map(r => (
        <div key={r.email} className="border-t-2 border-(--mist) py-3">
          <p className="break-all">{r.email}</p>
          <p className="font-semibold">{roles.find(x => x[0] === r.role)?.[1]}</p>
          <button className="underline" onClick={() => { if (confirm('Remove staff access for ' + r.email + '?')) set(r.email, ''); }}>Remove access</button>
        </div>
      ))}
    </div>
  );
}
