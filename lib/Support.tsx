'use client';
import { FormEvent, useEffect, useState } from 'react';
import { db } from './browser';

const box = 'mb-2 w-full border-2 border-(--ink) p-3';
const button = 'bg-(--red) px-5 py-3 font-semibold text-white';

export default function Support({ staff }: { staff?: boolean }) {
  const [user, setUser] = useState<string | null>();
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  async function load(id: string) {
    let q = db().from('support_messages').select('*').order('created_at', { ascending: false });
    if (!staff) q = q.eq('customer_id', id);
    const { data, error } = await q;
    if (error) setMsg(error.message); else setRows(data);
  }
  useEffect(() => { db().auth.getUser().then(({ data }) => { setUser(data.user?.id ?? null); if (data.user) load(data.user.id); }); }, []);
  async function send(e: FormEvent<HTMLFormElement>, id?: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const table = db().from('support_messages');
    const r = id ? await table.update(f).eq('id', id).select('id') : await table.insert(f);
    if (r.error) return setMsg(r.error.code === '42501' && !id ? 'Please wait for a reply before sending more messages.' : r.error.message);
    if (id && !r.data?.length) return setMsg('You are not allowed to reply.');
    form.reset();
    setMsg('Sent.');
    load(user!);
  }
  if (user === undefined) return <p className="p-6">Loading…</p>;
  if (!user) return <p className="p-6">Please <a className="underline" href="/account">log in</a> to contact support.</p>;
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">{staff ? 'Support inbox' : 'Customer support'}</h1>
      <p role="status" className="mb-2 font-semibold">{msg}</p>
      {!staff && (
        <form onSubmit={e => send(e)} className="mb-8">
          <input className={box} name="subject" required maxLength={150} placeholder="Subject or tracking number" aria-label="Subject" />
          <textarea className={box} name="message" required maxLength={3000} rows={5} placeholder="How can we help?" aria-label="Message" />
          <button className={button}>Send message</button>
        </form>
      )}
      {!rows.length && <p>No messages yet.</p>}
      {rows.map(m => (
        <article key={m.id} className="border-t-2 border-(--mist) py-4">
          <strong>{m.subject}</strong>
          <p className="break-all text-sm">{staff && m.email + ', '}{new Date(m.created_at).toLocaleString('en-GB')}</p>
          <p className="my-2 whitespace-pre-wrap">{m.message}</p>
          {m.reply ? <p className="whitespace-pre-wrap border-l-4 border-(--red) bg-(--mist) p-3">Reply: {m.reply}</p>
            : staff ? (
              <form onSubmit={e => send(e, m.id)}>
                <textarea className={box} name="reply" required rows={3} placeholder="Your reply" aria-label="Reply" />
                <button className={button}>Send reply</button>
              </form>
            ) : <p className="text-sm">Waiting for a reply.</p>}
        </article>
      ))}
    </div>
  );
}
