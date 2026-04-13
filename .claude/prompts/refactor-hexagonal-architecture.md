# Refactor: Hexagonal Architecture + Vertical Slicing + Screaming Architecture

## Context

You are refactoring **CineGen Studio**, a Next.js 16 + React 19 AI video
generation app. The current codebase is a working prototype with all logic
concentrated in 3 files:

- `src/app/page.tsx` (~530 LOC) — ALL UI, state, types, constants, and
  business logic in one monolithic "use client" component
- `src/app/api/generate/route.ts` (~110 LOC) — Google Veo SDK calls, polling,
  file I/O, rate limiting, error handling — all in one function
- `src/app/api/concat/route.ts` (~42 LOC) — ffmpeg execution, file validation

The app works. Your job is to restructure it — not rewrite behavior.

---

## Architectural Principles (non-negotiable)

### 1. Hexagonal Architecture (Ports & Adapters)
The domain core must have ZERO dependencies on frameworks, SDKs, or
infrastructure. Business logic speaks through ports (interfaces).
Adapters implement those ports for specific technologies.

```
   [Next.js Route]  ←→  [Use Case]  ←→  [Port Interface]
                                              ↕
                                     [Adapter: Google Veo SDK]
                                     [Adapter: DashScope REST]
                                     [Adapter: ffmpeg CLI]
                                     [Adapter: Local Filesystem]
```

### 2. Vertical Slicing (Feature Folders)
Each business capability gets its own folder containing everything it
needs: domain types, use cases, ports, adapters, and UI components.
No horizontal layers (no `services/`, `models/`, `utils/` catch-all
folders). A developer working on "generation" never needs to leave the
`generation/` folder.

### 3. Screaming Architecture
The folder structure must SCREAM the business domain. A stranger reading
the `src/` tree should immediately understand: "this app does video
generation, prompt building, scene management, and video merging."
NOT: "this app has components, hooks, utils, and services."

### 4. Single Responsibility
Every file has exactly one reason to change. Every function does exactly
one thing. Every module owns exactly one concept.

---

## Target Structure

