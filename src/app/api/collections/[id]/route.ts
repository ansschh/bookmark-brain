import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const collection = await prisma.collection.findUnique({
    where: { id },
    include: {
      items: {
        include: { item: { include: { tags: { include: { tag: true } } } } },
        orderBy: { addedAt: "desc" },
      },
    },
  });

  if (!collection) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ collection });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.collection.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

// Add/remove items from collection
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { addItemIds, removeItemIds, name, description } = await req.json();

  if (name || description) {
    await prisma.collection.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
      },
    });
  }

  if (addItemIds?.length) {
    await prisma.collectionItem.createMany({
      data: addItemIds.map((itemId: string) => ({
        collectionId: id,
        itemId,
      })),
      skipDuplicates: true,
    });
  }

  if (removeItemIds?.length) {
    await prisma.collectionItem.deleteMany({
      where: {
        collectionId: id,
        itemId: { in: removeItemIds },
      },
    });
  }

  return NextResponse.json({ success: true });
}
