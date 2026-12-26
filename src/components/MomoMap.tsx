'use client';

import { MomoSpot } from '@/types';
import { pinIcon, TILE_ATTRIBUTION, TILE_URL } from '@/lib/map';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

interface MapProps {
  spots: MomoSpot[];
  onSelectSpot?: (spot: MomoSpot) => void;
  center?: [number, number];
  zoom?: number;
}

export default function MomoMap({ spots, onSelectSpot, center = [27.7033, 85.3122], zoom = 13 }: MapProps) {
  return (
    <div className="w-full h-full min-h-[400px] isolate rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} className="w-full h-full min-h-[400px]">
        <TileLayer
          attribution={TILE_ATTRIBUTION}
          url={TILE_URL}
        />
        {spots.map((spot) => (
          <Marker
            key={spot.id}
            position={[spot.latitude, spot.longitude]}
            icon={pinIcon}
            eventHandlers={{
              click: () => onSelectSpot && onSelectSpot(spot),
            }}
          >
            <Popup className="custom-popup">
              <div className="p-1 max-w-[220px]">
                <div className="font-bold text-slate-900 text-sm">{spot.name}</div>
                <div className="text-xs text-slate-500 mb-1">{spot.address}</div>
                <div className="flex items-center justify-between text-xs mt-2 bg-amber-50 p-1.5 rounded">
                  <span className="font-semibold text-amber-800">{spot.specialty_type || spot.momo_types.join(', ')}</span>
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
