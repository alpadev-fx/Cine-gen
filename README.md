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
- **Multi-provider** — Google Veo (2, 3, 3.1, 3.1 Fast, 3.1 Lite) and Alibaba Wan (2.6 I2V)
- **Video gallery** — Preview generated clips with hover-to-play
- **Merge** — Concatenate scenes into a single final cut via ffmpeg
- **Dark UI** — ChatGPT-style interface built with Tailwind CSS 4

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4, Lucide Icons |
| Language | TypeScript 5 (strict mode) |
| AI Video | Google Veo SDK (`@google/genai`), Alibaba DashScope REST |
| Video Processing | ffmpeg (system dependency) |
| Architecture | Hexagonal (ports & adapters), vertical slicing |

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- ffmpeg installed (`brew install ffmpeg` on macOS)
- A Google AI API key ([get one here](https://aistudio.google.com/apikey))

### Setup

```bash
git clone https://github.com/alpadev/Cine-gen.git
cd Cine-gen
npm install
cp .env.example .env.local
```

Edit `.env.local` and add your API key:

```
GOOGLE_API_KEY=AIza...
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_API_KEY` | Yes | Google AI Studio API key for Veo models |
| `GOOGLE_MODEL` | No | Default model (default: `veo-3.0-generate-001`) |
| `DASHSCOPE_API_KEY` | No | Alibaba DashScope key for Wan models |

You can also set the API key directly in the UI via Settings.

## Project Structure

```
src/
├── app/                    # Next.js routes (thin re-exports)
├── domain/                 # Pure TypeScript — types, logic, constants
│   ├── badge/              # Badge model, registry (all prompts), toggle logic
│   ├── prompt/             # Prompt builder (badge + user text composition)
│   ├── provider/           # Provider/model definitions
│   └── scene/              # Scene model, factory
├── features/
│   ├── generation/         # Video generation (ports, Google Veo adapter, use case)
│   ├── merging/            # Video merge (ffmpeg adapter, use case)
│   └── studio/             # UI (hooks + page component)
└── shared/
    ├── ui/                 # Reusable components (Dropdown, Loader, StatusDot)
    └── lib/                # Utilities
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