```
src/
├── domain/                          # PURE domain — zero external deps
│   ├── scene/
│   │   ├── scene.model.ts           # Scene, SceneStatus types
│   │   ├── scene.factory.ts         # createScene(), createSceneBatch()
│   │   └── scene.validators.ts      # validateSceneName(), canGenerate()
│   ├── badge/
│   │   ├── badge.model.ts           # Badge, BadgeCategory types
│   │   ├── badge.registry.ts        # BADGE_CATEGORIES constant (THE source of truth)
│   │   └── badge.logic.ts           # toggleBadge(), isBadgeActive(), exclusive logic
│   ├── prompt/
│   │   ├── prompt.model.ts          # BuiltPrompt type
│   │   └── prompt.builder.ts        # buildPrompt() — badge resolution + composition
│   └── provider/
│       ├── provider.model.ts        # Provider, ProviderConfig types
│       └── provider.registry.ts     # PROVIDERS constant, getModelsForProvider()
│
├── features/                        # Vertical slices — one folder per capability
│   ├── generation/                  # VIDEO GENERATION feature
│   │   ├── ports/
│   │   │   ├── video-generator.port.ts    # interface VideoGenerator { generate(prompt, config): Promise<GenerationResult> }
│   │   │   └── video-storage.port.ts      # interface VideoStorage { save(name, data): Promise<string> }
│   │   ├── adapters/
│   │   │   ├── google-veo.adapter.ts      # implements VideoGenerator — SDK calls, polling, retry
│   │   │   ├── dashscope-wan.adapter.ts   # implements VideoGenerator — REST calls, polling
│   │   │   └── local-fs-storage.adapter.ts # implements VideoStorage — write to public/videos/
│   │   ├── use-cases/
│   │   │   └── generate-scenes.use-case.ts # orchestrates: validate → build prompt → generate → save → return results
│   │   ├── generation.route.ts            # Next.js API route — thin: parse request → call use case → return response
│   │   └── index.ts                       # public API of this feature
│   │
│   ├── merging/                     # VIDEO MERGING feature
│   │   ├── ports/
│   │   │   └── video-merger.port.ts       # interface VideoMerger { merge(paths): Promise<string> }
│   │   ├── adapters/
│   │   │   └── ffmpeg.adapter.ts          # implements VideoMerger — concat list, exec, cleanup
│   │   ├── use-cases/
│   │   │   └── merge-videos.use-case.ts   # orchestrates: validate paths → merge → return URL
│   │   ├── merging.route.ts               # Next.js API route — thin
│   │   └── index.ts
│   │
│   └── studio/                      # STUDIO UI feature (the main page)
│       ├── components/
│       │   ├── scene-card.tsx             # Single scene: prompt textarea + badges + status
│       │   ├── badge-selector.tsx         # Badge category row with toggle buttons
│       │   ├── settings-drawer.tsx        # Provider, model, API key configuration
│       │   ├── video-gallery.tsx          # Sidebar: completed video thumbnails
│       │   ├── preview-panel.tsx          # Right panel: video player + download
│       │   ├── scene-list.tsx             # Main area: renders scene cards
│       │   └── generate-button.tsx        # Bottom action: generate + merge buttons
│       ├── hooks/
│       │   ├── use-scenes.ts             # Scene state: CRUD, status updates, badge toggling
│       │   ├── use-generation.ts         # Generation state: isGenerating, handleGenerate()
│       │   ├── use-merging.ts            # Merge state: isMerging, handleMerge()
│       │   ├── use-provider.ts           # Provider/model/apiKey state + localStorage persistence
│       │   └── use-preview.ts            # selectedVideo, previewSrc derivation
│       ├── studio.page.tsx               # Orchestrator component — composes hooks + layout
│       └── index.ts
│
├── shared/                          # Cross-cutting concerns (truly shared only)
│   ├── ui/
│   │   ├── dropdown.tsx                  # Generic Dropdown (reusable)
│   │   ├── loader.tsx                    # Animated dots loader
│   │   └── status-dot.tsx                # Status indicator dot
│   ├── lib/
│   │   ├── sleep.ts                      # sleep() utility
│   │   └── sanitize.ts                   # sanitizeFileName(), stripQueryParams()
│   └── types/
│       └── result.ts                     # Result<T, E> type for error handling without exceptions
│
├── app/                             # Next.js App Router (THIN routing layer only)
│   ├── api/
│   │   ├── generate/route.ts        # Re-exports from features/generation/generation.route.ts
│   │   └── concat/route.ts          # Re-exports from features/merging/merging.route.ts
│   ├── page.tsx                     # Re-exports from features/studio/studio.page.tsx
│   ├── layout.tsx                   # Root layout (unchanged)
│   └── globals.css                  # Theme + animations (unchanged)
│
└── config/                          # App-wide configuration
    ├── env.ts                       # Typed env var access (process.env wrappers)
    └── providers.ts                 # Provider configs, model catalogs
```

---

## Dependency Rules (ENFORCE STRICTLY)

```
domain/     →  NOTHING (pure TypeScript, zero imports from node_modules)
features/   →  domain/, shared/
shared/     →  NOTHING (or only other shared/)
app/        →  features/ (thin re-export layer)
adapters/   →  ports/ (implements the interface), domain/, shared/
use-cases/  →  ports/ (depends on interface, NOT adapter), domain/
routes/     →  use-cases/ (instantiates adapters, injects into use case)
hooks/      →  domain/ types only (no direct SDK or fs imports)
components/ →  hooks/, domain/ types, shared/ui/
```

**VIOLATION = BUG.** If a component imports from `@google/genai`, that's a
bug. If a use case imports `fs`, that's a bug. If domain imports from
`features/`, that's a bug.

---

