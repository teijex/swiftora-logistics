'use client';
import { useEffect, useState } from 'react';
import { db } from '../../lib/browser';

const boss = ['super_admin', 'administrator'];
const links: [string, string, string[]][] = [
  ['overview', 'Overview', boss], ['support', 'Support', [...boss, 'support_agent']], ['staff', 'Staff', ['super_admin']],
  ['branding', 'Branding', boss], ['media', 'Homepage', boss], ['pages', 'Pages', boss], ['rates', 'Shipping rates', boss], ['bank', 'Bank details', boss],
];

export default function AdminNav() {
  const [role, setRole] = useState('');
  useEffect(() => {
    const c = db();
    c.auth.getUser().then(async ({ data }) => {
      if (data.user) setRole((await c.from('user_roles').select('role').eq('user_id', data.user.id).maybeSingle()).data?.role ?? '');
    });
  }, []);
  return (
    <nav className="mb-6 grid grid-cols-2 gap-2">
      {links.filter(l => l[2].includes(role)).map(([p, t]) => <a key={p} href={'/admin/' + p} className="rounded-xl bg-(--yellow) p-4 text-center font-semibold">{t}</a>)}
    </nav>
  );
}
