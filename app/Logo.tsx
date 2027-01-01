export default function Logo({ url, name }: { url: string; name: string }) {
  if (url) return <img src={url} alt={name} className="h-12 max-w-52 object-contain" />;
  const [first, ...rest] = name.split(' ');
  return (
    <span className="flex items-center gap-2 text-(--red)">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-10 w-10" fill="currentColor"><path d="M2 5h11l11 11-11 11H2l11-11zM19 5h6l7 11-7 11h-6l8-11z" /></svg>
      <span className="font-extrabold italic uppercase leading-none">
        <span className="block text-2xl">{first}</span>
        <span className="block text-xs tracking-widest text-(--ink)">{rest.join(' ')}</span>
      </span>
    </span>
  );
}
