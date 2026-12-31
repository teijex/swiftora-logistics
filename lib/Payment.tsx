'use client';
import { useEffect, useState } from 'react';
import Share from './Share';
import type { SupabaseClient } from '@supabase/supabase-js';

const box = 'w-full border-2 border-(--ink) bg-white p-3';
const btn = 'bg-(--red) px-4 py-3 font-semibold text-white';

export default function Payment({ client, id, reference, staff }: { client: SupabaseClient; id: string; reference: string; staff?: boolean }) {
  const [p, setP] = useState<any>();
  const [bank, setBank] = useState<any>();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  async function load() {
    setP((await client.from('payments').select('*').eq('shipment_id', id).maybeSingle()).data);
    setBank((await client.from('bank_details').select('*').maybeSingle()).data);
  }
  useEffect(() => { load(); }, [id]);
  async function done(r: { error: any }) { setMsg(r.error ? r.error.message : 'Saved.'); setText(''); await load(); }
  async function decide(status: string) {
    if (!confirm(status + ' this payment?')) return;
    const r = await client.from('payments').update({ status, note: text }).eq('shipment_id', id).select();
    done({ error: r.error ?? (r.data?.length ? null : { message: 'You are not allowed to do that.' }) });
  }
  async function receipt() {
    const r = await client.storage.from('receipts').createSignedUrl(p.receipt_path, 300);
    if (r.data) location.href = r.data.signedUrl; else setMsg(r.error.message);
  }
  async function send(file?: File) {
    if (!file) return;
    setMsg('Uploading…');
    const path = `${id}/${crypto.randomUUID()}`;
    const up = await client.storage.from('receipts').upload(path, file);
    done(up.error ? up : await client.rpc('submit_receipt', { p_shipment: id, p_path: path }));
  }
  return (
    <div className="my-3 space-y-2 bg-(--mist) p-3">
      <p className="font-semibold">Payment: {p ? `${p.currency} ${p.amount}, ${p.status}` : 'not requested yet'}</p>
      {p?.note && <p>Note: {p.note}</p>}
      {staff && !p && (<>
        <input className={box} type="number" min="0.01" step="0.01" value={text} onChange={e => setText(e.target.value)} placeholder="Amount due (USD)" aria-label="Amount due" />
        <button className={btn} onClick={async () => done(await client.from('payments').insert({ shipment_id: id, amount: Number(text) }))}>Request payment</button>
      </>)}
      {staff && p?.status === 'Under review' && (<>
        <button className="block underline" onClick={receipt}>View receipt</button>
        <input className={box} value={text} onChange={e => setText(e.target.value)} placeholder="Note to customer" aria-label="Note to customer" />
        <p>Check your bank account before approving.</p>
        <button className={btn} onClick={() => decide('Approved')}>Approve</button>{' '}
        <button className={btn} onClick={() => decide('Rejected')}>Reject</button>
      </>)}
      {!staff && p && ['Awaiting receipt', 'Rejected'].includes(p.status) && (bank?.enabled ? (<>
        <p className="whitespace-pre-wrap">{bank.details}</p>
        <p>Use this reference: <strong>{reference}</strong></p>
        <label className="block">Upload proof of transfer<input type="file" accept="image/jpeg,image/png,application/pdf" className="block w-full py-2" onChange={e => send(e.target.files?.[0])} /></label>
      </>) : <p>Bank transfer is not available right now.</p>)}
      <Share client={client} id={id} />
      <a className="block font-semibold underline" href={`/doc/${id}`}>Label and invoice</a>
      <p role="status">{msg}</p>
    </div>
  );
}
