/** Validate required environment variables at startup */
export function validateEnv() {
  const required = ["DATABASE_URL"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}\n` +
        `Copy .env.example to .env and fill in the values.`
    );
  }

  const hasLLM =
    process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
  if (!hasLLM) {
    console.warn(
      "⚠ No LLM API key set (OPENROUTER_API_KEY or OPENAI_API_KEY). " +
        "AI features (search, summaries, embeddings) will not work."
    );
  }

  const hasTranscription =
    process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  if (!hasTranscription) {
    console.warn(
      "⚠ No transcription key set (GROQ_API_KEY or OPENAI_API_KEY). " +
        "Video transcription will be skipped. Get a free key at console.groq.com"
    );
  }
}
