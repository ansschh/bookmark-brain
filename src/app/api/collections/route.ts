import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const collections = await prisma.collection.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { items: true } } },
  });
  return NextResponse.json({ collections });
}

export async function POST(req: NextRequest) {
  const { name, description, itemIds } = await req.json();

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const collection = await prisma.collection.create({
    data: {
      name,
      description: description || null,
      items: itemIds?.length
        ? {
            create: itemIds.map((itemId: string) => ({ itemId })),
          }
        : undefined,
    },
  });

  return NextResponse.json({ collection }, { status: 201 });
}
