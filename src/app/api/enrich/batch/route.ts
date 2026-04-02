import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { enrichItem } from "@/lib/enrich";

// POST /api/enrich/batch — re-enrich items that might have video content
// This is for backfilling transcripts on already-saved items
export async function POST(req: NextRequest) {
  const { limit = 10, videosOnly = true } = await req.json().catch(() => ({}));

  // Find items that haven't been enriched with transcripts yet
  // We look for video-like URLs that might not have transcripts
  const items = await prisma.item.findMany({
    where: videosOnly
      ? {
          OR: [
            { mediaType: { in: ["video", "reel", "short"] } },
            { originalUrl: { contains: "/reel/" } },
            { originalUrl: { contains: "/reels/" } },
            { originalUrl: { contains: "/shorts/" } },
            { originalUrl: { contains: "youtu" } },
            { originalUrl: { contains: "tiktok.com" } },
          ],
          // Only items where contentText doesn't already have a transcript
          NOT: {
            contentText: { contains: "[Transcript]" },
          },
        }
      : {},
    take: limit,
    orderBy: { capturedAt: "desc" },
    select: { id: true, originalUrl: true, mediaType: true },
  });

  if (items.length === 0) {
    return NextResponse.json({
      message: "No items to enrich",
      processed: 0,
    });
  }

  // Process sequentially to avoid overwhelming APIs
  const results = [];
  for (const item of items) {
    try {
      const result = await enrichItem(item.id);
      results.push({ id: item.id, url: item.originalUrl, success: true, result });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      results.push({ id: item.id, url: item.originalUrl, success: false, error: msg });
    }
  }

  return NextResponse.json({
    message: `Processed ${results.length} items`,
    processed: results.length,
    results,
  });
}
