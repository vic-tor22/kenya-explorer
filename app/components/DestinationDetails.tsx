
"use client";

import { useEffect, useState } from "react";
import type { SelectedPlace } from "./KenyaMap";

type DestinationDetailsProps = {
  selectedPlace: SelectedPlace | null;
};

type WikiSummary = {
  title: string;
  description?: string;
  extract: string;
  thumbnail?: {
    source: string;
  };
  content_urls?: {
    desktop?: {
      page: string;
    };
  };
  type?: string;
};

const destinationGuides: Record<
  string,
  { attractions: string[]; bestTime: string }
> = {
  nairobi: {
    attractions: [
      "Nairobi National Park",
      "Giraffe Centre",
      "Nairobi National Museum",
      "Karura Forest",
    ],
    bestTime: "January–March and July–October are generally drier periods.",
  },
  mombasa: {
    attractions: [
      "Fort Jesus",
      "Mombasa Old Town",
      "Nyali Beach",
      "Mombasa Marine National Park",
    ],
    bestTime: "December–March and July–October are generally drier periods.",
  },
  kisumu: {
    attractions: [
      "Kisumu Impala Sanctuary",
      "Kisumu Museum",
      "Dunga Beach",
      "Kit Mikayi",
    ],
    bestTime: "January–March and June–August are often suitable for visiting.",
  },
  nakuru: {
    attractions: [
      "Lake Nakuru National Park",
      "Menengai Crater",
      "Hyrax Hill Museum",
      "Makalia Falls",
    ],
    bestTime: "January–March and June–September are generally good periods.",
  },
  eldoret: {
    attractions: [
      "Chepkiit Waterfall",
      "Eldoret Nature and Culture Centre",
      "Kesses Dam",
      "Poa Place",
    ],
    bestTime: "June–September is generally a drier period.",
  },
  "maasai mara": {
    attractions: [
      "Maasai Mara National Reserve",
      "Mara River",
      "Mara Triangle",
      "Maasai Mara conservancies",
    ],
    bestTime:
      "July–October is a popular period for wildlife viewing and the annual migration.",
  },
  "diani beach": {
    attractions: [
      "Diani Beach",
      "Kongo Mosque",
      "Kisite-Mpunguti Marine Park",
      "Colobus Conservation",
    ],
    bestTime: "December–March and July–October are generally drier periods.",
  },
  "mount kenya": {
    attractions: [
      "Mount Kenya National Park",
      "Nanyuki",
      "Mount Kenya Wildlife Conservancy",
      "Lake Alice",
    ],
    bestTime:
      "January–February and August–September are generally popular hiking periods.",
  },
  "lake nakuru": {
    attractions: [
      "Lake Nakuru National Park",
      "Baboon Cliff",
      "Makalia Falls",
      "Menengai Crater",
    ],
    bestTime: "January–March and June–September are generally good periods.",
  },
  watamu: {
    attractions: [
      "Watamu Marine National Park",
      "Mida Creek",
      "Gede Ruins",
      "Arabuko Sokoke Forest",
    ],
    bestTime: "July–October and January–March are generally drier periods.",
  },
};

export default function DestinationDetails({
  selectedPlace,
}: DestinationDetailsProps) {
  const [details, setDetails] = useState<WikiSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedPlace) {
      setDetails(null);
      return;
    }

    const controller = new AbortController();

    async function fetchDetails() {
      setLoading(true);
      setError("");
      setDetails(null);

      try {
        const title = encodeURIComponent(
          selectedPlace!.name.replaceAll(" ", "_")
        );

        const response = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Destination information is unavailable.");
        }

        const data: WikiSummary = await response.json();

        if (data.type === "disambiguation" || !data.extract) {
          throw new Error("No suitable destination description was found.");
        }

        setDetails(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load destination information."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDetails();

    return () => controller.abort();
  }, [selectedPlace]);

  if (!selectedPlace) {
    return (
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">
          Destination Details
        </h2>
        <p className="mt-2 text-gray-600">
          Search for and select a destination to explore its details.
        </p>
      </section>
    );
  }

  const guide = destinationGuides[selectedPlace.name.toLowerCase()];

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          Explore Kenya
        </p>
        <h2 className="mt-1 text-2xl font-bold text-gray-900">
          {selectedPlace.name}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {selectedPlace.formatted}
        </p>
      </div>

      {loading && (
        <p className="py-6 text-gray-600">
          Loading destination information...
        </p>
      )}

      {error && (
        <p className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
          {error}
        </p>
      )}

      {details && (
        <div className="space-y-5">
          {details.thumbnail?.source && (
            <img
              src={details.thumbnail.source}
              alt={details.title}
              className="h-56 w-full rounded-xl object-cover"
            />
          )}

          <div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              About this destination
            </h3>

            {details.description && (
              <p className="mb-2 text-sm font-medium text-blue-700">
                {details.description}
              </p>
            )}

            <p className="leading-7 text-gray-700">
              {details.extract}
            </p>

            {details.content_urls?.desktop?.page && (
              <a
                href={details.content_urls.desktop.page}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
              >
                Read more on Wikipedia →
              </a>
            )}
          </div>
        </div>
      )}

      {guide && (
        <>
          <div className="border-t border-gray-200 pt-5">
            <h3 className="mb-3 text-lg font-semibold text-gray-900">
              Popular Attractions
            </h3>

            <ul className="space-y-2">
              {guide.attractions.map((attraction) => (
                <li
                  key={attraction}
                  className="flex items-start gap-2 text-gray-700"
                >
                  <span className="text-blue-600">📍</span>
                  {attraction}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <h3 className="font-semibold text-gray-900">
              Best Time to Visit
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-700">
              {guide.bestTime}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
