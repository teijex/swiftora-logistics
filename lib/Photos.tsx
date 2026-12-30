'use client';
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

export default function Photos({ client, id, staff }: { client: SupabaseClient; id: string; staff?: boolean }) {
  const [photos, setPhotos] = useState<{ path: string; url: string }[]>([]);
  const [note, setNote] = useState('');
  const bucket = client.storage.from('shipment-photos');

  async function load() {
    const { data, error } = await bucket.list(id);
    if (error) return setNote(error.message);
    const paths = data.map(f => `${id}/${f.name}`);
    if (!paths.length) return setPhotos([]);
    const signed = await bucket.createSignedUrls(paths, 3600);
    if (signed.error) return setNote(signed.error.message);
    setPhotos(signed.data.map((s, i) => ({ path: paths[i], url: s.signedUrl! })));
  }
  useEffect(() => { load(); }, [id]);

  async function upload(files: FileList | null) {
    setNote('Uploading…');
    for (const file of Array.from(files ?? [])) {
      const { error } = await bucket.upload(`${id}/${crypto.randomUUID()}`, file);
      if (error) return setNote(error.message);
    }
    setNote('Photos saved.');
    load();
  }

  return (
    <div className="my-3">
      <div className="flex flex-wrap gap-2">
        {photos.map(p => (
          <figure key={p.path}>
            <a href={p.url} target="_blank"><img src={p.url} alt="Package" className="h-24 w-24 object-cover" /></a>
            {staff && <button type="button" className="underline" onClick={async () => { await bucket.remove([p.path]); load(); }}>Remove</button>}
          </figure>
        ))}
      </div>
      <label className="block font-semibold">Add package photos (JPG or PNG, up to 5 MB each)
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full py-2" onChange={e => upload(e.target.files)} />
      </label>
      <p role="status">{note}</p>
    </div>
  );
}
