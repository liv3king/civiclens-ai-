'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

const InnerMap = dynamic(
  () =>
    import('react-leaflet').then(async (mod) => {
      const L = await import('leaflet');
      const { MapContainer, TileLayer, Marker, useMapEvents, useMap } = mod;

      const customIcon = L.divIcon({
        className: 'custom-picker-pin',
        html: `
          <div class="relative flex items-center justify-center">
            <span class="absolute w-8 h-8 rounded-full bg-cyan-500/30 animate-ping"></span>
            <div class="w-6 h-6 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_15px_#00F0FF] flex items-center justify-center text-[10px] font-bold text-slate-950">
              📍
            </div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
        useMapEvents({
          click(e) {
            onSelect(e.latlng.lat, e.latlng.lng);
          },
        });
        return null;
      }

      function RecenterView({ coords }: { coords: [number, number] }) {
        const map = useMap();
        useEffect(() => {
          map.setView(coords, map.getZoom(), { animate: true });
        }, [coords, map]);
        return null;
      }

      return function LocationMapComponent({ lat, lng, onChange }: LocationPickerMapProps) {
        return (
          <MapContainer
            center={[lat, lng]}
            zoom={14}
            scrollWheelZoom={false}
            className="w-full h-full rounded-xl overflow-hidden z-0 dark-map-tiles"
          >
            {/* OpenStreetMap with zero watermarks & cyberpunk dark styling */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[lat, lng]} icon={customIcon} />
            <MapClickHandler onSelect={onChange} />
            <RecenterView coords={[lat, lng]} />
          </MapContainer>
        );
      };
    }),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-900/60 rounded-xl flex items-center justify-center border border-white/10 animate-pulse text-xs text-slate-400">
        Loading Satellite Positioning Grid...
      </div>
    ),
  }
);

export default function LocationPickerMap(props: LocationPickerMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full bg-slate-900/60 rounded-xl flex items-center justify-center border border-white/10 text-xs text-slate-400">
        Initializing Geospatial Canvas...
      </div>
    );
  }

  return <InnerMap {...props} />;
}
