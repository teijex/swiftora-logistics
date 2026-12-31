import { createClient } from '@supabase/supabase-js';

export const metadata = { robots: { index: false }, referrer: 'no-referrer' as const };

export default async function Shared({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const gone = <p className="p-6">This link is not available. Ask the sender for a new one.</p>;
  if (!key) return <p className="p-6">Sharing is not set up yet.</p>;
  if (!/^[0-9a-f-]{36}$/.test(token)) return gone;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
  const { data: s } = await db.from('shipments').select('id, tracking_no, origin, destination, description, status').eq('share_token', token).maybeSingle();
  if (!s) return gone;
  const pay = (await db.from('payments').select('amount, currency, status').eq('shipment_id', s.id).maybeSingle()).data;
  const bank = (await db.from('bank_details').select('details, enabled').maybeSingle()).data;
  const bucket = db.storage.from('shipment-photos');
  const files = (await bucket.list(s.id)).data ?? [];
  const photos = files.length ? (await bucket.createSignedUrls(files.map(f => `${s.id}/${f.name}`), 3600)).data ?? [] : [];
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <h1 className="text-3xl font-extrabold">Shipment {s.tracking_no}</h1>
      <p className="bg-(--yellow) p-4 text-xl font-extrabold">{s.status}</p>
      <a href={`/track?n=${s.tracking_no}`} className="block rounded-xl bg-(--red) p-4 text-center font-semibold text-white">Track this shipment</a>
      <p>{s.description}<br />{s.origin} to {s.destination}</p>
      {photos.map(p => <img key={p.signedUrl} src={p.signedUrl!} alt="Package" className="w-full rounded-xl" />)}
      {pay && <p className="text-xl font-extrabold">{pay.currency} {Number(pay.amount).toFixed(2)}: {pay.status}</p>}
      {pay && ['Awaiting receipt', 'Rejected'].includes(pay.status) && bank?.enabled && (
        <div className="bg-(--mist) p-4">
          <p className="whitespace-pre-wrap">{bank.details}</p>
          <p className="my-2">Use this reference: <strong>{s.tracking_no}</strong></p>
          <p>After paying, send your proof of payment to the sender to upload.</p>
        </div>
      )}
    </div>
  );
}
