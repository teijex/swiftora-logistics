'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../../lib/browser';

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
          {[['header', 'Top logo'], ['footer', 'Footer logo']].map(([k, title]) => {
            const s = { size: 48, align: 'left', x: 0, y: 0, ...v.logo_style?.[k] };
            const set = (key: string, value: string | number) => setV({ ...v, logo_style: { ...v.logo_style, [k]: { ...s, [key]: value } } });
            return (
              <fieldset key={k} className="mb-4 border-2 border-(--mist) p-3">
                <legend className="font-extrabold">{title}</legend>
                {([['size', 'Size', 24, 300], ['x', 'Move left or right', -80, 80], ['y', 'Move up or down', -12, 12]] as const).map(([key, label, min, max]) => (
                  <label key={key} className="block">{label}: {s[key]}
                    <input type="range" className="w-full" min={min} max={max} value={s[key]} onChange={e => set(key, Number(e.target.value))} />
                  </label>
                ))}
                <select className={box} aria-label={title + ' position'} value={s.align} onChange={e => set('align', e.target.value)}>
                  <option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option>
                </select>
              </fieldset>
            );
          })}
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
