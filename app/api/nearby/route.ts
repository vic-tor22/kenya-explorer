
import { NextRequest, NextResponse } from "next/server";

const categories: Record<string, string> = {
  restaurants: "catering.restaurant",
  hotels: "accommodation",
  attractions: "tourism.attraction",
  hospitals: "healthcare.hospital",
  shopping: "commercial.shopping_mall",
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const category = searchParams.get("category") || "";

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return NextResponse.json(
      { error: "Please provide valid location coordinates." },
      { status: 400 }
    );
  }

  if (!categories[category]) {
    return NextResponse.json(
      { error: "Please select a valid place category." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Geoapify API key is not configured." },
      { status: 500 }
    );
  }

  const params = new URLSearchParams({
    categories: categories[category],
    filter: `circle:${lon},${lat},5000`,
    bias: `proximity:${lon},${lat}`,
    limit: "20",
    lang: "en",
    apiKey,
  });

  try {
    const response = await fetch(
      `https://api.geoapify.com/v2/places?${params.toString()}`,
      { cache: "no-store" }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Geoapify error:", data);

      return NextResponse.json(
        { error: "Unable to retrieve nearby places." },
        { status: response.status }
      );
    }

    const places = (data.features || []).map(
      (feature: {
        properties: {
          name?: string;
          formatted?: string;
          lat?: number;
          lon?: number;
          distance?: number;
          categories?: string[];
          place_id?: string;
        };
      }) => ({
        id: feature.properties.place_id,
        name: feature.properties.name || "Unnamed place",
        address:
          feature.properties.formatted || "Address unavailable",
        lat: feature.properties.lat,
        lon: feature.properties.lon,
        distance: feature.properties.distance,
        categories: feature.properties.categories || [],
      })
    );

    return NextResponse.json({ places });
  } catch (error) {
    console.error("Nearby places error:", error);

    return NextResponse.json(
      { error: "Unable to connect to the places service." },
      { status: 500 }
    );
  }
}
