'use client';
import { useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

export default function Bank() {
  const [details, setDetails] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [msg, setMsg] = useState('');
  useEffect(() => { db().from('bank_details').select('*').maybeSingle().then(({ data }) => { if (data) { setDetails(data.details); setEnabled(data.enabled); } }); }, []);
  async function save() {
    const { error } = await db().from('bank_details').upsert({ id: true, details, enabled });
    setMsg(error ? 'Not saved. Log in as an administrator. ' + error.message : 'Saved.');
  }
  return (
    <div className="mx-auto max-w-xl space-y-3 px-4 py-10">
      <h1 className="text-4xl font-extrabold">Bank details</h1>
      <textarea className="w-full border-2 border-(--ink) p-3" rows={8} value={details} onChange={e => setDetails(e.target.value)}
        aria-label="Bank details" placeholder="Bank name, account name, account number, routing number, SWIFT, instructions" />
      <label className="block"><input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} /> Accept bank transfers</label>
      <button className="w-full bg-(--red) p-4 font-semibold text-white" onClick={save}>Save</button>
      <p role="status">{msg}</p>
    </div>
  );
}
