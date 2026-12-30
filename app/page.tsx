import TrackForm from './TrackForm';
const services = [
  ['International Express', 'For urgent documents and parcels crossing borders.'],
  ['Air freight', 'For time-sensitive cargo.'],
  ['Ocean freight', 'For large, planned volumes.'],
  ['Road freight', 'For overland deliveries.'],
];
export default function Home() {
  return (
    <>
      <section className="bg-(--yellow)">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-5xl font-extrabold leading-none sm:text-7xl">Moving the world. Delivering possibilities.</h1>
          <p className="my-6 text-lg">Enter your tracking number to see where your shipment stands.</p>
          <TrackForm />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-4 text-3xl font-extrabold">Shipping services</h2>
        <dl>{services.map(([t, d]) => (
          <div key={t} className="grid gap-1 border-t-2 border-(--mist) py-5 sm:grid-cols-2">
            <dt className="text-xl font-semibold text-(--red)">{t}</dt><dd>{d}</dd>
          </div>))}
        </dl>
      </section>
    </>
  );
}
