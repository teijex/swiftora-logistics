'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';
import { pages } from '../../../lib/pages';

const box = 'mb-2 w-full border-2 border-(--ink) p-3';

export default function Pages() {
  const [rows, setRows] = useState<any[]>();
  const [msg, setMsg] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState('');
  const [name, setName] = useState('');
  useEffect(() => { db().from('website_settings').select('company_name').maybeSingle().then(r => setName(r.data?.company_name ?? 'Swiftora Logistics')); }, []);
  useEffect(() => { db().from('site_text').select('*').then(r => r.error ? setFailed(r.error.message) : setRows(r.data)); }, []);
  async function save(e: FormEvent<HTMLFormElement>, slug: string) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const { error } = await db().from('site_text').upsert({ slot: 'page-' + slug, ...f });
    setMsg({ [slug]: error ? 'Not saved. Log in as admin. ' + error.message : 'Saved.' });
  }
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Edit pages</h1>
      {failed && <p>{failed}</p>}
      {rows && name && Object.entries(pages).map(([slug, [title, body]]) => {
        const r = rows.find(x => x.slot === 'page-' + slug);
        return (
          <form key={slug} onSubmit={e => save(e, slug)} className="border-t-2 border-(--mist) py-4">
            <input className={box} name="title" defaultValue={r?.title || title} aria-label={slug + ' title'} />
            <textarea className={box} rows={8} name="body" defaultValue={r?.body || body.replaceAll('Swiftora Logistics', name)} aria-label={slug + ' text'} />
            <button className="bg-(--red) px-5 py-2 font-semibold text-white">Save</button>
            <p role="status">{msg[slug]}</p>
          </form>
        );
      })}
    </div>
  );
}
