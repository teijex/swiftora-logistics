import './globals.css';
import { supabase } from '../lib/supabase';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Swiftora Logistics', description: 'International shipping and shipment tracking.' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data } = (await supabase?.from('website_settings').select('*').maybeSingle()) ?? { data: null };
  const name = data?.company_name ?? 'Swiftora Logistics';
  const tagline = data?.tagline ?? 'Moving the World. Delivering Possibilities.';
  const colors = data ? ({ '--yellow': data.primary_color, '--red': data.secondary_color } as React.CSSProperties) : undefined;
  return (
    <html lang="en" style={colors}>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,400;0,600;0,800;1,800&display=swap" /></head>
      <body>
        <header className="bg-(--yellow) border-b-4 border-(--red)">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 p-4">
            <a href="/" className="text-xl font-extrabold italic text-(--red)">{name}</a>
            <span className="flex gap-4"><a href="/quote" className="font-semibold">Quote</a><a href="/track" className="font-semibold">Track</a><a href="/account" className="font-semibold">Account</a></span>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bg-(--ink) text-white">
          <div className="mx-auto max-w-6xl p-6"><strong className="text-(--yellow)">{name}</strong><p>{tagline}</p></div>
        </footer>
      </body>
    </html>
  );
}
