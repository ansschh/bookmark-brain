import { NextRequest, NextResponse } from "next/server";
import { hybridSearch } from "@/lib/search";

// Convert snake_case DB results to camelCase for frontend
function normalizeResult(row: Record<string, unknown>) {
  return {
    id: row.id,
    platform: row.platform,
    sourceType: row.source_type || row.sourceType || "",
    originalUrl: row.original_url || row.originalUrl || "",
    canonicalUrl: row.canonical_url || row.canonicalUrl || "",
    authorName: row.author_name ?? row.authorName ?? null,
    authorHandle: row.author_handle ?? row.authorHandle ?? null,
    title: row.title ?? null,
    contentText: row.content_text ?? row.contentText ?? null,
    mediaType: row.media_type ?? row.mediaType ?? null,
    mediaUrls: row.media_urls ?? row.mediaUrls ?? null,
    screenshot: row.screenshot ?? null,
    bookmarkedAt: row.bookmarked_at ?? row.bookmarkedAt ?? null,
    capturedAt: row.captured_at ?? row.capturedAt ?? null,
    summary: row.summary ?? null,
    topics: row.topics ?? null,
    similarity: row.similarity ?? 0,
  };
}

export async function POST(req: NextRequest) {
  const { query } = await req.json();

  if (!query || typeof query !== "string") {
    return NextResponse.json(
      { error: "Query string is required" },
      { status: 400 }
    );
  }

  try {
    const { results, parsed } = await hybridSearch(query);
    const normalized = results.map((r) =>
      normalizeResult(r as unknown as Record<string, unknown>)
    );
    return NextResponse.json({ results: normalized, parsed, query });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
