import { prisma } from "./db";
import { createEmbedding, summarizeContent } from "./openai";
import { isVideoUrl, transcribeFromUrl } from "./transcribe";

export async function enrichItem(itemId: string) {
  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) throw new Error(`Item ${itemId} not found`);

  let contentText = item.contentText || "";
  let transcript: string | null = null;

  // Step 1: Try to transcribe if it's a video
  if (isVideoUrl(item.originalUrl, item.mediaType)) {
    try {
      transcript = await transcribeFromUrl(item.originalUrl);
      if (transcript) {
        // Append transcript to content for better search
        contentText = contentText
          ? `${contentText}\n\n[Transcript]: ${transcript}`
          : transcript;

        // Update the content text with transcript
        await prisma.item.update({
          where: { id: itemId },
          data: { contentText },
        });
      }
    } catch (error) {
      console.error(`Transcription failed for ${itemId}:`, error);
      // Continue with enrichment even if transcription fails
    }
  }

  // Step 2: Generate summary + topics
  const textToProcess = [item.title, contentText, item.authorName]
    .filter(Boolean)
    .join("\n\n");

  if (!textToProcess.trim()) return;

  const { summary, topics } = await summarizeContent(textToProcess);

  // Step 3: Generate embedding from all available text
  const embeddingText = [summary, item.title, contentText]
    .filter(Boolean)
    .join(" ");
  const embedding = await createEmbedding(embeddingText);

  // Step 4: Update item with enrichment data
  await prisma.$executeRaw`
    UPDATE items SET
      summary = ${summary},
      topics = ${JSON.stringify(topics)}::jsonb,
      embedding = ${`[${embedding.join(",")}]`}::vector,
      enriched_at = NOW()
    WHERE id = ${itemId}
  `;

  // Step 5: Upsert tags
  for (const topic of topics) {
    const tag = await prisma.tag.upsert({
      where: { name: topic },
      create: { name: topic },
      update: {},
    });
    await prisma.itemTag.upsert({
      where: { itemId_tagId: { itemId, tagId: tag.id } },
      create: { itemId, tagId: tag.id },
      update: {},
    });
  }

  return {
    summary,
    topics,
    transcript: transcript ? transcript.slice(0, 200) + "..." : null,
    embeddingLength: embedding.length,
  };
}
