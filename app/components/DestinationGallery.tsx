
"use client";

import { useEffect, useState } from "react";
import type { SelectedPlace } from "./KenyaMap";

type DestinationGalleryProps = {
  selectedPlace: SelectedPlace | null;
};

type GalleryImage = {
  id: number;
  title: string;
  imageUrl: string;
  pageUrl: string;
};

export default function DestinationGallery({
  selectedPlace,
}: DestinationGalleryProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState<number[]>([]);

  useEffect(() => {
    if (!selectedPlace) {
      setImages([]);
      setError("");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchImages() {
      setLoading(true);
      setError("");
      setImages([]);
      setFailedImages([]);

      try {
        const response = await fetch(
          `/api/gallery?q=${encodeURIComponent(selectedPlace!.name)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Could not load destination photos."
          );
        }

        if (!active) return;

        const validImages = (data.images || []).filter(
          (image: GalleryImage) =>
            image.imageUrl &&
            image.imageUrl.startsWith("https://")
        );

        setImages(validImages);

        if (validImages.length === 0) {
          setError("No photos were found for this destination.");
        }
      } catch (err) {
        if (
          active &&
          err instanceof Error &&
          err.name !== "AbortError"
        ) {
          setError(err.message || "Unable to load photos.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchImages();

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedPlace?.name]);

  if (!selectedPlace) {
    return null;
  }

  const visibleImages = images.filter(
    (image) => !failedImages.includes(image.id)
  );

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="mb-5">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-400">
          Explore in pictures
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white">
          {selectedPlace.name} Photo Gallery
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Discover photos of this destination from Wikimedia Commons.
        </p>
      </div>

      {loading && (
        <div className="py-10 text-center text-gray-400">
          Loading destination photos...
        </div>
      )}

      {error && !loading && (
        <div className="py-8 text-center text-gray-400">
          {error}
        </div>
      )}

      {!loading && visibleImages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleImages.map((image) => (
            <a
              key={image.id}
              href={image.pageUrl || image.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group overflow-hidden rounded-xl border border-white/10 bg-black/20"
            >
              <div className="h-52 overflow-hidden bg-gray-800">
                <img
                  src={image.imageUrl}
                  alt={image.title}
                  loading="lazy"
                  onError={() =>
                    setFailedImages((previous) =>
                      previous.includes(image.id)
                        ? previous
                        : [...previous, image.id]
                    )
                  }
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-3">
                <p className="line-clamp-2 text-sm text-gray-300">
                  {image.title}
                </p>

                <p className="mt-2 text-xs text-emerald-400">
                  View image source ↗
                </p>
              </div>
            </a>
          ))}
        </div>
      )}

      {!loading && images.length > 0 && visibleImages.length === 0 && (
        <p className="py-8 text-center text-gray-400">
          The photos could not be displayed. Please try another destination.
        </p>
      )}

      <p className="mt-5 text-xs text-gray-500">
        Images are provided by Wikimedia Commons. Please check each
        image's source page for its licence and attribution requirements.
      </p>
    </section>
  );
}
