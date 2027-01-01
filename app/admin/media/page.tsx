'use client';
import { useState } from 'react';
import { db } from '../../../lib/browser';
import Words from './Words';

export default function Media() {
  const [msg, setMsg] = useState('');
  async function run(job: Promise<{ data: any; error: any }>) {
    setMsg('Working…');
    const { data, error } = await job;
    setMsg(error ? 'Failed: ' + error.message : Array.isArray(data) && !data.length ? 'Nothing removed. Check you are logged in as admin.' : 'Done. Refresh your homepage.');
  }
  const bucket = () => db().storage.from('site-media');
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">Homepage media</h1>
      <p>JPG, PNG, WEBP or MP4, up to 10 MB.</p>
      <p role="status" className="sticky top-20 bg-(--yellow)">{msg}</p>
      {[['hero', 'Top background (photo or video)'], ['parcel', 'Parcel section'], ['cargo', 'Cargo section'], ['about', 'Bottom card'], ['card1', 'Photo card 1: packages'], ['card2', 'Photo card 2: payment'], ['card3', 'Photo card 3: quote']].map(([slot, label]) => (
        <div key={slot} className="border-t-2 border-(--mist) py-4">
          <label className="block font-semibold">{label}
            <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" className="block w-full py-2"
              onChange={e => { const f = e.target.files?.[0]; if (f) run(bucket().upload(slot, f, { upsert: true, contentType: f.type })); }} />
          </label>
          <button className="underline" onClick={() => run(bucket().remove([slot]))}>Remove</button>
        </div>
      ))}
      <Words />
    </div>
  );
}
