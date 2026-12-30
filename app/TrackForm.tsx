export default function TrackForm({ value }: { value?: string }) {
  return (
    <form action="/track" className="flex max-w-xl flex-col gap-2 sm:flex-row">
      <input name="n" required defaultValue={value} aria-label="Tracking number" placeholder="Tracking number"
        pattern="\s*[A-Za-z0-9]{14}\s*" title="14 letters and numbers"
        className="min-w-0 flex-1 border-2 border-(--ink) bg-white p-4" />
      <button className="bg-(--red) px-8 py-4 font-semibold text-white hover:bg-(--ink)">Track</button>
    </form>
  );
}
