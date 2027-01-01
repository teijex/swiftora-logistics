'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';
import LogoEditor from './LogoEditor';

const box = 'mb-3 block w-full border-2 border-(--ink) p-3';
const button = 'w-full bg-(--ink) p-4 font-semibold text-white';

export default function Branding() {
  const [v, setV] = useState<any>();
  const [msg, setMsg] = useState('');
  useEffect(() => { db().from('website_settings').select('*').maybeSingle().then(r => r.data ? setV(r.data) : setMsg(r.error?.message ?? 'Settings not found.')); }, []);
  async function save(e: FormEvent) {
    e.preventDefault();
    const { data, error } = await db().from('website_settings').update(v).eq('id', true).select();
    setMsg(error ? error.message : data.length ? 'Saved. Refresh to see it.' : 'Not saved. Log in as an administrator.');
  }
  async function logo(file?: File) {
    if (!file) return;
    const { error } = await db().storage.from('site-media').upload('logo', file, { upsert: true, contentType: file.type });
    setMsg(error ? error.message : 'Logo saved. Refresh to see it.');
  }
  async function removeLogo() {
    const { data, error } = await db().storage.from('site-media').remove(['logo']);
    setMsg(error ? error.message : data.length ? 'Logo removed.' : 'Nothing removed.');
  }
  const field = (key: string, label: string, type = 'text') => (
    <label className="font-semibold">{label}
      <input className={box + (type === 'color' ? ' h-16' : '')} type={type} required value={v[key]} onChange={e => setV({ ...v, [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">Branding</h1>
      <p role="status" className="sticky top-20 bg-(--mist)">{msg}</p>
      {v && (<>
        <form onSubmit={save}>
          {field('company_name', 'Company name')}
          {field('tagline', 'Tagline')}
          {field('primary_color', 'Main colour (yellow)', 'color')}
          {field('secondary_color', 'Accent colour (red)', 'color')}
          <LogoEditor name={v.company_name} value={v.logo_style} onChange={logo_style => setV({ ...v, logo_style })} />
          <button type="button" className="mb-3 underline" onClick={() => setV({ ...v, primary_color: '#FFCC00', secondary_color: '#D40511' })}>Reset to original colours</button>
          <button className={button}>Save</button>
        </form>
        <label className="mt-8 block font-semibold">Logo (PNG with clear background works best)
          <input type="file" accept="image/png,image/jpeg,image/webp" className="block w-full py-2" onChange={e => logo(e.target.files?.[0])} />
        </label>
        <button className="underline" onClick={removeLogo}>Remove logo</button>
        <label className="mt-8 block font-semibold">Footer logo (uses the top logo if empty)
          <input type="file" accept="image/png,image/jpeg,image/webp" className="block w-full py-2" onChange={async e => {
            const f = e.target.files?.[0];
            if (!f) return;
            const { error } = await db().storage.from('site-media').upload('logo-footer', f, { upsert: true, contentType: f.type });
            setMsg(error ? error.message : 'Footer logo saved. Refresh to see it.');
          }} />
        </label>
        <button className="underline" onClick={async () => {
          const { data, error } = await db().storage.from('site-media').remove(['logo-footer']);
          setMsg(error ? error.message : data.length ? 'Footer logo removed.' : 'Nothing removed.');
        }}>Remove footer logo</button>
      </>)}
    </div>
  );
}
