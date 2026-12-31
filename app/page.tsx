import Icon from './Icon';
import TrackForm from './TrackForm';
import { supabase } from '../lib/supabase';

const red = 'block rounded-xl bg-(--red) p-4 text-center font-semibold text-white';

export default async function Home() {
  const bucket = supabase?.storage.from('site-media');
  const files = (await bucket?.list())?.data ?? [];
  const rows = (await supabase?.from('site_text').select('*'))?.data ?? [];
  const word = (slot: string, part: 'title' | 'body', original: string) => rows.find(r => r.slot === slot)?.[part] || original;
  function media(slot: string, style: string) {
    const f = files.find(x => x.name === slot);
    if (!f) return null;
    const url = bucket!.getPublicUrl(slot).data.publicUrl + '?v=' + Date.parse(f.updated_at ?? '');
    return f.metadata?.mimetype?.startsWith('video/')
      ? <video src={url} autoPlay muted loop playsInline className={style} />
      : <img src={url} alt="" className={style} />;
  }
  const section = (slot: string, title: string, text: string, items: string[], href: string, action: string) => (
    <section className="mx-auto max-w-3xl px-4 py-6">
      {media(slot, 'mb-4 aspect-[4/3] w-full rounded-2xl object-cover')}
      <div className="overflow-hidden rounded-2xl shadow-lg">
        <div className="p-6"><h2 className="text-2xl font-extrabold">{word(slot, 'title', title)}</h2><p className="mt-3">{word(slot, 'body', text)}</p></div>
        <ul className="space-y-3 bg-(--mist) p-6">
          {items.map(i => <li key={i} className="flex items-center gap-3"><span className="h-6 w-6 rounded bg-(--yellow)" />{i}</li>)}
        </ul>
        <div className="p-6"><a href={href} className={red}>{action}</a></div>
      </div>
    </section>
  );
  return (
    <>
      <section className="relative overflow-hidden rounded-b-2xl bg-(--ink)">
        {media('hero', 'absolute inset-0 h-full w-full object-cover opacity-60')}
        <div className="relative mx-auto max-w-3xl space-y-4 px-4 py-10">
          <h1 className="text-2xl font-extrabold text-white">{word('hero', 'title', 'Track your shipment')}</h1>
          <div className="rounded-2xl bg-white p-2"><TrackForm /></div>
          {[['ship', 'Ship now', 'Book a shipment online', '/account'],
            ['quote', 'Get a quote', 'Estimate your cost before you book', '/quote'],
            ['account', 'My account', 'See your shipments and payments', '/account']].map(([icon, t, d, href]) => (
            <a key={t} href={href} className="relative block overflow-hidden rounded-2xl bg-white p-6 text-center shadow">
              {icon === 'account' && <span className="absolute right-0 top-0 border-l-[48px] border-t-[48px] border-l-transparent border-t-(--yellow)" />}<Icon name={icon} /><strong className="block">{t}</strong><span className="text-sm">{d}</span>
            </a>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-2xl bg-(--yellow) p-5">
          <h2 className="text-xl font-extrabold">{word('banner', 'title', 'Know your cost before you book')}</h2>
          <p className="my-3">{word('banner', 'body', 'Enter your weight and dimensions to get an estimate. Duties and taxes are not included.')}</p>
          <a href="/quote" className={red}>Get an estimate</a>
        </div>
      </section>
      {section('parcel', 'Document and parcel shipping', 'Send a document or parcel abroad and follow each recorded step.',
        ['International Express', 'International Economy', 'Package photos on your booking'], '/account', 'Start a shipment')}
      {section('cargo', 'Cargo shipping', 'Move larger loads by air, road or sea.',
        ['Air freight', 'Road freight', 'Ocean freight'], '/quote', 'Get a cargo estimate')}
      <section className="mx-auto max-w-3xl px-4 py-6">
        <div className="overflow-hidden rounded-2xl border-2 border-(--mist)">
          {media('about', 'aspect-video w-full object-cover')}
          <div className="p-5">
            <h2 className="text-xl font-extrabold">{word('about', 'title', 'Follow your shipment')}</h2>
            <p className="my-3">{word('about', 'body', 'Your tracking page shows the status and locations our team records.')}</p>
            <a href="/track" className={red}>Track a shipment</a>
          </div>
        </div>
      </section>
      {[['card1', 'Show us your package', 'Add photos to your booking so our team can see what you are sending.', '/account'],
        ['card2', 'Pay by bank transfer', 'Upload your proof of payment. We check the bank account before approving it.', '/account'],
        ['card3', 'Plan your budget', 'Get an estimate from the weight and size of your shipment.', '/quote']].map(([slot, title, text, href]) => (
        <section key={slot} className="reveal mx-auto max-w-3xl px-4 py-3">
          <a href={href} className="block overflow-hidden rounded-2xl border-2 border-(--mist) transition active:scale-95 hover:shadow-xl">
            {media(slot, 'aspect-video w-full object-cover')}
            <span className="flex items-center justify-between gap-3 p-5">
              <span><strong className="block text-xl">{word(slot, 'title', title)}</strong>{word(slot, 'body', text)}</span>
              <span className="rounded-lg bg-(--red) px-4 py-2 text-white">›</span>
            </span>
          </a>
        </section>
      ))}
      <a href="#" aria-label="Back to top" className="fixed bottom-4 right-4 z-10 rounded-xl bg-(--red) px-4 py-3 text-white shadow-lg">↑</a>
    </>
  );
}
