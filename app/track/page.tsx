import TrackForm from '../TrackForm';
import ShipmentMap from './ShipmentMap';
import { Suspense } from 'react';
import { supabase } from '../../lib/supabase';

export default async function Track({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const n = (await searchParams).n?.trim().toUpperCase();
  let shipment: any = null, message = '';
  if (n) {
    if (!supabase) message = 'Tracking is not connected yet. Add the Supabase keys.';
    else {
      const { data, error } = await supabase.rpc('track_shipment', { p_tracking: n });
      if (error) message = 'Tracking is unavailable right now. Try again shortly.';
      else if (!data) message = 'No shipment matches that number. Check it and try again.';
      else shipment = data;
    }
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-4xl font-extrabold">Track shipment</h1>
      <TrackForm value={n} />
      {message && <p role="status" className="mt-6 border-l-4 border-(--red) bg-(--mist) p-4">{message}</p>}
      {shipment && (
        <section className="mt-8">
          <p className="bg-(--yellow) p-4 text-2xl font-extrabold">{shipment.status}</p>
          <p className="py-4">{shipment.origin} to {shipment.destination}, {shipment.service}
            {shipment.estimated_delivery && `. Estimated delivery ${shipment.estimated_delivery}`}</p>
          <Suspense fallback={<p>Loading map…</p>}><ShipmentMap shipment={shipment} /></Suspense>
          <ol className="border-l-4 border-(--red)">{shipment.events.map((e: any, i: number) => (
            <li key={i} className="pb-6 pl-4">
              <strong>{e.status}</strong><p>{e.location}. {e.description}</p>
              <time className="text-sm">{new Date(e.occurred_at).toLocaleString('en-US', { timeZone: 'UTC' })} UTC</time>
            </li>))}
          </ol>
        </section>
      )}
    </div>
  );
}
