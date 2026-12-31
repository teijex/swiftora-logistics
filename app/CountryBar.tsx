'use client';
import { useState } from 'react';

const az = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const names = new Intl.DisplayNames(['en'], { type: 'region' });

function countries() {
  const list: [string, string][] = [];
  for (const a of az) for (const b of az) {
    const code = a + b;
    if (['EU', 'EZ', 'UN', 'XA', 'XB', 'QO', 'ZZ'].includes(code)) continue;
    const name = names.of(code);
    if (name && name !== code && new Intl.Locale('und-' + code).maximize().region === code && Intl.getCanonicalLocales('und-' + code)[0] === 'und-' + code) list.push([code, name]);
  }
  return list.sort((x, y) => x[1].localeCompare(y[1]));
}

export default function CountryBar({ code }: { code: string }) {
  const [open, setOpen] = useState(true);
  const [choosing, setChoosing] = useState(false);
  if (!open) return null;
  function keep(c: string) {
    document.cookie = `country=${c}; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
  }
  return (
    <aside className="bg-(--mist) p-4">
      <div className="mx-auto max-w-3xl space-y-3">
        <div className="flex items-center gap-3">
          <img src={`https://flagcdn.com/w160/${code.toLowerCase()}.png`} alt="" className="h-12 w-12 rounded-full object-cover" />
          <p>You are in<strong className="block">{names.of(code)}</strong></p>
        </div>
        <button onClick={() => keep(code)} className="w-full rounded-xl bg-(--red) p-3 font-semibold text-white">Stay on this site</button>
        <p className="text-center">or</p>
        {choosing ? (
          <select autoFocus defaultValue="" aria-label="Country" onChange={e => keep(e.target.value)} className="w-full rounded-xl border border-(--red) bg-white p-3">
            <option value="" disabled>Choose your country</option>
            {countries().map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </select>
        ) : <button onClick={() => setChoosing(true)} className="w-full rounded-xl border border-(--red) bg-white p-3 font-semibold text-(--red)">Select a different country</button>}
      </div>
    </aside>
  );
}
