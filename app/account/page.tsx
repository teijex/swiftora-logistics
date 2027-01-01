'use client';
import { FormEvent, useEffect, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { db } from '../../lib/browser';
import Addresses from '../../lib/Addresses';
import Photos from '../../lib/Photos';
import Payment from '../../lib/Payment';

const box = 'w-full border-2 border-(--ink) bg-white p-3';
const button = 'w-full bg-(--red) p-4 font-semibold text-white disabled:opacity-50';

export default function Account() {
  const [client, setClient] = useState<SupabaseClient>();
  const [user, setUser] = useState<User | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [joining, setJoining] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const c = db();
    setClient(c);
    const { data } = c.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  async function load() {
    const { data, error } = await client!.from('shipments').select('*')
      .eq('customer_id', user!.id).order('created_at', { ascending: false });
    if (error) setMessage(error.message);
    else setRows(data);
  }
  useEffect(() => { if (user) load(); else setRows([]); }, [user?.id]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    setMessage('');
    if (!user) {
      const login = { email: f.email, password: f.password };
      const { data, error } = joining ? await client!.auth.signUp(login) : await client!.auth.signInWithPassword(login);
      if (error) setMessage(error.message);
      else if (!data.session) setMessage('Check your email to confirm your account, then log in.');
    } else {
      const { error } = await client!.from('shipments').insert({ ...f, weight_kg: Number(f.weight_kg), customer_id: user.id });
      if (error) setMessage(error.message);
      else { form.reset(); setMessage('Shipment booked.'); await load(); }
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-4 text-4xl font-extrabold">{user ? 'My shipments' : joining ? 'Create account' : 'Log in'}</h1>
      {message && <p role="status" className="mb-4 border-l-4 border-(--red) bg-(--mist) p-4">{message}</p>}
      {!user ? (
        <>
          <form onSubmit={submit} className="space-y-3">
            <input className={box} name="email" type="email" required placeholder="Email" aria-label="Email" />
            <input className={box} name="password" type="password" required minLength={8} placeholder="Password (8 or more characters)" aria-label="Password" />
            <button className={button} disabled={busy || !client}>{joining ? 'Create account' : 'Log in'}</button>
          </form>
          <button className="mt-4 underline" onClick={() => { setJoining(!joining); setMessage(''); }}>
            {joining ? 'I already have an account' : 'Create a new account'}
          </button>
        </>
      ) : (
        <>
          <p className="mb-6">{user.email} <button className="underline" onClick={() => client!.auth.signOut()}>Log out</button></p>
          <h2 className="mb-3 text-2xl font-extrabold">Book a shipment</h2>
          <form onSubmit={submit} className="space-y-3">
            <Addresses client={client!} />
            <input className={box} name="sender_name" required placeholder="Sender full name" aria-label="Sender full name" />
            <input className={box} name="sender_phone" required placeholder="Sender phone" aria-label="Sender phone" />
            <input className={box} name="sender_address" required placeholder="Sender street address" aria-label="Sender street address" />
            <input className={box} name="recipient_name" required placeholder="Recipient full name" aria-label="Recipient full name" />
            <input className={box} name="recipient_phone" required placeholder="Recipient phone" aria-label="Recipient phone" />
            <input className={box} name="recipient_address" required placeholder="Recipient street address" aria-label="Recipient street address" />
            <input className={box} name="origin" required placeholder="From (city, country)" aria-label="From" />
            <input className={box} name="destination" required placeholder="To (city, country)" aria-label="To" />
            <select className={box} name="service" aria-label="Service">
              {['International Express', 'International Economy', 'Air Freight', 'Ocean Freight', 'Road Freight'].map(s => <option key={s}>{s}</option>)}
            </select>
            <input className={box} name="description" required placeholder="What are you sending?" aria-label="Contents" />
            <input className={box} name="weight_kg" type="number" required min="0.1" step="0.1" placeholder="Weight in kg" aria-label="Weight in kg" />
            <input className={box} name="quantity" type="number" min="1" step="1" required placeholder="Quantity of items" aria-label="Quantity" />
            <input className={box} name="declared_value" type="number" min="0" step="0.01" required placeholder="Total value of the items" aria-label="Item value" />
            <select className={box} name="value_currency" aria-label="Value currency">{['USD', 'GBP', 'EUR', 'NGN'].map(c => <option key={c}>{c}</option>)}</select>
            <input className={box} name="made_in" required placeholder="Country where the goods were made" aria-label="Country of manufacture" />
            <select className={box} name="reason" aria-label="Reason for sending">{['Sale', 'Gift', 'Sample', 'Personal effects', 'Return or repair'].map(c => <option key={c}>{c}</option>)}</select>
            <input className={box} name="hs_code" placeholder="HS code (optional)" aria-label="HS code" />
            <button className={button} disabled={busy}>Book shipment</button>
          </form>
          <ul className="mt-8">
            {rows.map(r => (
              <li key={r.id} className="border-t-2 border-(--mist) py-4">
                <a className="font-semibold text-(--red) underline" href={`/track?n=${r.tracking_no}`}>{r.tracking_no}</a>
                <p>{r.origin} to {r.destination}</p>
                <p className="font-semibold">{r.status}</p>
                <Photos client={client!} id={r.id} />
          <Payment client={client!} id={r.id} reference={r.tracking_no} />
              </li>
            ))}
          </ul>
          {!rows.length && <p className="mt-6">No shipments yet.</p>}
        </>
      )}
    </div>
  );
}
