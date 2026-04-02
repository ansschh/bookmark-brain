<p align="center">
  <h1 align="center">BookmarkBrain</h1>
</p>

<p align="center">
  <strong>AI-powered search across your saved Instagram reels, tweets, and bookmarks.</strong>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> &middot;
  <a href="#features">Features</a> &middot;
  <a href="#how-it-works">How It Works</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#api-reference">API</a> &middot;
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License" />
  <img src="https://img.shields.io/badge/next.js-15-black.svg" alt="Next.js" />
  <img src="https://img.shields.io/badge/postgres-pgvector-blue.svg" alt="pgvector" />
  <img src="https://img.shields.io/badge/self--hosted-yes-green.svg" alt="Self-hosted" />
</p>

---

You have thousands of saved Instagram reels, bookmarked tweets, and saved posts scattered everywhere. You vaguely remember "that one reel about discipline" or "the startup advice thread from January" but there's no way to find it.

BookmarkBrain fixes this. It captures all your saved posts, enriches them with AI (summaries, topics, embeddings), and lets you search across everything with natural language.

```
> "show me the startup advice tweets from January"
> "that reel about discipline and focus"
> "everything I saved from @naval about decision making"
```

Fully self-hosted. Your data stays on your machine. Bring your own API key.

---

## Features

| Feature | Description |
|---------|-------------|
| **Natural language search** | Type what you remember. AI parses it into semantic search + metadata filters. |
| **Bulk capture** | Auto-scrolls your entire Instagram Saved or X Bookmarks page and captures every post. |
| **AI enrichment** | Every bookmark gets an automatic summary, topic tags, and vector embeddings. |
| **Video transcription** | Optionally transcribes video audio via Whisper so you can search spoken content. |
| **Hybrid search** | Combines vector similarity (pgvector) + full-text search + platform/date/author filters. |
| **Multi-platform** | Instagram, X/Twitter, YouTube, TikTok, Reddit, and any website. |
| **Chrome extension** | One-click save from any page, with a bulk capture tab. |
| **Collections** | Organize bookmarks into folders. |
| **Self-hosted** | Runs locally via Docker. No data leaves your machine. |

## How It Works

