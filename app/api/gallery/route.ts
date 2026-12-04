
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim();

    if (!query) {
      return NextResponse.json(
        { error: "A destination name is required." },
        { status: 400 }
      );
    }

    const searchTerms = [
      `${query} Kenya`,
      `${query} landscape`,
      `${query} tourism`,
    ];

    const allImages: {
      id: number;
      title: string;
      imageUrl: string;
      pageUrl: string;
    }[] = [];

    for (const term of searchTerms) {
      const apiUrl = new URL("https://commons.wikimedia.org/w/api.php");

      apiUrl.searchParams.set("action", "query");
      apiUrl.searchParams.set("format", "json");
      apiUrl.searchParams.set("generator", "search");
      apiUrl.searchParams.set("gsrsearch", term);
      apiUrl.searchParams.set("gsrnamespace", "6");
      apiUrl.searchParams.set("gsrlimit", "12");
      apiUrl.searchParams.set("prop", "imageinfo");
      apiUrl.searchParams.set("iiprop", "url|mime");
      apiUrl.searchParams.set("iiurlwidth", "800");

      const response = await fetch(apiUrl.toString(), {
        headers: {
          "User-Agent": "KenyaExplorer/1.0 (travel discovery app)",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        console.error("Wikimedia response status:", response.status);
        continue;
      }

      const data = await response.json();

      const pages = Object.values(
        data.query?.pages || {}
      ) as Array<{
        pageid: number;
        title: string;
        imageinfo?: Array<{
          thumburl?: string;
          url?: string;
          descriptionurl?: string;
          mime?: string;
        }>;
      }>;

      for (const page of pages) {
        const image = page.imageinfo?.[0];

        if (!image || !image.mime?.startsWith("image/")) {
          continue;
        }

        const imageUrl = image.thumburl || image.url;

        if (!imageUrl) {
          continue;
        }

        if (allImages.some((item) => item.id === page.pageid)) {
          continue;
        }

        allImages.push({
          id: page.pageid,
          title: page.title.replace("File:", ""),
          imageUrl,
          pageUrl: image.descriptionurl || "",
        });
      }

      if (allImages.length >= 12) {
        break;
      }
    }

    return NextResponse.json({
      images: allImages.slice(0, 12),
    });
  } catch (error) {
    console.error("Gallery API error:", error);

    return NextResponse.json(
      { error: "Unable to load destination images." },
      { status: 500 }
    );
  }
}
