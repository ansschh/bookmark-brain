import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { detectPlatform, detectMediaType, extractAuthorFromUrl } from "@/lib/platform";
import { enrichItem } from "@/lib/enrich";

// GET /api/items — list items with filters
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const where: Record<string, unknown> = {};
  if (sp.get("platform")) where.platform = sp.get("platform");
  if (sp.get("mediaType")) where.mediaType = sp.get("mediaType");
  if (sp.get("author")) {
    where.authorHandle = { contains: sp.get("author"), mode: "insensitive" };
  }

  const sort = sp.get("sort") || "captured_at_desc";
  const orderBy: Record<string, string> = {};
  switch (sort) {
    case "bookmarked_at_desc":
      orderBy.bookmarkedAt = "desc";
      break;
    case "bookmarked_at_asc":
      orderBy.bookmarkedAt = "asc";
      break;
    default:
      orderBy.capturedAt = "desc";
  }

  const limit = parseInt(sp.get("limit") || "50");
  const offset = parseInt(sp.get("offset") || "0");

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: { tags: { include: { tag: true } } },
    }),
    prisma.item.count({ where }),
  ]);

  return NextResponse.json({ items, total });
}

// POST /api/items — create new item (from extension or manual)
export async function POST(req: NextRequest) {
  const body = await req.json();

  // Validate API key for extension requests
  const apiKey = req.headers.get("x-api-key");
  if (apiKey && apiKey !== process.env.API_SECRET_KEY) {
    return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
  }

  const {
    url,
    title,
    contentText,
    contentHtml,
    authorName,
    authorHandle,
    mediaUrls,
    screenshot,
    bookmarkedAt,
  } = body;

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  const platform = detectPlatform(url);
  const mediaType = detectMediaType(url, platform);
  const extractedAuthor = extractAuthorFromUrl(url, platform);

  const item = await prisma.item.create({
    data: {
      platform,
      sourceType: body.sourceType || "extension",
      originalUrl: url,
      canonicalUrl: url,
      title: title || null,
      contentText: contentText || null,
      contentHtml: contentHtml || null,
      authorName: authorName || null,
      authorHandle: authorHandle || extractedAuthor || null,
      mediaType,
      mediaUrls: mediaUrls || null,
      screenshot: screenshot || null,
      bookmarkedAt: bookmarkedAt ? new Date(bookmarkedAt) : new Date(),
    },
  });

  // Enrich async (don't block response)
  enrichItem(item.id).catch((err) =>
    console.error(`Enrichment failed for ${item.id}:`, err)
  );

  return NextResponse.json({ item }, { status: 201 });
}
