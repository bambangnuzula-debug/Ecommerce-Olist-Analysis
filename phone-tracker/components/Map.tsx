"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Contact } from "@/types/contact";

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapProps {
  contacts: Contact[];
  onMapClick?: (lat: number, lng: number) => void;
  selectedContact?: Contact | null;
  center?: [number, number];
}

function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function Map({ contacts, onMapClick, selectedContact, center }: MapProps) {
  const [mounted, setMounted] = useState(false);
  const defaultCenter: [number, number] = center || [-6.2088, 106.8456]; // Jakarta

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center">
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <MapContainer
      center={selectedContact ? [selectedContact.location.lat, selectedContact.location.lng] : defaultCenter}
      zoom={13}
      className="w-full h-full z-0"
      key={selectedContact?.id || "default"}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onMapClick={onMapClick} />
      {contacts.map((contact) => (
        <Marker
          key={contact.id}
          position={[contact.location.lat, contact.location.lng]}
        >
          <Popup>
            <div className="p-2">
              <h3 className="font-bold text-lg">{contact.name}</h3>
              <p className="text-sm text-gray-600">{contact.phone}</p>
              {contact.address && (
                <p className="text-xs text-gray-500 mt-1">{contact.address}</p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
