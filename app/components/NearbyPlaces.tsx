
"use client";

import { useState } from "react";
import type { SelectedPlace, NearbyPlace } from "./KenyaMap";

type NearbyPlacesProps = {
  selectedPlace: SelectedPlace | null;
  onNearbyPlaceSelect: (place: NearbyPlace) => void;
  onPlacesFound: (places: NearbyPlace[]) => void;
};

const categories = [
  { id: "restaurants", label: "Restaurants", icon: "🍽️" },
  { id: "hotels", label: "Hotels", icon: "🏨" },
  { id: "attractions", label: "Tourist Attractions", icon: "🏞️" },
  { id: "hospitals", label: "Hospitals", icon: "🏥" },
  { id: "shopping", label: "Shopping Centres", icon: "🛍️" },
];

export default function NearbyPlaces({
  selectedPlace,
  onNearbyPlaceSelect,
  onPlacesFound,
}: NearbyPlacesProps) {
  const [category, setCategory] = useState("");
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchNearby(selectedCategory: string) {
    if (!selectedPlace) {
      setError("Search for and select a location first.");
      return;
    }

    setCategory(selectedCategory);
    setLoading(true);
    setError("");
    setPlaces([]);
    onPlacesFound([]);

    try {
      const params = new URLSearchParams({
        lat: String(selectedPlace.lat),
        lon: String(selectedPlace.lon),
        category: selectedCategory,
      });

      const response = await fetch(`/api/nearby?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to find nearby places.");
      }

      const results: NearbyPlace[] = data.places || [];

      setPlaces(results);
      onPlacesFound(results);

      if (results.length === 0) {
        setError(
          "No places found in this area. Try another category or location."
        );
      }
    } catch (err) {
      setPlaces([]);
      onPlacesFound([]);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="w-full rounded-2xl bg-white p-5 shadow-lg md:p-7">
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900">
          Discover Nearby Places
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Find restaurants, hotels, hospitals, attractions and shopping
          centres around your selected location.
        </p>

        {selectedPlace && (
          <p className="mt-2 text-sm font-medium text-green-700">
            Searching around: {selectedPlace.name}
          </p>
        )}
      </div>

      {!selectedPlace && (
        <p className="mb-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
          Search for a location above and select it before discovering nearby
          places.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => searchNearby(item.id)}
            disabled={!selectedPlace || loading}
            className={`rounded-xl border p-4 text-center transition ${
              category === item.id
                ? "border-green-600 bg-green-50 text-green-800"
                : "border-gray-200 bg-gray-50 text-gray-800 hover:border-green-500 hover:bg-green-50"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <span className="mb-2 block text-2xl">{item.icon}</span>
            <span className="text-sm font-semibold">{item.label}</span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-8 text-center text-gray-600">
          Searching for nearby places...
        </div>
      )}

      {error && !loading && (
        <p className="mt-5 rounded-lg bg-gray-100 p-4 text-sm text-gray-700">
          {error}
        </p>
      )}

      {places.length > 0 && !loading && (
        <div className="mt-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              Nearby Results
            </h3>

            <span className="text-sm text-gray-500">
              {places.length} places found
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {places.map((place) => (
              <div
                key={place.id}
                className="rounded-xl border border-gray-200 p-4 transition hover:border-green-500"
              >
                <h4 className="font-bold text-gray-900">
                  {place.name}
                </h4>

                <p className="mt-2 text-sm text-gray-600">
                  {place.address}
                </p>

                {typeof place.distance === "number" && (
                  <p className="mt-2 text-xs font-medium text-green-700">
                    Approximately {(place.distance / 1000).toFixed(2)} km away
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => onNearbyPlaceSelect(place)}
                  className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  View on Map
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
