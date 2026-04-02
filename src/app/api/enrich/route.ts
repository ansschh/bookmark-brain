import { NextRequest, NextResponse } from "next/server";
import { enrichItem } from "@/lib/enrich";

// POST /api/enrich — manually trigger enrichment for an item
export async function POST(req: NextRequest) {
  const { itemId } = await req.json();

  if (!itemId) {
    return NextResponse.json({ error: "itemId is required" }, { status: 400 });
  }

  try {
    const result = await enrichItem(itemId);
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error("Enrichment error:", error);
    return NextResponse.json(
      { error: "Enrichment failed" },
      { status: 500 }
    );
  }
}
