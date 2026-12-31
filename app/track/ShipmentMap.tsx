import { unstable_cache } from 'next/cache';
import MapView, { Point } from './MapView';

// Cached for 30 days; the pause respects OpenStreetMap's one-request-per-second limit.
const find = unstable_cache(async (place: string) => {
  await new Promise(r => setTimeout(r, 1100));
  const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(place),
    { headers: { 'User-Agent': 'SwiftoraLogistics/1.0 (https://swiftora-logistics.vercel.app)' } });
  if (!res.ok) throw new Error('Map lookup failed');
  const [hit] = await res.json();
  return hit ? { lat: Number(hit.lat), lon: Number(hit.lon) } : null;
}, ['geocode'], { revalidate: 2592000 });

export default async function ShipmentMap({ shipment }: { shipment: any }) {
  const places = [
    { place: shipment.origin, label: 'Origin: ' + shipment.origin, end: true },
    { place: shipment.destination, label: 'Destination: ' + shipment.destination, end: true },
    ...shipment.events.filter((e: any) => e.status !== 'Payment Confirmed').slice(0, 4)
      .map((e: any) => ({ place: e.location, label: e.status + ': ' + e.location, end: false })),
  ];
  const points: Point[] = [];
  for (const p of places) {
    const at = await find(p.place.trim().toLowerCase()).catch(() => null);
    if (at) points.push({ ...at, label: p.label, end: p.end });
  }
  if (!points.length) return null;
  return (
    <figure className="mb-6">
      <MapView points={points} />
      <figcaption className="text-sm">Approximate places from recorded names. The dashed line is not the actual route, and this is not live tracking.</figcaption>
    </figure>
  );
}
