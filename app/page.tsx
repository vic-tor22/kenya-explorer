
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import PlaceSearch from "./components/PlaceSearch";
import WeatherCard from "./components/WeatherCard";
import NearbyPlaces from "./components/NearbyPlaces";
import DestinationDetails from "./components/DestinationDetails";
import DestinationGallery from "./components/DestinationGallery";
import TravelRecommendations from "./components/TravelRecommendations";
import TravelPlanner from "./components/TravelPlanner";
import AccountNav from "./components/AccountNav";
import PushNotifications from "./components/PushNotifications";
import type {
  SelectedPlace,
  NearbyPlace,
} from "./components/KenyaMap";

const KenyaMap = dynamic(
  () => import("./components/KenyaMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[500px] items-center justify-center rounded-2xl bg-gray-100 text-gray-600">
        Loading Kenya map...
      </div>
    ),
  }
);

const destinations = [
  {
    name: "Maasai Mara",
    county: "Narok County",
    category: "Wildlife & Safari",
    lat: -1.4931,
    lon: 35.1439,
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=900",
  },
  {
    name: "Diani Beach",
    county: "Kwale County",
    category: "Beach & Relaxation",
    lat: -4.2781,
    lon: 39.5942,
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=900",
  },
  {
    name: "Mount Kenya",
    county: "Central Kenya",
    category: "Adventure",
    lat: -0.1521,
    lon: 37.3084,
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900",
  },
  {
    name: "Nairobi",
    county: "Nairobi County",
    category: "City & Culture",
    lat: -1.2864,
    lon: 36.8172,
    image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=900",
  },
  {
    name: "Lake Nakuru",
    county: "Nakuru County",
    category: "Nature & Wildlife",
    lat: -0.3031,
    lon: 36.08,
    image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900",
  },
  {
    name: "Watamu",
    county: "Kilifi County",
    category: "Coastal Escape",
    lat: -3.353,
    lon: 40.018,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");

  const [selectedPlace, setSelectedPlace] =
    useState<SelectedPlace | null>(null);

  const [nearbyPlaces, setNearbyPlaces] =
    useState<NearbyPlace[]>([]);

  const [selectedNearbyPlace, setSelectedNearbyPlace] =
    useState<NearbyPlace | null>(null);

  const filteredDestinations = destinations.filter((place) =>
    `${place.name} ${place.county} ${place.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function handlePlaceSelect(place: SelectedPlace) {
    setSelectedPlace(place);
    setNearbyPlaces([]);
    setSelectedNearbyPlace(null);
  }

  function handleDestinationSelect(
    place: (typeof destinations)[number]
  ) {
    const destination: SelectedPlace = {
      name: place.name,
      formatted: `${place.county}, Kenya`,
      lat: place.lat,
      lon: place.lon,
    };

    setSelectedPlace(destination);
    setNearbyPlaces([]);
    setSelectedNearbyPlace(null);

    setTimeout(() => {
      document.getElementById("map")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  }

  function handleNearbyPlaceSelect(place: NearbyPlace) {
    setSelectedNearbyPlace(place);
  }

  function clearSelection() {
    setSelectedPlace(null);
    setNearbyPlaces([]);
    setSelectedNearbyPlace(null);
  }

  function clearNearbySelection() {
    setSelectedNearbyPlace(null);
  }

  return (
    <main className="min-h-screen bg-[#f8faf9] text-gray-900">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a
            href="#home"
            className="text-2xl font-extrabold tracking-tight text-green-800"
          >
            Kenya<span className="text-orange-500">Explorer.</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="text-green-800">Home</a>
            <a href="#destinations" className="hover:text-green-700">Destinations</a>
            <a href="#location-search" className="hover:text-green-700">Explore</a>
            <a href="#map" className="hover:text-green-700">Map</a>
            <a href="#travel-planner" className="hover:text-green-700">Travel Planner</a>
            <a href="#about" className="hover:text-green-700">About</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <AccountNav />
            <a
              href="#location-search"
              className="hidden rounded-full bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900 sm:inline-flex"
            >
              Start Exploring
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="relative flex min-h-[570px] items-center overflow-hidden bg-gray-900"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,0.78), rgba(0,0,0,0.25)), url('https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1800')",
          }}
        />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
          <div className="max-w-3xl">
            <span className="mb-6 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm text-white backdrop-blur">
              Discover the beauty of Kenya
            </span>

            <h1 className="text-5xl font-extrabold leading-tight text-white md:text-7xl">
              Your next adventure
              <span className="block text-orange-400">
                starts in Kenya.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-200">
              Discover amazing destinations, explore beautiful landscapes,
              check destination weather and find your next adventure
              across Kenya.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#destinations"
                className="rounded-full bg-orange-500 px-8 py-4 font-bold text-white transition hover:bg-orange-600"
              >
                Explore Destinations →
              </a>

              <a
                href="#location-search"
                className="rounded-full border border-white/60 px-8 py-4 font-bold text-white transition hover:bg-white hover:text-gray-900"
              >
                Find a Location
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Explore Kenya
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Everything you need to explore.
            </h2>
          </div>

          <p className="leading-8 text-gray-600 md:col-span-2">
            From beautiful coastal beaches to breathtaking wildlife
            destinations and magnificent mountains, Kenya has something
            for everyone. Kenya Explorer brings location discovery,
            interactive maps and weather updates together in one place.
          </p>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" className="mx-auto max-w-7xl px-6 py-12">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Discover amazing places
          </p>
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Popular Destinations
          </h2>
          <p className="mt-3 text-gray-500">
            Select a destination to explore its details and location.
          </p>
        </div>

        <div className="mt-9 max-w-xl">
          <input
            type="text"
            placeholder="Search destinations, counties or activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-6 py-4 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDestinations.map((place) => (
            <article
              key={place.name}
              className={`group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${
                selectedPlace?.name === place.name ? "ring-2 ring-green-700" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => handleDestinationSelect(place)}
                className="block w-full text-left"
                aria-label={`Explore ${place.name}`}
              >
                <div className="relative h-60 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.image}
                    alt={place.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                  <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-green-800">
                    {place.category}
                  </span>
                </div>

                <div className="p-6">
                  <p className="text-sm text-gray-500">{place.county}</p>
                  <h3 className="mt-2 text-xl font-bold">{place.name}</h3>
                  <span className="mt-5 inline-block font-semibold text-green-800 transition group-hover:text-orange-600">
                    {selectedPlace?.name === place.name
                      ? "Currently selected ✓"
                      : "Explore this destination →"}
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <p className="mt-10 text-center text-gray-500">
            No destinations found. Try another search.
          </p>
        )}
      </section>

      {/* LOCATION SEARCH */}
      <section id="location-search" className="scroll-mt-24 bg-green-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="font-bold uppercase tracking-widest text-green-700">
              Discover places
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              Find Any Location in Kenya
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Search for a town, destination or other location in Kenya.
              Select a result to see it on the map and check its weather.
            </p>
          </div>

          <div className="mx-auto max-w-3xl rounded-3xl bg-white p-5 shadow-lg md:p-8">
            <PlaceSearch onSelect={handlePlaceSelect} />
          </div>
        </div>
      </section>

      {/* MAP AND WEATHER */}
      <section id="map" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20">
        <div className="mb-10 text-center">
          <p className="font-bold uppercase tracking-widest text-green-700">
            Explore geographically
          </p>
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Interactive Kenya Map
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-500">
            Explore different towns and destinations across Kenya.
            Select a location using the search above or choose a
            destination card.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-lg md:p-5">
          <KenyaMap
            selectedPlace={selectedPlace}
            nearbyPlaces={nearbyPlaces}
            selectedNearbyPlace={selectedNearbyPlace}
            onNearbyPlaceSelect={handleNearbyPlaceSelect}
          />
        </div>

        {selectedPlace && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 p-6">
            <div>
              <p className="text-sm font-semibold text-green-700">
                SELECTED DESTINATION
              </p>
              <h3 className="mt-2 text-xl font-bold text-gray-900">
                {selectedPlace.name}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {selectedPlace.formatted}
              </p>
            </div>

            <button
              type="button"
              onClick={clearSelection}
              className="rounded-full border border-green-700 px-5 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-800 hover:text-white"
            >
              Clear Selection
            </button>
          </div>
        )}

        {selectedPlace && (
          <div className="mt-8">
            <DestinationDetails selectedPlace={selectedPlace} />
          </div>
        )}

        {selectedPlace && (
          <div className="mt-8">
            <DestinationGallery selectedPlace={selectedPlace} />
          </div>
        )}

        {selectedPlace && (
          <div className="mt-8">
            <TravelRecommendations selectedPlace={selectedPlace} />
          </div>
        )}

        {selectedNearbyPlace && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-red-700">
                  Selected Nearby Place
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-gray-900">
                  {selectedNearbyPlace.name}
                </h3>
                <p className="mt-3 text-gray-700">
                  <span className="font-semibold">Address:</span>{" "}
                  {selectedNearbyPlace.address || "Address not available"}
                </p>
                <p className="mt-2 text-gray-700">
                  <span className="font-semibold">Category:</span>{" "}
                  {selectedNearbyPlace.categories?.length
                    ? selectedNearbyPlace.categories.join(", ")
                    : "Not specified"}
                </p>
                <p className="mt-2 text-gray-700">
                  <span className="font-semibold">Distance:</span>{" "}
                  {typeof selectedNearbyPlace.distance === "number"
                    ? `${(selectedNearbyPlace.distance / 1000).toFixed(2)} km`
                    : "Not available"}
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Coordinates: {selectedNearbyPlace.lat.toFixed(5)},{" "}
                  {selectedNearbyPlace.lon.toFixed(5)}
                </p>
              </div>

              <button
                type="button"
                onClick={clearNearbySelection}
                className="rounded-full border border-red-700 px-5 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-700 hover:text-white"
              >
                Close Details
              </button>
            </div>
          </div>
        )}

        <div className="mt-8">
          <WeatherCard selectedPlace={selectedPlace} />
        </div>

        <div className="mt-10">
          <NearbyPlaces
            selectedPlace={selectedPlace}
            onNearbyPlaceSelect={handleNearbyPlaceSelect}
            onPlacesFound={setNearbyPlaces}
          />
        </div>
      </section>

      {/* TRAVEL PLANNER */}
      <section
        id="travel-planner"
        className="scroll-mt-24 mx-auto max-w-7xl px-6 py-16"
      >
        <TravelPlanner selectedPlace={selectedPlace} />
      </section>

      {/* PUSH NOTIFICATIONS */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <PushNotifications />
      </section>

      {/* FEATURES */}
      <section className="bg-green-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl">
            <p className="font-bold uppercase tracking-widest text-orange-400">
              Explore smarter
            </p>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Your travel companion across Kenya.
            </h2>
            <p className="mt-5 leading-8 text-gray-300">
              Useful travel information and interactive tools to help
              you discover Kenya.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: "📍",
                title: "Interactive Maps",
                description: "Explore locations, towns and attractions across Kenya.",
              },
              {
                icon: "🌤️",
                title: "Weather Updates",
                description: "Check weather conditions and forecasts for different destinations.",
              },
              {
                icon: "🧭",
                title: "Location Discovery",
                description: "Find interesting places and travel destinations.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-8 transition hover:bg-white/10"
              >
                <span className="text-4xl">{feature.icon}</span>
                <h3 className="mt-6 text-xl font-bold">{feature.title}</h3>
                <p className="mt-4 leading-7 text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-bold uppercase tracking-widest text-green-700">
            About Kenya Explorer
          </p>
          <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
            Experience More of Kenya.
          </h2>
          <p className="mt-6 leading-8 text-gray-600">
            Kenya Explorer is a travel and location discovery platform
            designed to make exploring Kenya easier. Our goal is to bring
            maps, weather information and destination discovery into
            one convenient platform.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-950 px-6 py-10 text-center text-gray-400">
        <p className="text-xl font-extrabold text-white">
          Kenya<span className="text-orange-500">Explorer.</span>
        </p>
        <p className="mt-4 text-sm">
          Discover Kenya. Explore More. Travel Smarter.
        </p>
        <p className="mt-6 text-xs">
          © 2026 Kenya Explorer. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