## Port Interface Examples

```typescript
// features/generation/ports/video-generator.port.ts
import type { GenerationConfig, GenerationResult } from "@/domain/scene/scene.model";

export interface VideoGenerator {
  generate(
    prompt: string,
    config: GenerationConfig
  ): Promise<GenerationResult>;
}

// features/generation/ports/video-storage.port.ts
export interface VideoStorage {
  save(sceneName: string, data: Buffer): Promise<string>;  // returns URL path
  exists(sceneName: string): boolean;
}

// features/merging/ports/video-merger.port.ts
export interface VideoMerger {
  merge(videoPaths: string[], outputName: string): Promise<string>;
}
```

---

## Use Case Example (Dependency Injection)

```typescript
// features/generation/use-cases/generate-scenes.use-case.ts
import type { VideoGenerator } from "../ports/video-generator.port";
import type { VideoStorage } from "../ports/video-storage.port";
import type { SceneInput, GenerationResult } from "@/domain/scene/scene.model";
import { buildPrompt } from "@/domain/prompt/prompt.builder";

export function createGenerateScenesUseCase(
  generator: VideoGenerator,
  storage: VideoStorage
) {
  return async function generateScenes(
    scenes: SceneInput[],
    config: GenerationConfig
  ): Promise<GenerationResult[]> {
    const results: GenerationResult[] = [];

    for (const scene of scenes) {
      const fullPrompt = buildPrompt(scene.prompt, scene.activeBadges);
      const result = await generator.generate(fullPrompt, config);

      if (result.status === "done" && result.data) {
        const url = await storage.save(scene.name, result.data);
        results.push({ name: scene.name, url, status: "done" });
      } else {
        results.push({ name: scene.name, url: null, ...result });
      }
    }

    return results;
  };
}
```

---

## Route Wiring (Composition Root)

```typescript
// features/generation/generation.route.ts
import { createGenerateScenesUseCase } from "./use-cases/generate-scenes.use-case";
import { GoogleVeoAdapter } from "./adapters/google-veo.adapter";
import { LocalFsStorageAdapter } from "./adapters/local-fs-storage.adapter";
import { getEnv } from "@/config/env";

export async function POST(req: Request) {
  const body = await req.json();
  // Validate input...

  const key = body.apiKey || getEnv("GOOGLE_API_KEY");
  if (!key) return Response.json({ error: "No API key" }, { status: 400 });

  // Wire dependencies — this is the ONLY place adapters are instantiated
  const generator = new GoogleVeoAdapter(key, body.model);
  const storage = new LocalFsStorageAdapter();
  const generateScenes = createGenerateScenesUseCase(generator, storage);

  // Execute
  const results = await generateScenes(body.scenes, body.config);
  return Response.json({ results });
}
```

---

## Hook Extraction Pattern

```typescript
// features/studio/hooks/use-scenes.ts
import type { Scene } from "@/domain/scene/scene.model";
import { createScene } from "@/domain/scene/scene.factory";
import { toggleBadge as domainToggleBadge } from "@/domain/badge/badge.logic";

export function useScenes(initialCount = 1) {
  const [scenes, setScenes] = useState<Scene[]>(
    () => Array.from({ length: initialCount }, (_, i) => createScene(i + 1))
  );

  const updateScene = (id: string, update: Partial<Scene>) => { ... };
  const addScene = () => { ... };
  const removeScene = (id: string) => { ... };
  const setSceneCount = (n: number) => { ... };
  const toggleBadge = (sceneId: string, badge: Badge, category: BadgeCategory) => {
    setScenes(prev => prev.map(s =>
      s.id === sceneId ? domainToggleBadge(s, badge, category) : s
    ));
  };

  const completed = scenes.filter(s => s.status === "done" && s.videoUrl);

  return { scenes, completed, updateScene, addScene, removeScene, setSceneCount, toggleBadge };
}
```

---

## Execution Plan (PHASED — do NOT skip phases)

