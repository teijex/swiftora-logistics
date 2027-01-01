'use client';
import { useEffect, useRef, useState } from 'react';
import Logo, { fitHeader } from '../../Logo';
import { db } from '../../../lib/browser';

const place: Record<string, string> = { left: 'flex-start', center: 'center', right: 'flex-end' };
const key = 'rounded-lg bg-(--ink) p-3 text-xl font-semibold text-white';
const within = (n: number, limit: number) => Math.min(Math.max(n, -limit), limit);

export default function LogoEditor({ name, value, onChange }: { name: string; value: any; onChange: (v: any) => void }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [active, setActive] = useState('header');
  const last = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const bucket = db().storage.from('site-media');
    bucket.list('', { search: 'logo' }).then(r => {
      const found: Record<string, string> = {};
      r.data?.forEach(f => { found[f.name] = bucket.getPublicUrl(f.name).data.publicUrl + '?v=' + Date.parse(f.updated_at ?? ''); });
      setUrls(found);
    });
  }, []);

  function get(k: string) {
    const s = { size: 48, align: 'left', x: 0, y: 0, ...value?.[k] };
    return k === 'header' ? fitHeader(s) : s;
  }
  function change(k: string, next: any) {
    const s = { ...get(k), ...next };
    s.x = within(s.x, 300);
    s.y = within(s.y, 60);
    s.size = Math.min(Math.max(s.size, 24), 300);
    onChange({ ...value, [k]: k === 'header' ? fitHeader(s) : s });
  }
  const move = (dx: number, dy: number) => change(active, { x: get(active).x + dx, y: get(active).y + dy });
  const preview = (k: string) => (
    <div className="flex h-12 min-w-0 flex-1 cursor-move touch-none items-center" style={{ justifyContent: place[get(k).align] }}
      onPointerDown={e => { setActive(k); last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => {
        if (!last.current) return;
        change(k, { x: get(k).x + e.clientX - last.current.x, y: get(k).y + e.clientY - last.current.y });
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }}>
      <span className="pointer-events-none flex max-w-full select-none">
        <Logo url={urls[k === 'header' ? 'logo' : 'logo-footer'] || urls.logo || ''} name={name} {...get(k)} />
      </span>
    </div>
  );

  return (
    <div className="mb-6">
      <p className="mb-2">Drag a logo, or tap it and use the buttons.</p>
      <div className={'-mx-4 flex gap-4 overflow-hidden border-b-4 border-(--red) bg-(--yellow) p-4 ' + (active === 'header' ? 'outline-4 outline-dashed' : '')}>
        {preview('header')}<span className="self-center p-2 text-2xl">☰</span>
      </div>
      <div className={'-mx-4 mt-3 flex overflow-hidden bg-(--mist) p-6 ' + (active === 'footer' ? 'outline-4 outline-dashed' : '')} style={{ minHeight: get('footer').size + 48 }}>
        {preview('footer')}
      </div>
      <p className="my-2 font-extrabold">Adjusting: {active === 'header' ? 'Top logo' : 'Footer logo'}</p>
      <div className="grid grid-cols-3 gap-2">
        <button type="button" className={key} onClick={() => change(active, { size: get(active).size - 4 })}>Smaller</button>
        <button type="button" className={key} aria-label="Move up" onClick={() => move(0, -4)}>↑</button>
        <button type="button" className={key} onClick={() => change(active, { size: get(active).size + 4 })}>Bigger</button>
        <button type="button" className={key} aria-label="Move left" onClick={() => move(-8, 0)}>←</button>
        <button type="button" className={key} onClick={() => change(active, { x: 0, y: 0, align: 'center' })}>Centre</button>
        <button type="button" className={key} aria-label="Move right" onClick={() => move(8, 0)}>→</button>
        <button type="button" className={key} onClick={() => change(active, { x: 0, y: 0, align: 'left' })}>Far left</button>
        <button type="button" className={key} aria-label="Move down" onClick={() => move(0, 4)}>↓</button>
        <button type="button" className={key} onClick={() => change(active, { x: 0, y: 0, size: 48, align: 'left' })}>Reset</button>
      </div>
    </div>
  );
}
