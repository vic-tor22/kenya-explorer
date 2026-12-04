
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchText = request.nextUrl.searchParams.get("q")?.trim();

  if (!searchText || searchText.length < 2) {
    return NextResponse.json(
      { error: "Please enter at least 2 characters." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Geoapify API key is not configured. Check your .env.local file." },
      { status: 500 }
    );
  }

  const params = new URLSearchParams({
    text: searchText,
    filter: "countrycode:ke",
    limit: "8",
    format: "json",
    apiKey,
  });

  try {
    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/search?${params.toString()}`,
      { cache: "no-store" }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Geoapify API error:", response.status, data);

      return NextResponse.json(
        {
          error: "Geoapify search failed.",
          status: response.status,
          details:
            data?.message ||
            data?.error ||
            data?.error_description ||
            "Unknown Geoapify error.",
        },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Geoapify connection error:", error);

    return NextResponse.json(
      { error: "Unable to connect to the location service." },
      { status: 500 }
    );
  }
}
