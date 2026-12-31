'use client';
import { use, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

export default function Doc({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<any>();
  const [pay, setPay] = useState<any>();
  const [msg, setMsg] = useState('Loading…');
  const [name, setName] = useState('');
  useEffect(() => { db().from('website_settings').select('company_name').maybeSingle().then(r => setName(r.data?.company_name ?? '')); }, []);
  useEffect(() => {
    const c = db();
    c.from('shipments').select('*').eq('id', id).maybeSingle().then(r => { setS(r.data); if (!r.data) setMsg('Shipment not found. Log in and try again.'); });
    c.from('payments').select('*').eq('shipment_id', id).maybeSingle().then(r => setPay(r.data));
  }, [id]);
  useEffect(() => {
    if (!s) return;
    const js = document.createElement('script');
    js.src = 'https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js';
    js.onload = () => (window as any).JsBarcode('#bar', s.tracking_no, { height: 70, width: 2 });
    document.head.append(js);
  }, [s]);
  if (!s) return <p className="p-6">{msg} <a className="underline" href="/account">Account</a></p>;
  return (
    <div className="mx-auto max-w-xl space-y-6 p-4">
      <button onClick={() => window.print()} className="w-full bg-(--red) p-4 font-semibold text-white print:hidden">Print or save as PDF</button>
      <section className="break-after-page border-4 border-(--ink) p-4">
        <h1 className="text-2xl font-extrabold italic">{name}</h1>
        <p className="font-semibold">{s.service} · {s.weight_kg} kg</p>
        <p className="my-3 border-y-2 border-(--ink) py-3">FROM: {s.sender_name}<br />{s.sender_phone}<br />{s.sender_address}<br />{s.origin}</p>
        <p className="text-xl font-extrabold">TO: {s.recipient_name}<br />{s.recipient_phone}<br />{s.recipient_address}<br />{s.destination}</p>
        <svg id="bar" className="mx-auto mt-4 max-w-full" />
      </section>
      <section className="border-2 border-(--ink) p-4">
        <h2 className="text-2xl font-extrabold">Invoice</h2>
        <p>Reference: {s.tracking_no}<br />Booked: {new Date(s.created_at).toLocaleDateString('en-GB')}<br />Customer: {s.sender_name}</p>
        <p className="my-3">{s.service}: {s.description}, {s.origin} to {s.destination}</p>
        {pay ? <p className="text-xl font-extrabold">Total: {pay.currency} {Number(pay.amount).toFixed(2)}<br />Status: {pay.status === 'Approved' ? 'Paid' : 'Not paid'}</p>
          : <p>No amount has been requested yet.</p>}
      </section>
      {['Commercial invoice', 'Customs declaration'].map(title => (
        <section key={title} className="break-before-page border-2 border-(--ink) p-4">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          {[['Reference', s.tracking_no], ['Sender', [s.sender_name, s.sender_address, s.origin, s.sender_phone].join(', ')],
            ['Recipient', [s.recipient_name, s.recipient_address, s.destination, s.recipient_phone].join(', ')],
            ['Description of goods', s.description], ['Quantity', s.quantity], ['Total declared value', s.declared_value == null ? null : `${s.value_currency} ${Number(s.declared_value).toFixed(2)}`],
            ['Country of manufacture', s.made_in], ['HS code', s.hs_code], ['Reason for export', s.reason], ['Weight', `${s.weight_kg} kg`]].map(([k, v]) => (
            <p key={k} className="border-b border-(--ink)/30 py-2"><strong>{k}:</strong> {v || 'Not provided'}</p>
          ))}
          <p className="mt-4">I declare that the information above is true and correct.</p>
          <p className="mt-10">Signature: ____________________</p>
          <p className="mt-6">Name and date: ____________________</p>
        </section>
      ))}
    </div>
  );
}
