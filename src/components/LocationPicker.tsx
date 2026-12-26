'use client';

import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { pinIcon, TILE_ATTRIBUTION, TILE_URL } from '@/lib/map';

interface Props {
  latitude: number;
  longitude: number;
  onMove: (latitude: number, longitude: number) => void;
}

/** A map with one pin to drag. Load it with `ssr: false`. */
export default function LocationPicker({ latitude, longitude, onMove }: Props) {
  return (
    <div className="isolate h-64 rounded-2xl overflow-hidden border border-slate-800">
      <MapContainer center={[latitude, longitude]} zoom={16} className="w-full h-full">
        <TileLayer attribution={TILE_ATTRIBUTION} url={TILE_URL} />
        <Follow latitude={latitude} longitude={longitude} onMove={onMove} />
        <Marker
          position={[latitude, longitude]}
          icon={pinIcon}
          draggable
          alt="Location of the spot"
          eventHandlers={{
            dragend: (e) => {
              const { lat, lng } = e.target.getLatLng();
              onMove(lat, lng);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}

function Follow({ latitude, longitude, onMove }: Props) {
  const map = useMap();
  useMapEvents({ click: (e) => onMove(e.latlng.lat, e.latlng.lng) });
  useEffect(() => {
    map.panTo([latitude, longitude]);
  }, [map, latitude, longitude]);
  return null;
}
