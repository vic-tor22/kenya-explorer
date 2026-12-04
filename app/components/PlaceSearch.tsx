"use client";

import { useState } from "react";
import type { SelectedPlace } from "./KenyaMap";

type Place = SelectedPlace & {
  result_type: string;
  place_id: string;
};

type PlaceSearchProps = {
  onSelect: (place: SelectedPlace) => void;
};

export default function PlaceSearch({ onSelect }: PlaceSearchProps) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");

  async function searchPlaces(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (query.trim().length < 2) {
      setError("Enter at least two characters.");
      return;
    }

    setLoading(true);
    setError("");
    setPlaces([]);
    setSelectedId("");

    try {
      const response = await fetch(
        `/api/places?q=${encodeURIComponent(query.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to search for places.");
      }

      setPlaces(data.results || []);

      if (!data.results?.length) {
        setError("No places found. Try another search.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectPlace(place: Place) {
    setSelectedId(place.place_id);
    onSelect({
      name: place.name,
      formatted: place.formatted,
      lat: place.lat,
      lon: place.lon,
    });
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-lg md:p-10">
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-bold uppercase tracking-widest text-green-700">
          Discover places
        </p>

        <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
          Find Places Across Kenya
        </h2>

        <p className="mt-4 text-gray-500">
          Search for towns, cities and interesting locations across Kenya.
          Select a result to view it on the interactive map.
        </p>

        <form
          onSubmit={searchPlaces}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Nairobi, Mombasa or Kisumu..."
            className="min-w-0 flex-1 rounded-xl border border-gray-300 px-5 py-4 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-green-800 px-8 py-4 font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search Places"}
          </button>
        </form>
      </div>

      {error && (
        <p className="mt-6 text-center text-sm text-orange-700">
          {error}
        </p>
      )}

      {places.length > 0 && (
        <div className="mt-10">
          <h3 className="mb-5 text-xl font-bold">
            Search Results ({places.length})
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            {places.map((place) => (
              <button
                type="button"
                key={place.place_id}
                onClick={() => selectPlace(place)}
                className={`w-full rounded-xl border p-5 text-left transition hover:shadow-md ${
                  selectedId === place.place_id
                    ? "border-green-700 bg-green-50"
                    : "border-gray-200 hover:border-green-600"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📍</span>

                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900">
                      {place.name}
                    </h4>

                    <p className="mt-1 text-sm text-gray-500">
                      {place.formatted}
                    </p>

                    <p className="mt-3 text-xs text-green-700">
                      {place.result_type}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      Coordinates: {place.lat.toFixed(5)},{" "}
                      {place.lon.toFixed(5)}
                    </p>

                    <p className="mt-3 text-sm font-bold text-green-800">
                      {selectedId === place.place_id
                        ? "Selected on map ✓"
                        : "View on map →"}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}