### Phase 1: Extract Domain (pure types + logic, zero framework deps)
Files to create: `domain/scene/`, `domain/badge/`, `domain/prompt/`, `domain/provider/`
- Move Scene, Badge, BadgeCategory interfaces → `domain/`
- Move BADGE_CATEGORIES → `domain/badge/badge.registry.ts`
- Move buildPrompt() → `domain/prompt/prompt.builder.ts`
- Move provider/model constants → `domain/provider/`
- Move toggleBadge logic → `domain/badge/badge.logic.ts`
- **VERIFY**: `npx tsc --noEmit` — domain/ must compile with zero node_modules imports
- **VERIFY**: page.tsx and routes still work (import from new locations)

### Phase 2: Extract Shared UI + Utilities
Files to create: `shared/ui/`, `shared/lib/`
- Extract Loader, StatusDot, Dropdown → `shared/ui/`
- Extract sleep(), sanitize helpers → `shared/lib/`
- Update page.tsx imports
- **VERIFY**: `npm run build` passes

### Phase 3: Extract Generation Feature (ports, adapters, use case)
Files to create: `features/generation/`
- Define VideoGenerator and VideoStorage port interfaces
- Extract Google Veo logic → `adapters/google-veo.adapter.ts`
- Extract file saving → `adapters/local-fs-storage.adapter.ts`
- Create generate-scenes use case with DI
- Create thin route that wires adapters → use case
- Wire `src/app/api/generate/route.ts` to re-export
- **VERIFY**: generate a test video, confirm it still works end-to-end

### Phase 4: Extract Merging Feature (port, adapter, use case)
Files to create: `features/merging/`
- Define VideoMerger port interface
- Extract ffmpeg logic → `adapters/ffmpeg.adapter.ts`
- Create merge-videos use case
- Create thin route
- **VERIFY**: merge 2+ videos, confirm output works

### Phase 5: Extract Studio UI Feature (hooks + components)
Files to create: `features/studio/`
- Extract hooks: useScenes, useGeneration, useMerging, useProvider, usePreview
- Extract components: SceneCard, BadgeSelector, SettingsDrawer, VideoGallery, PreviewPanel
- Create StudioPage orchestrator that composes everything
- Wire page.tsx to re-export StudioPage
- **VERIFY**: full UI works identically — generate, preview, merge, download

### Phase 6: Add Wan Provider Adapter
Files to create: `features/generation/adapters/dashscope-wan.adapter.ts`
- Implement VideoGenerator interface for DashScope REST
- Update route wiring to select adapter based on provider param
- **VERIFY**: switch provider in UI, confirm Wan generation works

### Phase 7: Final Cleanup + Verification
- Delete dead code from original monolithic files
- Verify no circular dependencies: `npx madge --circular src/`
- Verify dependency rules: no illegal imports across boundaries
- Run full: `npx tsc --noEmit && npm run lint && npm run build`

---

## Rules During Refactoring

1. **BEHAVIOR MUST NOT CHANGE.** This is a structural refactor. The app
   must work identically before and after each phase. If you change any
   behavior, revert and explain why.

2. **One phase at a time.** Complete phase, verify, get approval. Do not
   proceed to Phase 2 until Phase 1 passes all checks.

3. **Max 5 files per phase.** If a phase requires more, split it.

4. **Re-read before editing.** The monolithic page.tsx is 530+ LOC. Read
   in chunks. Never edit from memory.

5. **Imports are the architecture.** After each phase, grep all imports
   in the changed files and verify they follow the dependency rules above.
   A single illegal import undoes the entire refactor's value.

6. **No new dependencies.** Do not add npm packages. The existing deps
   (`@google/genai`, `lucide-react`, `next`, `react`, `tailwindcss`) are
   sufficient.

7. **Test after every extraction.** Even if there are no automated tests,
   verify: does the build pass? Does the UI render? Can you generate a
   video? Can you merge?
