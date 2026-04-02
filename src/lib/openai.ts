import OpenAI from "openai";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });
  }
  return _client;
}

export async function createEmbedding(text: string): Promise<number[]> {
  const response = await getClient().embeddings.create({
    model: "openai/text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

export async function summarizeContent(text: string): Promise<{
  summary: string;
  topics: string[];
}> {
  const response = await getClient().chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You summarize social media posts and web content. Return JSON with:
- "summary": 1-2 sentence summary
- "topics": array of 2-5 topic tags (lowercase, no hashtags)`,
      },
      { role: "user", content: text },
    ],
    response_format: { type: "json_object" },
    max_tokens: 300,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return {
    summary: result.summary || "",
    topics: result.topics || [],
  };
}

export async function parseSearchQuery(query: string): Promise<{
  semanticQuery: string;
  filters: {
    platform?: string[];
    authorHandle?: string;
    mediaType?: string;
    bookmarkedAfter?: string;
    bookmarkedBefore?: string;
    tags?: string[];
  };
  sort: string;
  limit: number;
}> {
  const response = await getClient().chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Convert the user's natural language search into structured JSON for querying a bookmarks database.

Return JSON with:
- "semanticQuery": the core meaning to search for (string)
- "filters": object with optional keys:
  - "platform": array of platforms like ["instagram", "x", "youtube", "web"]
  - "authorHandle": author username if mentioned (string)
  - "mediaType": one of "image", "video", "tweet", "reel", "thread", "article"
  - "bookmarkedAfter": ISO date string if a start date is implied
  - "bookmarkedBefore": ISO date string if an end date is implied
  - "tags": array of topic tags if specific topics mentioned
- "sort": one of "relevance", "bookmarked_at_desc", "bookmarked_at_asc", "captured_at_desc"
- "limit": number of results (default 20)

Today's date is ${new Date().toISOString().split("T")[0]}.
Interpret relative dates like "last month", "in January", "recently" relative to today.`,
      },
      { role: "user", content: query },
    ],
    response_format: { type: "json_object" },
    max_tokens: 300,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return {
    semanticQuery: result.semanticQuery || query,
    filters: result.filters || {},
    sort: result.sort || "relevance",
    limit: result.limit || 20,
  };
}
