import { NextResponse } from "next/server";
import { algoliaIndexName, getAlgoliaSearchClient } from "@/lib/algolia";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import type { SearchDrugHit } from "@/lib/types";

const maxSearchLength = 80;
const searchPattern = /^[\p{L}\p{N}\s.'()+-]+$/u;

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit({
    key: `search:${ip}`,
    limit: 60,
    windowMs: 60_000,
  });

  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.resetAt);
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json({ hits: [] });
  }

  if (query.length > maxSearchLength || !searchPattern.test(query)) {
    return NextResponse.json(
      { error: "Search query contains unsupported characters." },
      { status: 400 },
    );
  }

  try {
    const client = getAlgoliaSearchClient();
    const response = await client.searchSingleIndex<SearchDrugHit>({
      indexName: algoliaIndexName,
      searchParams: {
        query,
        hitsPerPage: 5,
        typoTolerance: true,
        attributesToRetrieve: [
          "objectID",
          "name",
          "genericName",
          "brandNames",
          "category",
          "isOTC",
        ],
      },
    });

    return NextResponse.json({ hits: response.hits });
  } catch {
    return NextResponse.json(
      { error: "Unable to search medications right now." },
      { status: 500 },
    );
  }
}
