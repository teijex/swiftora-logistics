'use client';
import { useEffect, useRef } from 'react';

export type Point = { label: string; lat: number; lon: number; end: boolean };
const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet';

export default function MapView({ points }: { points: Point[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: any, gone = false;
    function draw() {
      const L = (window as any).L;
      if (gone || !L || !box.current) return;
      map = L.map(box.current);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
      points.forEach(p => {
        const text = document.createElement('span');
        text.textContent = p.label;
        L.circleMarker([p.lat, p.lon], { radius: 9, color: '#222222', fillColor: p.end ? '#D40511' : '#FFCC00', fillOpacity: 1 }).bindPopup(text).addTo(map);
      });
      const ends = points.filter(p => p.end).map(p => [p.lat, p.lon]);
      if (ends.length === 2) L.polyline(ends, { color: '#D40511', dashArray: '6 8' }).addTo(map);
      map.fitBounds(points.map(p => [p.lat, p.lon]), { padding: [30, 30], maxZoom: 9 });
    }
    if ((window as any).L) draw();
    else {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = cdn + '.css';
      const js = document.createElement('script');
      js.src = cdn + '.js';
      js.onload = draw;
      document.head.append(css, js);
    }
    return () => { gone = true; map?.remove(); };
  }, [points]);
  return <div ref={box} className="relative z-0 h-72 w-full bg-(--mist)" />;
}
