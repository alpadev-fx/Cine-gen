# Cine-gen

AI cinematic video generation studio. Compose multi-scene projects, enhance prompts with visual badges, generate videos through multiple AI providers, and merge scenes into a final cut.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://typescriptlang.org)

## Features

- **Multi-scene editor** — Create 1-20 scenes with individual prompts
- **Badge system** — One-click cinematic presets across 5 categories:
  - **Aspect** — 9:16, 16:9, 1:1, 4:5, 4:3
  - **Platform** — TikTok, Reels, Shorts, Cinema
  - **Camera** — Hollywood, Netflix, Vlog, Drone, POV, Steadicam, Slow-Mo, Orbit, Crane
  - **Style** — Ultra Real, Film Noir, Cyberpunk, Golden Hour, Anime, Cartoon, Vintage, Dark Moody, Pastel, HDR Vivid
  - **Mood** — Epic, Intimate, Suspense, Dreamy, Melancholy, Energetic
- **5 AI providers** — Google Veo, Alibaba Wan (text-to-video), Runway (Gen-4 Turbo), Luma AI (Ray 2, Ray Flash 2), ZSky AI (free 1080p with audio)
- **Database-backed** — Providers, models, API keys, projects, and scenes stored in PostgreSQL
- **Video gallery** — Preview generated clips with hover-to-play
- **Merge** — Concatenate scenes into a single final cut via ffmpeg
- **Dark UI** — ChatGPT-style interface built with Tailwind CSS 4

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, port 3100) |
| UI | React 19, Tailwind CSS 4, Lucide Icons |
| Language | TypeScript 5 (strict mode) |
| Database | PostgreSQL 16, Prisma 7 |
| AI Video | Google Veo (`@google/genai`), Wan (DashScope REST), Runway, Luma AI, ZSky AI |
| Video Processing | ffmpeg (system dependency) |
| API | Fastify 5 (separate process, port 3200) |
| Infrastructure | Docker Compose (Postgres, pgAdmin, API, Frontend) |
| Architecture | Hexagonal (ports & adapters), vertical slicing, screaming |

## Getting Started

### Option A — Docker (recommended)

Just Docker. One command runs everything.

```bash
git clone https://github.com/alpadev/Cine-gen.git
cd Cine-gen
cp .env.example .env.local
# Edit .env.local to add your API keys (optional)

docker compose up
```

That's it. Open:

| Service | URL |
|---------|-----|
| Frontend | [http://localhost:3100](http://localhost:3100) |
| API | [http://localhost:3200](http://localhost:3200) |
| pgAdmin | [http://localhost:8085](http://localhost:8085) |

### Option B — Local development

Prerequisites: Node.js 20+, npm, ffmpeg, PostgreSQL 16+

```bash
git clone https://github.com/alpadev/Cine-gen.git
cd Cine-gen
npm run setup        # installs deps, configures DB, runs migrations + seed
npm run dev          # starts frontend + API + pgAdmin
```

### npm Scripts

| Script | Description |
|--------|-------------|
| `npm run setup` | Full bootstrap (deps, env, DB, migrations, seed) |
| `npm run dev` | Start everything (frontend :3100 + API :3200 + pgAdmin :8085) |
| `npm run dev:web` | Start frontend only |
| `npm run dev:api` | Start API only |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed providers, models, and default project |
| `npm run db:reset` | Reset database and re-run migrations |
| `docker compose up` | Run everything in Docker |
| `docker compose down` | Stop all containers |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `GOOGLE_API_KEY` | No | Google AI Studio API key for Veo models |
| `GOOGLE_MODEL` | No | Default Google model (default: `veo-3.0-generate-001`) |
| `DASHSCOPE_API_KEY` | No | Alibaba DashScope key for Wan models |
| `RUNWAY_API_KEY` | No | Runway API key for Gen-4 models |
| `LUMA_API_KEY` | No | Luma AI API key for Ray models |
| `ZSKY_API_KEY` | No | ZSky AI API key (free tier works without) |

API keys can also be managed per-provider in the UI — they are saved to the database.

## Project Structure

```
src/
├── app/                    # Next.js (frontend only, proxies /api to Fastify)
│   ├── page.tsx            # Main UI
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Tailwind theme
├── server/                 # Fastify entry point (API, port 3200)
│   ├── index.ts            # Registers all feature routes as plugins
│   └── plugins/prisma.ts   # Prisma client plugin
├── domain/                 # Pure TypeScript — no framework dependencies
│   ├── badge/              # Badge model, registry, toggle logic
│   ├── generation/         # Generation constants (limits, defaults)
│   ├── prompt/             # Prompt builder (badge + user text)
│   ├── provider/           # Provider/model definitions (static fallback)
│   └── scene/              # Scene model, factory
├── features/               # Each feature is a LEGO piece (plug/unplug)
│   ├── providers/          # Provider CRUD (port + adapter + route)
│   ├── api-keys/           # API key management
│   ├── projects/           # Project CRUD
│   ├── scenes/             # Scene CRUD
│   ├── generation/         # Video generation (5 provider adapters)
│   │   ├── ports/          # VideoGenerator, ProviderConfigResolver
│   │   ├── adapters/       # Google Veo, Wan, Runway, Luma, ZSky
│   │   ├── use-cases/      # execute-generation, generate-scenes
│   │   └── generation.fastify.ts
│   ├── merging/            # Video merge (ffmpeg)
│   └── studio/             # Frontend UI (hooks + page component)
├── generated/prisma/       # Prisma generated client
└── shared/
    ├── ui/                 # Components (Dropdown, Loader, StatusDot, Toast)
    └── lib/                # Utilities (rate-limiter, sleep)

prisma/                     # Database schema, seed, migrations
scripts/                    # setup.sh, pgadmin-servers.json
Dockerfile                  # Builds API + Frontend image
docker-compose.yml          # Postgres + API + Frontend + pgAdmin
```

## How Badges Work

Each badge contains a detailed prompt that instructs the AI model. When you activate badges and write your scene prompt, the system prepends badge instructions automatically:

```
[Badge: 9:16 prompt] [Badge: Hollywood prompt] [Badge: Epic prompt] [Your scene text]
```

Badge prompts are defined in `src/domain/badge/badge.registry.ts`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, code style, and PR process.

## License

[MIT](LICENSE)
