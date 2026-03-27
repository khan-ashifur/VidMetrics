# VidMetrics

YouTube competitor analysis tool. Paste a channel URL, instantly see which videos are crushing it.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)

## Features

- **Channel Analysis** — Paste any YouTube channel URL or @handle, get instant performance data
- **Key Metrics** — Subscribers, total views, average views per video, engagement rate
- **Smart Sorting** — Trending (views/day), most viewed, most recent, most engaging
- **Date Filtering** — All time, last 7/30/90 days
- **Performance Badges** — Viral, Trending, Above Average labels based on median-relative scoring
- **Top Performer Highlight** — #1 video gets a golden ribbon with flame icon
- **Views Chart** — Area chart with peak marker and average callout
- **Auto Insights** — Generated text: upload frequency, engagement benchmarks, top video multiplier
- **CSV Export** — One-click download of all video data
- **Responsive** — Works on desktop, tablet, and mobile

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts |
| Data Fetching | TanStack React Query |
| API | YouTube Data API v3 |
| Icons | Lucide React |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- YouTube Data API v3 key ([Get one here](https://console.cloud.google.com/apis/library/youtube.googleapis.com))

### Setup

```bash
# Clone the repo
git clone https://github.com/khan-ashifur/VidMetrics.git
cd VidMetrics

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Add your YouTube API key to .env.local
# YOUTUBE_API_KEY=your_key_here

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page with search
│   ├── layout.tsx                  # Root layout (Geist font, providers)
│   ├── globals.css                 # Theme, animations, utility classes
│   ├── analyze/[channelId]/
│   │   └── page.tsx                # Dashboard page
│   └── api/
│       ├── channel/route.ts        # Channel data endpoint
│       └── videos/route.ts         # Videos + insights endpoint
├── components/
│   ├── channel-header.tsx          # Avatar, name, subscriber stats
│   ├── channel-search.tsx          # URL input with validation
│   ├── stats-overview.tsx          # 4 KPI metric cards
│   ├── insights-text.tsx           # Auto-generated insights
│   ├── performance-chart.tsx       # Area chart with peak marker
│   ├── video-list.tsx              # Sortable/filterable video list
│   ├── video-card.tsx              # Video card with metrics + badges
│   ├── providers.tsx               # React Query provider
│   └── ui/                         # shadcn/ui primitives
├── lib/
│   ├── youtube.ts                  # YouTube API client + caching
│   ├── url-parser.ts               # Parses 6+ YouTube URL formats
│   ├── formatters.ts               # Number/date formatting utilities
│   ├── types.ts                    # TypeScript interfaces
│   └── utils.ts                    # cn() utility
```

## Architecture Decisions

### API Quota Optimization

YouTube Data API has a 10,000 unit/day free quota. The naive approach (`search.list` at 100 units/call) would allow only 100 analyses/day. Instead:

1. Parse channel identifier from URL client-side (0 units)
2. `channels.list` for metadata (1 unit)
3. `playlistItems.list` via uploads playlist — `UC` prefix swapped to `UU` (1 unit)
4. `videos.list` batched up to 50 IDs (1 unit)

**Result: ~3 units per analysis = ~3,300 analyses/day on the free tier.**

### Server-Side API Routes

YouTube API key never touches the client. All requests flow through `/api/channel` and `/api/videos` route handlers with:
- In-memory cache (15-min TTL)
- Quota error detection (returns 429)
- Structured error responses

### Performance Scoring

Videos are scored relative to the channel's own median views/day:
- **10x+ median** — Viral
- **3x+ median** — Trending
- **1.5x+ median** — Above Average
- **0.5x–1.5x** — Normal

This means a 500-subscriber channel and a 50M-subscriber channel both get meaningful badges.

## Build Approach

This MVP was built in a single focused session (~4-5 hours) using AI-assisted development:

1. **Research phase** — Analyzed YouTube API constraints, competitor tools, and SaaS dashboard patterns
2. **Architecture** — Designed quota-efficient API strategy before writing code
3. **Core build** — Next.js app with API routes, URL parser, and full dashboard
4. **Polish** — Visual overhaul, code audit (caught and fixed 18 issues), micro-interactions
5. **Final pass** — Typography scale, spacing, insight copy, Top Performer highlighting

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variable: `YOUTUBE_API_KEY`
4. Deploy

### Manual

```bash
npm run build
npm start
```

## License

MIT
