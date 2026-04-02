import { prisma } from "./db";
import { createEmbedding, parseSearchQuery } from "./openai";

export type SearchResult = {
  id: string;
  platform: string;
  original_url: string;
  author_name: string | null;
  author_handle: string | null;
  title: string | null;
  content_text: string | null;
  media_type: string | null;
  media_urls: unknown;
  screenshot: string | null;
  bookmarked_at: Date | null;
  captured_at: Date;
  summary: string | null;
  topics: unknown;
  similarity?: number;
};

/**
 * Full hybrid search: AI parses query -> vector similarity + metadata filters
 * Falls back to text search if AI/embedding calls fail
 */
export async function hybridSearch(userQuery: string) {
  // Try AI-powered search first
  try {
    const parsed = await parseSearchQuery(userQuery);
    const embedding = await createEmbedding(parsed.semanticQuery);
    const embeddingStr = `[${embedding.join(",")}]`;

    // Build the query with simple string interpolation for the embedding
    // (embeddings are just numbers, safe from injection)
    // Use Prisma.$queryRawUnsafe for dynamic queries
    let whereClause = "WHERE embedding IS NOT NULL";
    const filterParts: string[] = [];

    if (parsed.filters.platform?.length) {
      const platforms = parsed.filters.platform
        .map((p: string) => `'${p.replace(/'/g, "''")}'`)
        .join(",");
      filterParts.push(`platform IN (${platforms})`);
    }
    if (parsed.filters.authorHandle) {
      const handle = parsed.filters.authorHandle.replace(/'/g, "''");
      filterParts.push(`author_handle ILIKE '%${handle}%'`);
    }
    if (parsed.filters.mediaType) {
      const mt = parsed.filters.mediaType.replace(/'/g, "''");
      filterParts.push(`media_type = '${mt}'`);
    }
    if (parsed.filters.bookmarkedAfter) {
      filterParts.push(
        `bookmarked_at >= '${parsed.filters.bookmarkedAfter}'::timestamptz`
      );
    }
    if (parsed.filters.bookmarkedBefore) {
      filterParts.push(
        `bookmarked_at <= '${parsed.filters.bookmarkedBefore}'::timestamptz`
      );
    }

    if (filterParts.length) {
      whereClause += " AND " + filterParts.join(" AND ");
    }

    const orderClause =
      parsed.sort === "bookmarked_at_desc"
        ? "bookmarked_at DESC NULLS LAST"
        : parsed.sort === "bookmarked_at_asc"
        ? "bookmarked_at ASC NULLS LAST"
        : parsed.sort === "captured_at_desc"
        ? "captured_at DESC"
        : `embedding <=> '${embeddingStr}'::vector ASC`;

    const sql = `
      SELECT
        id, platform, original_url, author_name, author_handle,
        title, content_text, media_type, media_urls, screenshot,
        bookmarked_at, captured_at, summary, topics,
        1 - (embedding <=> '${embeddingStr}'::vector) as similarity
      FROM items
      ${whereClause}
      ORDER BY ${orderClause}
      LIMIT ${parsed.limit}
    `;

    const results: SearchResult[] = await prisma.$queryRawUnsafe(sql);
    return { results, parsed };
  } catch (error) {
    console.error("AI search failed, falling back to text search:", error);
    return textSearch(userQuery);
  }
}

/**
 * Fallback: simple text search using PostgreSQL ILIKE
 */
async function textSearch(userQuery: string) {
  const searchTerms = userQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s@]/g, "")
    .trim();

  const likePattern = `%${searchTerms.replace(/'/g, "''")}%`;

  const sql = `
    SELECT
      id, platform, original_url, author_name, author_handle,
      title, content_text, media_type, media_urls, screenshot,
      bookmarked_at, captured_at, summary, topics,
      0.0 as similarity
    FROM items
    WHERE
      content_text ILIKE '${likePattern}'
      OR title ILIKE '${likePattern}'
      OR summary ILIKE '${likePattern}'
      OR author_handle ILIKE '${likePattern}'
      OR author_name ILIKE '${likePattern}'
    ORDER BY captured_at DESC
    LIMIT 20
  `;

  const results: SearchResult[] = await prisma.$queryRawUnsafe(sql);
  const parsed = {
    semanticQuery: userQuery,
    filters: {},
    sort: "relevance" as const,
    limit: 20,
  };

  return { results, parsed };
}