```
1. Capture          2. Enrich              3. Search
   ┌──────────┐        ┌───────────────┐      ┌──────────────────┐
   │ Extension │───────>│ AI Summary    │      │ "startup advice  │
   │ saves URL │        │ Topic Tags    │──────│  tweets from     │
   │ + content │        │ Embeddings    │      │  January"        │
   └──────────┘        │ Transcript*   │      └──────────────────┘
                        └───────────────┘              │
                                                       v
                                              ┌──────────────────┐
                                              │ Vector similarity│
                                              │ + Text search    │
                                              │ + Metadata filter│
                                              └──────────────────┘
```

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Docker](https://www.docker.com/products/docker-desktop/)
- An API key from [OpenRouter](https://openrouter.ai/) or [OpenAI](https://platform.openai.com/)

### 1. Clone & install

```bash
git clone https://github.com/ansschh/bookmark-brain.git
cd bookmark-brain
npm install
```

### 2. Start the database

```bash
docker compose up -d
```

Starts PostgreSQL 16 with pgvector on port 5432.

### 3. Configure

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bookmarkbrain?schema=public"
OPENROUTER_API_KEY="sk-or-..."    # or OPENAI_API_KEY="sk-..."
API_SECRET_KEY="any-random-string"
```

### 4. Push schema & start

```bash
npx prisma db push
npm run dev
```

Open **http://localhost:3000**.

### 5. Install the Chrome extension

1. Go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → select the `extension/` folder
4. Click the extension → set your **API Key** to match `API_SECRET_KEY`

Or download the extension zip from the landing page at http://localhost:3000.

---

## Usage

### Save a single post

Navigate to any Instagram post, tweet, or web page → click the extension → **Save**.

### Bulk capture

1. Go to `instagram.com/<you>/saved/` or `x.com/i/bookmarks`
2. Open extension → **Bulk Capture** tab → **Start**
3. It auto-scrolls to the bottom, capturing every URL
4. All items are batch-sent to your server for AI enrichment

### Search

Type natural language queries in the search bar:

| Query | What happens |
|-------|-------------|
| `startup advice tweets` | Semantic search across all content |
| `reels about cooking from last month` | Platform + date range filter |
| `@elonmusk posts about AI` | Author filter + semantic search |
| `everything saved in January` | Date-based filtering |

### Video transcription (optional)

To search inside video content, add a transcription key:

```env
GROQ_API_KEY="gsk_..."    # Free at console.groq.com
```

Also requires `yt-dlp` and `ffmpeg`:

```bash
pip install yt-dlp
# ffmpeg: https://ffmpeg.org/download.html
```

---

## Architecture

```
bookmark-brain/
├── extension/                 # Chrome extension (Manifest V3)
│   ├── manifest.json
│   ├── popup.html             # Popup UI (save + bulk capture)
│   └── src/
│       ├── popup.js           # Popup logic
│       ├── content.js         # DOM extraction + auto-scroll scraper
│       └── background.js      # Service worker + context menu
│
├── prisma/
│   └── schema.prisma          # Database schema (items, chunks, tags, collections)
│
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/page.tsx # Dashboard
│   │   └── api/
│   │       ├── items/         # CRUD
│   │       ├── search/        # Natural language search
│   │       ├── collections/   # Collection management
│   │       ├── enrich/        # AI enrichment + batch
│   │       └── extension/     # Extension download
│   │
│   ├── components/            # React components
│   │   └── ui/                # Magic UI animated components
│   │
│   └── lib/
│       ├── db.ts              # Prisma client
│       ├── openai.ts          # LLM (embeddings, summaries, query parsing)
│       ├── search.ts          # Hybrid search engine
│       ├── enrich.ts          # Enrichment pipeline
│       ├── transcribe.ts      # Video → audio → transcript
│       ├── platform.ts        # URL → platform/type detection
│       └── utils.ts
│
├── docker-compose.yml         # PostgreSQL + pgvector
└── .env.example
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, Tailwind CSS |
| Backend | Next.js API routes |
| Database | PostgreSQL 16 + pgvector |
| ORM | Prisma |
| LLM | OpenRouter or OpenAI (GPT-4o-mini + text-embedding-3-small) |
| Transcription | Whisper via Groq (free) or OpenAI |
| Video download | yt-dlp + ffmpeg |
| Extension | Chrome Manifest V3 |
| UI components | [Magic UI](https://magicui.design) |

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/items` | `GET` | List items (supports `?platform=`, `?mediaType=`, `?sort=`, `?limit=`, `?offset=`) |
| `/api/items` | `POST` | Create item |
| `/api/items/[id]` | `GET` `PATCH` `DELETE` | Item CRUD |
| `/api/search` | `POST` | Natural language search (`{ "query": "..." }`) |
| `/api/collections` | `GET` `POST` | List / create collections |
| `/api/collections/[id]` | `GET` `PATCH` `DELETE` | Collection CRUD |
| `/api/enrich` | `POST` | Enrich a single item (`{ "itemId": "..." }`) |
| `/api/enrich/batch` | `POST` | Batch enrich video items |
| `/api/extension/download` | `GET` | Download extension as zip |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `OPENROUTER_API_KEY` | Yes* | OpenRouter API key |
| `OPENAI_API_KEY` | Yes* | OpenAI API key (alternative to OpenRouter) |
| `API_SECRET_KEY` | Yes | Authenticates the Chrome extension |
| `GROQ_API_KEY` | No | Enables video transcription (free at console.groq.com) |

*One of `OPENROUTER_API_KEY` or `OPENAI_API_KEY` is required.

---

## Contributing

PRs welcome. Some ideas:

- [ ] Mobile share-to-app ingestion
- [ ] CSV / JSON import
- [ ] Browser history ingestion
- [ ] Multi-user auth
- [ ] Similar items recommendations
- [ ] Chat-with-bookmarks interface
- [ ] Hosted version with Supabase

## License

MIT
