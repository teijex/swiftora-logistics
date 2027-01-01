import { notFound } from 'next/navigation';
import { pages } from '../../lib/pages';
import { supabase } from '../../lib/supabase';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!Object.hasOwn(pages, slug)) notFound();
  const row = (await supabase?.from('site_text').select('*').eq('slot', 'page-' + slug).maybeSingle())?.data;
  const name = (await supabase?.from('website_settings').select('company_name').maybeSingle())?.data?.company_name ?? 'Swiftora Logistics';
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-4xl font-extrabold">{row?.title || pages[slug][0]}</h1>
      <p className="whitespace-pre-wrap">{row?.body || pages[slug][1].replaceAll('Swiftora Logistics', name)}</p>
    </article>
  );
}
