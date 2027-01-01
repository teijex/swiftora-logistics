import './globals.css';
import { cookies, headers } from 'next/headers';
import CountryBar from './CountryBar';
import Menu from './Menu';
import Logo from './Logo';
import { supabase } from '../lib/supabase';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const data = (await supabase?.from('website_settings').select('company_name').maybeSingle())?.data;
  return { title: data?.company_name ?? 'Swiftora Logistics', description: 'International shipping and shipment tracking.' };
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data } = (await supabase?.from('website_settings').select('*').maybeSingle()) ?? { data: null };
  const name = data?.company_name ?? 'Swiftora Logistics';
  const tagline = data?.tagline ?? 'Moving the World. Delivering Possibilities.';
  const colors = data ? ({ '--yellow': data.primary_color, '--red': data.secondary_color } as React.CSSProperties) : undefined;
  const bucket = supabase?.storage.from('site-media');
  const logo = (await bucket?.list('', { search: 'logo' }))?.data?.find(f => f.name === 'logo');
  const logoUrl = logo ? bucket!.getPublicUrl('logo').data.publicUrl + '?v=' + Date.parse(logo.updated_at ?? '') : '';
  const foot = (await bucket?.list('', { search: 'logo-footer' }))?.data?.find(f => f.name === 'logo-footer');
  const footUrl = foot ? bucket!.getPublicUrl('logo-footer').data.publicUrl + '?v=' + Date.parse(foot.updated_at ?? '') : logoUrl;
  const chosen = (await cookies()).get('country')?.value;
  const detected = (await headers()).get('x-vercel-ip-country') ?? '';
  const style = data?.logo_style ?? {};
  const place: Record<string, string> = { left: 'flex-start', center: 'center', right: 'flex-end' };
  return (
    <html lang="en" style={colors}>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,400;0,600;0,800;1,800&display=swap" /></head>
      <body>
        {!chosen && /^[A-Z]{2}$/.test(detected) && detected !== 'XX' && <CountryBar code={detected} />}
        <header className="sticky top-0 z-20 bg-(--yellow) border-b-4 border-(--red)">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 p-4">
            <a href="/" className="flex h-12 min-w-0 flex-1" style={{ justifyContent: place[style.header?.align], alignItems: Number(style.header?.size) > 72 ? 'flex-start' : 'center' }}><Logo url={logoUrl} name={name} {...style.header} /></a>
            <Menu />
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bg-(--mist) text-(--ink)">
          <div className="mx-auto max-w-6xl p-6"><div className="flex" style={{ justifyContent: place[style.footer?.align] }}><Logo url={footUrl} name={name} {...style.footer} /></div><p className="mt-3">{tagline}</p><nav className="mt-4 flex flex-col gap-2"><a href="/about">About us</a><a href="/contact">Contact us</a><a href="/faqs">FAQs</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/restrictions">Shipping restrictions</a></nav><p className="mt-8 text-center text-sm">{new Date().getFullYear()} © {name}. All rights reserved.</p></div>
        </footer>
      </body>
    </html>
  );
}
