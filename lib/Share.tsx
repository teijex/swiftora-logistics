'use client';
import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

export default function Share({ client, id }: { client: SupabaseClient; id: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [name, setName] = useState('');
  useEffect(() => { client.from('website_settings').select('company_name').maybeSingle().then(r => setName(r.data?.company_name ?? '')); }, []);
  useEffect(() => { client.from('shipments').select('share_token').eq('id', id).maybeSingle().then(r => setToken(r.data?.share_token ?? null)); }, [id]);
  const link = token ? `${location.origin}/share/${token}` : '';
  async function set(on: boolean) {
    const { data, error } = await client.rpc('set_share', { p_shipment: id, p_on: on });
    if (error) return setMsg(error.message);
    setToken(data);
    setMsg(on ? 'Link ready.' : 'Sharing stopped.');
  }
  return (
    <div className="space-y-2">
      {!token ? <button className="bg-(--ink) px-4 py-3 font-semibold text-white" onClick={() => set(true)}>Share with payer</button> : (<>
        <p className="break-all text-sm">{link}</p>
        <a className="mr-4 inline-block bg-(--ink) px-4 py-3 font-semibold text-white" href={'https://wa.me/?text=' + encodeURIComponent(`Your ${name} shipment: ${link}`)}>Send on WhatsApp</a>
        <button className="underline" onClick={() => set(false)}>Stop sharing</button>
      </>)}
      <p role="status">{msg}</p>
    </div>
  );
}
