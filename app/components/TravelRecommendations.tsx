
"use client";

import type { SelectedPlace } from "./KenyaMap";

type TravelRecommendationsProps = {
  selectedPlace: SelectedPlace | null;
};

type Recommendation = {
  name: string;
  category: string;
  description: string;
  icon: string;
};

const destinationRecommendations: Record<string, Recommendation[]> = {
  "maasai mara": [
    {
      name: "Maasai Mara National Reserve",
      category: "Wildlife Safari",
      description:
        "Explore the famous savannah landscape and enjoy guided wildlife viewing.",
      icon: "🦁",
    },
    {
      name: "Mara River",
      category: "Nature",
      description:
        "Discover the river ecosystem and its wildlife with an experienced guide.",
      icon: "🌊",
    },
    {
      name: "Maasai Cultural Experiences",
      category: "Culture",
      description:
        "Learn about Maasai traditions through respectful, community-led cultural visits.",
      icon: "🏕️",
    },
  ],

  "diani beach": [
    {
      name: "Diani Beach",
      category: "Beach",
      description:
        "Enjoy the beautiful coastline, white sand and Indian Ocean scenery.",
      icon: "🏖️",
    },
    {
      name: "Kisite-Mpunguti Marine Park",
      category: "Marine Adventure",
      description:
        "Discover coral reefs and marine life through guided boat excursions.",
      icon: "🐠",
    },
    {
      name: "Colobus Conservation",
      category: "Wildlife",
      description:
        "Learn about local primate conservation and the protection of coastal forests.",
      icon: "🐒",
    },
  ],

  "mount kenya": [
    {
      name: "Mount Kenya National Park",
      category: "Nature",
      description:
        "Explore the mountain landscapes, forests and remarkable natural scenery.",
      icon: "🏔️",
    },
    {
      name: "Nanyuki",
      category: "Town Exploration",
      description:
        "Discover this popular town at the foothills of Mount Kenya.",
      icon: "🏘️",
    },
    {
      name: "Chogoria Route",
      category: "Mountain Scenery",
      description:
        "Discover one of the mountain's scenic approach routes with an approved guide.",
      icon: "🥾",
    },
  ],

  "nairobi": [
    {
      name: "Nairobi National Park",
      category: "Wildlife",
      description:
        "Experience wildlife viewing against the backdrop of Nairobi's skyline.",
      icon: "🦒",
    },
    {
      name: "Giraffe Centre",
      category: "Conservation",
      description:
        "Learn about giraffe conservation and the protection of endangered species.",
      icon: "🦒",
    },
    {
      name: "Karen Blixen Museum",
      category: "History & Culture",
      description:
        "Explore the historic home and learn about its place in Kenyan history.",
      icon: "🏛️",
    },
  ],

  "lake nakuru": [
    {
      name: "Lake Nakuru National Park",
      category: "Wildlife",
      description:
        "Explore the park's wildlife, beautiful landscapes and lake viewpoints.",
      icon: "🦩",
    },
    {
      name: "Baboon Cliff",
      category: "Scenic Viewpoint",
      description:
        "Enjoy panoramic views overlooking Lake Nakuru and the surrounding park.",
      icon: "🌄",
    },
    {
      name: "Makalia Falls",
      category: "Nature",
      description:
        "Discover a scenic waterfall within Lake Nakuru National Park.",
      icon: "💧",
    },
  ],

  "watamu": [
    {
      name: "Watamu Marine National Park",
      category: "Marine Adventure",
      description:
        "Discover coral reefs, coastal waters and marine biodiversity.",
      icon: "🐢",
    },
    {
      name: "Mida Creek",
      category: "Nature",
      description:
        "Explore mangrove forests and enjoy the peaceful coastal environment.",
      icon: "🌿",
    },
    {
      name: "Gede Ruins",
      category: "History",
      description:
        "Visit the remains of a historic Swahili settlement surrounded by forest.",
      icon: "🏛️",
    },
  ],

  "mombasa": [
    {
      name: "Fort Jesus",
      category: "History",
      description:
        "Discover the historic fort and its role in the coastal history of Kenya.",
      icon: "🏰",
    },
    {
      name: "Mombasa Old Town",
      category: "Culture",
      description:
        "Explore narrow streets, historic architecture and Swahili heritage.",
      icon: "🏘️",
    },
    {
      name: "Haller Park",
      category: "Nature & Wildlife",
      description:
        "Discover a restored nature sanctuary with wildlife and walking trails.",
      icon: "🦛",
    },
  ],

  "kisumu": [
    {
      name: "Kisumu Impala Sanctuary",
      category: "Wildlife",
      description:
        "Discover wildlife and enjoy views along the shores of Lake Victoria.",
      icon: "🦌",
    },
    {
      name: "Dunga Beach",
      category: "Lake Experience",
      description:
        "Experience lakeside scenery and learn about the local fishing community.",
      icon: "🚤",
    },
    {
      name: "Kit Mikayi",
      category: "Culture & Nature",
      description:
        "Visit the famous rock formation and learn about its cultural significance.",
      icon: "🪨",
    },
  ],

  "nakuru": [
    {
      name: "Menengai Crater",
      category: "Nature",
      description:
        "Discover the impressive volcanic landscape and surrounding viewpoints.",
      icon: "🌋",
    },
    {
      name: "Hyrax Hill Museum",
      category: "History",
      description:
        "Learn about archaeological discoveries and the history of the region.",
      icon: "🏛️",
    },
    {
      name: "Lord Egerton Castle",
      category: "Heritage",
      description:
        "Explore a historic castle and its distinctive architecture.",
      icon: "🏰",
    },
  ],

  "eldoret": [
    {
      name: "Iten",
      category: "Adventure & Culture",
      description:
        "Discover the famous highland town known for its running culture and scenery.",
      icon: "🏃",
    },
    {
      name: "Kesses Dam",
      category: "Nature",
      description:
        "Enjoy a peaceful outdoor setting and scenic surroundings.",
      icon: "🌳",
    },
    {
      name: "Poa Place",
      category: "Leisure",
      description:
        "Explore a popular recreational and family entertainment destination.",
      icon: "🎡",
    },
  ],
};

export default function TravelRecommendations({
  selectedPlace,
}: TravelRecommendationsProps) {
  if (!selectedPlace) {
    return null;
  }

  const recommendations =
    destinationRecommendations[
      selectedPlace.name.toLowerCase().trim()
    ] || [];

  return (
    <section className="mt-8 rounded-3xl border border-green-100 bg-white p-6 shadow-sm md:p-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-green-700">
          Discover more
        </p>

        <h2 className="mt-3 text-2xl font-extrabold text-gray-900 md:text-3xl">
          Travel Recommendations
        </h2>

        <p className="mt-3 text-gray-600">
          Places to visit and activities to explore around{" "}
          <span className="font-bold text-green-800">
            {selectedPlace.name}
          </span>.
        </p>
      </div>

      {recommendations.length > 0 ? (
        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((item) => (
            <article
              key={item.name}
              className="rounded-2xl border border-gray-100 bg-gray-50 p-6 transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
                {item.icon}
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-green-700">
                {item.category}
              </p>

              <h3 className="mt-2 text-lg font-bold text-gray-900">
                {item.name}
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-xl bg-gray-50 p-6 text-center">
          <p className="font-semibold text-gray-800">
            More recommendations coming soon.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Use the Nearby Places section to discover attractions around
            this location.
          </p>
        </div>
      )}

      <p className="mt-6 text-xs text-gray-400">
        Recommendations are travel suggestions. Check local access,
        availability and visitor information before travelling.
      </p>
    </section>
  );
}
