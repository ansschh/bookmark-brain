# BookmarkBrain

**Search your saved posts with AI.** A self-hosted knowledge base for Instagram reels, tweets, YouTube videos, and web bookmarks — with natural language search.

Save thousands of bookmarks, then find them instantly:
- *"show me the startup advice tweets from January"*
- *"that reel about discipline and focus"*
- *"everything from @naval about decision making"*
- *"AI clips I saved last month"*

## Features

- **Chrome extension** — One-click save from any page, plus bulk capture that auto-scrolls your entire Instagram Saved or X Bookmarks page
- **AI-powered search** — Natural language queries parsed into semantic search + metadata filters
- **Hybrid search** — Vector similarity (pgvector) + full-text search + platform/date/author filters
- **Auto-enrichment** — Every saved item gets an AI summary, topic tags, and embeddings
- **Video transcription** — Optional speech-to-text for video bookmarks (search what was *said* in videos)
- **Collections** — Organize bookmarks into folders
- **Self-hosted** — Your data stays on your machine. Bring your own API key.

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Docker](https://www.docker.com/products/docker-desktop/) (for PostgreSQL)
- An LLM API key: [OpenRouter](https://openrouter.ai/) (recommended) or [OpenAI](https://platform.openai.com/)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/bookmark-brain.git
cd bookmark-brain
npm install
```

### 2. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL 16 with pgvector on port 5432.

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your API key:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bookmarkbrain?schema=public"

# Pick one:
OPENROUTER_API_KEY="sk-or-..."       # https://openrouter.ai (recommended)
# OPENAI_API_KEY="sk-..."            # https://platform.openai.com

# Optional: video transcription (free)
# GROQ_API_KEY="gsk_..."             # https://console.groq.com

API_SECRET_KEY="any-random-secret"    # Authenticates the Chrome extension
```

### 4. Push the database schema

```bash
npx prisma db push
```

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Install the Chrome extension

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** → select the `extension/` folder
4. Click the extension icon → set your **API Key** (same as `API_SECRET_KEY` in `.env`)

## Usage

### Save individual posts

Navigate to any Instagram post, tweet, YouTube video, or web page → click the BookmarkBrain extension → **Save**.

### Bulk capture all bookmarks

1. Go to your **Instagram Saved** page (`instagram.com/YOUR_USERNAME/saved/`) or **X Bookmarks** page (`x.com/i/bookmarks`)
2. Click the extension → switch to **Bulk Capture** tab
3. Click **Start Bulk Capture**
4. The extension auto-scrolls to the bottom, capturing every post URL
5. All items are sent to your server and enriched with AI

### Search

Use natural language in the search bar:

| Query | What it does |
|-------|-------------|
| `startup advice tweets` | Semantic search across all content |
| `reels about cooking from last month` | Filters by platform + date range |
| `@elonmusk posts about AI` | Filters by author + semantic search |
| `everything I saved in January` | Date-based filtering |

### Filters

Use the dropdowns to filter by:
- **Platform**: Instagram, X, YouTube, TikTok, Reddit, Web
- **Type**: Reels, Tweets, Videos, Images, Articles
- **Sort**: Newest first, Bookmarked date (asc/desc)

## Video Transcription (Optional)

To search inside video content (what was *spoken*), add a transcription API key:

- **Groq** (recommended, free): Sign up at [console.groq.com](https://console.groq.com), create an API key, add `GROQ_API_KEY` to `.env`
- **OpenAI**: Uses Whisper. Add `OPENAI_API_KEY` to `.env`

You also need `yt-dlp` and `ffmpeg` installed:

```bash
pip install yt-dlp
# ffmpeg: download from https://ffmpeg.org/download.html
```

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: PostgreSQL 16 + pgvector
- **ORM**: Prisma
- **LLM**: OpenRouter or OpenAI (GPT-4o-mini for summaries/query parsing, text-embedding-3-small for vectors)
- **Transcription**: Whisper via Groq or OpenAI
- **Video download**: yt-dlp + ffmpeg
- **Extension**: Chrome Manifest V3

## Project Structure

```
├── extension/              # Chrome extension (Manifest V3)
│   ├── manifest.json
│   ├── popup.html          # Extension popup UI
│   └── src/
│       ├── popup.js        # Save + bulk capture logic
│       ├── content.js      # DOM extractors + auto-scroll scraper
│       └── background.js   # Service worker + context menu
│
├── prisma/schema.prisma    # Database schema
│
├── src/
│   ├── app/
│   │   ├── page.tsx        # Dashboard
│   │   └── api/            # REST API routes
│   ├── components/         # React components
│   └── lib/
│       ├── db.ts           # Prisma client
│       ├── openai.ts       # LLM calls (embeddings, summaries, query parsing)
│       ├── search.ts       # Hybrid search engine
│       ├── enrich.ts       # AI enrichment pipeline
│       ├── transcribe.ts   # Video → audio → transcript pipeline
│       ├── platform.ts     # URL detection (platform, media type, author)
│       └── utils.ts        # Helpers
│
├── docker-compose.yml      # PostgreSQL + pgvector
└── .env.example            # Environment template
```

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/items` | GET | List items with filters |
| `/api/items` | POST | Create item (from extension or manual) |
| `/api/items/[id]` | GET/PATCH/DELETE | Item CRUD |
| `/api/search` | POST | Natural language search |
| `/api/collections` | GET/POST | List/create collections |
| `/api/collections/[id]` | GET/PATCH/DELETE | Collection CRUD |
| `/api/enrich` | POST | Trigger enrichment for an item |
| `/api/enrich/batch` | POST | Batch re-enrich video items |

## Contributing

PRs welcome! Some ideas:

- [ ] Mobile share-to-app ingestion
- [ ] CSV/JSON import
- [ ] Browser history ingestion
- [ ] Multi-user auth
- [ ] Hosted version with Supabase
- [ ] Similar items recommendations
- [ ] Chat-with-bookmarks view

## License

MIT
