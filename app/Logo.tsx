export default function Logo({ url, name, size = 48, x = 0, y = 0 }: { url: string; name: string; size?: number; x?: number; y?: number }) {
  const move = { position: 'relative' as const, left: Number(x), top: Number(y) };
  if (url) return <img src={url} alt={name} style={{ ...move, height: Number(size) }} className="max-w-full shrink-0 object-contain" />;
  const [first, ...rest] = name.split(' ');
  return (
    <span style={{ ...move, zoom: Math.min(Number(size), 96) / 48 }} className="flex items-center gap-2 text-(--red)">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-10 w-10" fill="currentColor"><path d="M2 5h11l11 11-11 11H2l11-11zM19 5h6l7 11-7 11h-6l8-11z" /></svg>
      <span className="font-extrabold italic uppercase leading-none">
        <span className="block text-2xl">{first}</span>
        <span className="block text-xs tracking-widest text-(--ink)">{rest.join(' ')}</span>
      </span>
    </span>
  );
}

export function fitHeader(s: any = {}) {
  const size = Math.min(Math.max(Number(s.size) || 48, 24), 76);
  const limit = (80 - size) / 2;
  return { ...s, size, y: Math.min(Math.max(Number(s.y) || 0, -limit), limit) };
}
