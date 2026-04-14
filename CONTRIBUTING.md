# Contributing to Cine-gen

Thanks for your interest in contributing! Here's how to get started.

## Reporting Issues

- **Bugs**: Use the [bug report template](https://github.com/alpadev/Cine-gen/issues/new?template=bug_report.md)
- **Features**: Use the [feature request template](https://github.com/alpadev/Cine-gen/issues/new?template=feature_request.md)

## Development Setup

### Docker (easiest)
```bash
git clone https://github.com/alpadev/Cine-gen.git
cd Cine-gen
cp .env.example .env.local
docker compose up
```

### Local
```bash
git clone https://github.com/alpadev/Cine-gen.git
cd Cine-gen
npm run setup
npm run dev
```

### Prerequisites (local only)

- Node.js 20+
- ffmpeg (`brew install ffmpeg` on macOS)
- PostgreSQL 16+

## Code Style

- **TypeScript strict mode** — no `any`, no `@ts-ignore`
- **Tailwind CSS 4** — use theme tokens (`bg-bg`, `text-text-muted`, etc.)
- **Named exports** for everything except Next.js pages/layouts
- **Kebab-case** filenames: `video-generator.port.ts`

### Verify before submitting

```bash
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm run build       # Full build
```

## Architecture

The project follows **hexagonal architecture** with vertical slicing:

- `src/domain/` — Pure TypeScript, zero framework dependencies
- `src/features/` — Business capabilities (generation, merging, studio UI)
- `src/shared/` — Cross-cutting reusable code
- `src/app/` — Next.js thin routing layer

**Dependency rule**: domain imports nothing. Features import domain + shared. App imports features.

## Pull Request Process

1. Fork the repo and create a branch: `feat/your-feature` or `fix/your-fix`
2. Make your changes following the code style above
3. Run all verification commands
4. Open a PR with a clear description of what and why
5. Fill out the PR template

## Commit Messages

Use [conventional commits](https://www.conventionalcommits.org/):

```
feat: add new camera badge for timelapse
fix: polling timeout on slow connections
refactor: extract scene card component
docs: update badge system documentation
```

## Adding a New Badge

1. Open `src/domain/badge/badge.registry.ts`
2. Add your badge to the appropriate category
3. Write a detailed `prompt` that tells the AI model exactly what to do
4. Run `npm run typecheck` to verify

## Adding a New Provider

1. Create an adapter in `src/features/generation/adapters/`
2. Implement the `VideoGenerator` interface from `ports/video-generator.port.ts`
3. Wire it in `generation.route.ts` (add to `createGenerator` switch)
4. Add the provider and models to `prisma/seed.ts`
5. Run `npm run db:seed` to populate the database
6. Optionally add static fallback in `src/domain/provider/provider.model.ts`

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). Be kind.
