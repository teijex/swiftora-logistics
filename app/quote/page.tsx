'use client';
import { useEffect, useState } from 'react';
import { db } from '../../lib/browser';

const box = 'w-full border-2 border-(--ink) bg-white p-3';

export default function Quote() {
  const [rates, setRates] = useState<any[]>();
  const [v, setV] = useState<Record<string, string>>({});
  useEffect(() => { db().from('shipping_rates').select('*').then(r => setRates(r.data ?? [])); }, []);

  const rate = rates?.find(r => r.service === v.service) ?? rates?.[0];
  const [kg, l, w, h] = ['kg', 'l', 'w', 'h'].map(k => Number(v[k]));
  const ready = rate && [kg, l, w, h].every(n => n > 0);
  const chargeable = ready ? Math.max(kg, (l * w * h) / rate.divisor) : 0;

  return (
    <div className="mx-auto max-w-xl space-y-3 px-4 py-10">
      <h1 className="text-4xl font-extrabold">Get a quote</h1>
      {!rates ? <p>Loading…</p> : !rate ? <p>Prices are not available yet.</p> : (
        <>
          <select className={box} aria-label="Service" onChange={e => setV({ ...v, service: e.target.value })}>
            {rates.map(r => <option key={r.service}>{r.service}</option>)}
          </select>
          {[['kg', 'Weight (kg)'], ['l', 'Length (cm)'], ['w', 'Width (cm)'], ['h', 'Height (cm)']].map(([k, label]) => (
            <input key={k} className={box} type="number" min="0" step="any" placeholder={label} aria-label={label}
              onChange={e => setV({ ...v, [k]: e.target.value })} />
          ))}
          {ready && (
            <p role="status" className="bg-(--yellow) p-4 text-2xl font-extrabold">
              Estimate: {rate.currency} {(Number(rate.base_fee) + chargeable * rate.per_kg).toFixed(2)}
              <span className="block text-base font-normal">Chargeable weight: {chargeable.toFixed(2)} kg. Duties and taxes are not included.</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
