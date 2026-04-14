# General Rules — CineGen Studio

## Idioma
- Código, comentarios, commits y PRs en **inglés**
- Comunicación con el usuario en el idioma que prefiera (Alejandro prefiere español)

## Convenciones de Código
- TypeScript estricto: `strict: true`, sin `any`, sin `@ts-ignore`
- Nombrar archivos en kebab-case: `video-player.tsx`
- Nombrar componentes React en PascalCase: `VideoPlayer.tsx`
- Nombrar funciones/variables en camelCase
- Nombrar constantes en UPPER_SNAKE_CASE: `BADGE_CATEGORIES`
- Default exports SOLO para Next.js pages y layouts
- Named exports para todo lo demás

## Path Aliases
- Usar `@/*` → `./src/*` para imports internos
- Ejemplo: `import { Badge } from "@/components/badge"`

## Project Structure

```
src/app/                          # Next.js frontend only
├── page.tsx                      # Main SPA
├── layout.tsx                    # Root layout
└── globals.css                   # Tailwind 4 theme

src/server/                       # Fastify API (port 3200)
├── index.ts                      # Entry point, registers features
└── plugins/prisma.ts             # DB connection

src/features/                     # Each feature: ports/ + adapters/ + .fastify.ts
├── providers/                    # Provider CRUD
├── api-keys/                     # API key management
├── projects/                     # Project CRUD
├── scenes/                       # Scene CRUD
├── generation/                   # Video generation (5 adapters)
├── merging/                      # Video merge (ffmpeg)
└── studio/                       # Frontend UI (hooks + page)

prisma/                           # Schema, seed, migrations
```

### When Adding New Files
- New feature: `src/features/<name>/` with ports/, adapters/, `<name>.fastify.ts`
- New components: `src/shared/ui/`
- New utils: `src/shared/lib/`
- New domain types: `src/domain/<name>/`
- DB schema changes: `prisma/schema.prisma` → run `npm run db:migrate`
- Register new feature route in `src/server/index.ts`

## Git
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`
- Un feature/fix por commit
- Branch naming: `feat/multi-provider-support`, `fix/video-polling-timeout`

## Verificación Obligatoria

FORBIDDEN reportar tarea como completada sin:
```bash
npx tsc --noEmit        # Type checking
npm run lint             # ESLint
npm run build            # Build verification
```

## Error Handling

### API Routes
```typescript
// Validar input primero
if (!scenes || scenes.length === 0) {
  return Response.json({ error: "No scenes provided" }, { status: 400 });
}

// Catch externo
try {
  // ... operation
} catch (err: any) {
  return Response.json(
    { error: err?.message ?? "Unknown error" },
    { status: 500 }
  );
}
```

### Frontend
```typescript
// Mutation pattern
try {
  const res = await fetch("/api/generate", { ... });
  const data = await res.json();
  if (data.error) {
    // Handle business error
    return;
  }
  // Handle success
} catch (err: any) {
  // Handle network/unexpected error
}
```

## Performance

### Video Files
- Generated videos go to `public/videos/`
- Always append cache-busting `?t=${Date.now()}` to video URLs
- Use `<video muted playsInline>` for gallery thumbnails
- Autoplay on hover, pause + reset on leave

### React
- page.tsx is a single `"use client"` component — consider extraction when >600 LOC
- Use `useRef` for DOM references (dropdowns, outside-click handlers)
- Use `useEffect` cleanup for event listeners

## Tailwind CSS 4

### Theme Variables (defined in globals.css)
```
--color-bg, --color-bg-dark, --color-bg-darker, --color-bg-light
--color-border, --color-border-strong
--color-text, --color-text-dim, --color-text-muted
--color-accent (#10a37f), --color-accent-hover (#1a7f64)
```

### Rules
- Use theme colors: `bg-bg`, `text-text`, `border-border`, `bg-accent`
- NO hardcoded colors — always reference theme tokens
- Tailwind 4 uses `@theme inline` block — no tailwind.config needed
- Custom animations live in globals.css (`loader-dot`, `animate-in`)
