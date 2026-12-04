
"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

export type SelectedPlace = {
  name: string;
  formatted: string;
  lat: number;
  lon: number;
};

export type NearbyPlace = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lon: number;
  distance?: number;
  categories: string[];
};

type KenyaMapProps = {
  selectedPlace: SelectedPlace | null;
  nearbyPlaces?: NearbyPlace[];
  selectedNearbyPlace?: NearbyPlace | null;
  onNearbyPlaceSelect?: (place: NearbyPlace) => void;
};

const locations = [
  { name: "Nairobi", county: "Nairobi County", position: [-1.2864, 36.8172] as [number, number] },
  { name: "Mombasa", county: "Mombasa County", position: [-4.0435, 39.6682] as [number, number] },
  { name: "Kisumu", county: "Kisumu County", position: [-0.1022, 34.7617] as [number, number] },
  { name: "Nakuru", county: "Nakuru County", position: [-0.3031, 36.08] as [number, number] },
  { name: "Eldoret", county: "Uasin Gishu County", position: [0.5143, 35.2698] as [number, number] },
  { name: "Maasai Mara", county: "Narok County", position: [-1.4061, 35.0906] as [number, number] },
];

function MapContents({
  selectedPlace,
  nearbyPlaces,
  selectedNearbyPlace,
  onNearbyPlaceSelect,
}: {
  selectedPlace: SelectedPlace | null;
  nearbyPlaces: NearbyPlace[];
  selectedNearbyPlace: NearbyPlace | null;
  onNearbyPlaceSelect?: (place: NearbyPlace) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (map && map.getContainer()) {
        map.invalidateSize();
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (selectedNearbyPlace) {
      map.flyTo(
        [selectedNearbyPlace.lat, selectedNearbyPlace.lon],
        16,
        { duration: 1.5 }
      );
    } else if (selectedPlace) {
      map.flyTo(
        [selectedPlace.lat, selectedPlace.lon],
        13,
        { duration: 1.5 }
      );
    }
  }, [selectedPlace, selectedNearbyPlace, map]);

  return (
    <>
      {locations.map((location) => (
        <CircleMarker
          key={location.name}
          center={location.position}
          radius={8}
          pathOptions={{
            color: "#ffffff",
            fillColor: "#f97316",
            fillOpacity: 1,
            weight: 2,
          }}
        >
          <Popup>
            <strong>{location.name}</strong>
            <br />
            {location.county}
          </Popup>
        </CircleMarker>
      ))}

      {selectedPlace && (
        <CircleMarker
          center={[selectedPlace.lat, selectedPlace.lon]}
          radius={12}
          pathOptions={{
            color: "#ffffff",
            fillColor: "#16a34a",
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Popup>
            <strong>{selectedPlace.name}</strong>
            <br />
            {selectedPlace.formatted}
          </Popup>
        </CircleMarker>
      )}

      {nearbyPlaces.map((place) => {
        const isSelected = place.id === selectedNearbyPlace?.id;

        return (
          <CircleMarker
            key={place.id}
            center={[place.lat, place.lon]}
            radius={isSelected ? 12 : 8}
            eventHandlers={{
              click: () => onNearbyPlaceSelect?.(place),
            }}
            pathOptions={{
              color: "#ffffff",
              fillColor: isSelected ? "#dc2626" : "#2563eb",
              fillOpacity: 1,
              weight: isSelected ? 3 : 2,
            }}
          >
            <Popup>
              <strong>{place.name}</strong>
              <br />
              {place.address}
              {typeof place.distance === "number" && (
                <>
                  <br />
                  {(place.distance / 1000).toFixed(2)} km away
                </>
              )}
              <br />
              {isSelected
                ? "Selected place"
                : "Click to select this place"}
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}

export default function KenyaMap({
  selectedPlace,
  nearbyPlaces = [],
  selectedNearbyPlace = null,
  onNearbyPlaceSelect,
}: KenyaMapProps) {
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    setMapReady(true);

    return () => {
      setMapReady(false);
    };
  }, []);

  if (!mapReady) {
    return (
      <div className="flex h-[500px] items-center justify-center rounded-2xl bg-gray-100 text-gray-600">
        Preparing Kenya map...
      </div>
    );
  }

  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-2xl shadow-lg">
      <MapContainer
        key="kenya-explorer-map"
        center={[-0.8, 37.5]}
        zoom={6}
        scrollWheelZoom={true}
        preferCanvas={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapContents
          selectedPlace={selectedPlace}
          nearbyPlaces={nearbyPlaces}
          selectedNearbyPlace={selectedNearbyPlace}
          onNearbyPlaceSelect={onNearbyPlaceSelect}
        />
      </MapContainer>
    </div>
  );
}
