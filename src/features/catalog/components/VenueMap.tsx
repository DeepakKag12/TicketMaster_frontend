import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, MapPin } from 'lucide-react';

interface VenueMapProps {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  heightClassName?: string;
}

/**
 * Renders an interactive OpenStreetMap Leaflet embed with a custom SVG divIcon pin
 * so marker icons never depend on bundled image assets.
 */
export function VenueMap({
  name,
  address,
  latitude,
  longitude,
  heightClassName = 'h-60',
}: VenueMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      scrollWheelZoom: false,
      attributionControl: true,
    }).setView([latitude, longitude], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'showpass-map-pin',
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#4f46e5;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.35);"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const popupContent = document.createElement('div');
    const titleEl = document.createElement('strong');
    titleEl.textContent = name;
    const br = document.createElement('br');
    const addressEl = document.createTextNode(address);
    popupContent.append(titleEl, br, addressEl);

    L.marker([latitude, longitude], { icon: pinIcon }).addTo(map).bindPopup(popupContent);

    return () => {
      map.remove();
    };
  }, [name, address, latitude, longitude]);

  const osmUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`;

  return (
    <div className="overflow-hidden rounded-card border bg-surface">
      <div
        ref={containerRef}
        className={`w-full bg-surface-muted ${heightClassName}`}
        aria-label={`Map showing location of ${name}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="line-clamp-1">{address}</span>
        </span>
        <a
          href={osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          Directions
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
