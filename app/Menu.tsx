const row = 'block border-b border-(--mist) px-6 py-5';

export default function Menu() {
  return (
    <details className="group">
      <summary aria-label="Menu" className="cursor-pointer list-none p-2">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path className="group-open:hidden" d="M3 6h18M3 12h18M3 18h18" />
          <path className="hidden group-open:block" d="M5 5l14 14M19 5L5 19" />
        </svg>
      </summary>
      <nav className="absolute left-0 right-0 top-full h-[75vh] overflow-y-auto bg-white shadow-lg">
        <a className={row} href="/">Home</a>
        <a className={row} href="/track">Track</a>
        <details className="border-b border-(--mist)">
          <summary className="cursor-pointer px-6 py-5 font-semibold">Ship ▾</summary>
          <a className={row + ' pl-10'} href="/account">Book a shipment</a>
          <a className={row + ' pl-10'} href="/quote">Get a quote</a>
        </details>
        <a className={row} href="/account">My account</a>
        <a className={row} href="/support">Customer support</a>
        <a className={row} href="/about">About us</a>
        <a className={row} href="/contact">Contact us</a>
        <a className={row} href="/faqs">FAQs</a>
      </nav>
    </details>
  );
}
