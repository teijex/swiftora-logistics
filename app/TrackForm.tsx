export default function TrackForm({ value }: { value?: string }) {
  return (
    <form action="/track" className="rounded-2xl border border-(--ink)/40 bg-white p-0.5">
      <input name="n" required defaultValue={value} aria-label="Tracking number" placeholder="Enter your tracking number"
        pattern="\s*[A-Za-z0-9]{14}\s*" title="14 letters and numbers" className="w-full rounded-2xl px-4 py-5 text-lg text-(--ink)" />
      <button className="w-full rounded-xl bg-(--red) p-4 font-semibold text-white">Track</button>
    </form>
  );
}
