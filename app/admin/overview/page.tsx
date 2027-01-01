'use client';
import { useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

export default function Overview() {
  const [d, setD] = useState<any>();
  const [msg, setMsg] = useState('Loading…');
  const [find, setFind] = useState('');
  useEffect(() => { db().rpc('admin_overview').then(r => r.error ? setMsg(r.error.message) : setD(r.data)); }, []);
  if (!d) return <p className="p-6">{msg} <a className="underline" href="/account">Log in</a></p>;
  const cards = [['Customers', d.customers.length], ['Shipments', d.shipments], ['Active', d.active], ['Delivered', d.delivered],
    ['Receipts to check', d.to_review], ['Unpaid requests', d.unpaid], ['Problems', d.problems],
    ['Money received', d.received.map((r: any) => `${r.currency} ${Number(r.total).toFixed(2)}`).join(', ') || '0']];
  const shown = d.customers.filter((c: any) => (c.email ?? '').toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Overview</h1>
      <div className="grid grid-cols-2 gap-2">
        {cards.map(([label, value]) => <div key={label} className="rounded-xl bg-(--mist) p-4"><p className="text-2xl font-extrabold text-(--red)">{value}</p>{label}</div>)}
      </div>
      <a href="/admin" className="my-4 block underline">Go to shipments</a>
      <h2 className="mb-2 text-2xl font-extrabold">Customers</h2>
      <input className="w-full border-2 border-(--ink) p-3" value={find} onChange={e => setFind(e.target.value)} placeholder="Search by email" aria-label="Search by email" />
      {shown.map((c: any) => (
        <details key={c.email} className="border-b-2 border-(--mist) py-3">
          <summary className="break-all">{c.email} ({c.shipments.length})</summary>
          <p className="text-sm">Joined {new Date(c.joined).toLocaleDateString('en-GB')}</p>
          {c.shipments.map((s: any) => <a key={s.tracking_no} href={`/track?n=${s.tracking_no}`} className="block py-1 underline">{s.tracking_no}: {s.status}</a>)}
        </details>
      ))}
      {!shown.length && <p className="py-3">No customers found.</p>}
    </div>
  );
}
