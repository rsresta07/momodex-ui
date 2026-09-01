'use me'
'use client';

import { useEffect, useState } from 'react';
import { MomoSpot } from '@/types';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

interface MapProps {
  spots: MomoSpot[];
  selectedSpotId?: string;
  onSelectSpot?: (spot: MomoSpot) => void;
  center?: [number, number];
  zoom?: number;
}

// Fix default marker icon issues in Leaflet Next.js
const customIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function MomoMap({ spots, selectedSpotId, onSelectSpot, center = [27.7033, 85.3122], zoom = 13 }: MapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full min-h-[400px] bg-slate-900 animate-pulse rounded-2xl flex items-center justify-center text-slate-400">
        🥟 Loading OpenStreetMap...
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} className="w-full h-full min-h-[400px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {spots.map((spot) => (
          <Marker
            key={spot.id}
            position={[spot.latitude, spot.longitude]}
            icon={customIcon}
            eventHandlers={{
              click: () => onSelectSpot && onSelectSpot(spot),
            }}
          >
            <Popup className="custom-popup">
              <div className="p-1 max-w-[220px]">
                <div className="font-bold text-slate-900 text-sm">{spot.name}</div>
                <div className="text-xs text-slate-500 mb-1">{spot.address}</div>
                <div className="flex items-center justify-between text-xs mt-2 bg-amber-50 p-1.5 rounded">
                  <span className="font-semibold text-amber-800">{spot.specialty_type || spot.momo_type}</span>
                  <span className="font-extrabold text-amber-600 bg-amber-200 px-1.5 py-0.5 rounded">
                    ★ {(spot.official_score || 0).toFixed(1)}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
