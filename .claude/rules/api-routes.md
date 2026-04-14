# API Routes Rules — CineGen Studio

## Stack
- **Framework**: Fastify 5 (separate process, port 3200)
- **Location**: `src/features/<feature>/<feature>.fastify.ts`
- **Pattern**: Fastify plugin (`export default async function routes(fastify: FastifyInstance)`)
- **Registration**: `src/server/index.ts` imports and registers each feature route
- **Proxy**: Next.js rewrites `/api/*` → `http://localhost:3200/api/*` (transparent)

## Routes

### CRUD Routes (DB-backed)
- `GET /api/providers` — List active providers with models and key status
- `POST /api/providers` — Create provider
- `PUT /api/providers/[id]` — Update provider
- `DELETE /api/providers/[id]` — Delete provider
- `GET /api/api-keys` — List keys (masked), filter by `?providerId=`
- `POST /api/api-keys` — Save key for a provider
- `PUT /api/api-keys/[id]` — Update key
- `DELETE /api/api-keys/[id]` — Delete key
- `GET /api/projects` — List projects
- `POST /api/projects` — Create project with default scene
- `GET /api/projects/[id]` — Get project with scenes and merged videos
- `PUT /api/projects/[id]` — Update project name
- `DELETE /api/projects/[id]` — Delete project (cascades)
- `POST /api/scenes` — Add scene to project
- `PUT /api/scenes/[id]` — Update scene (name, prompt, status, badges)
- `DELETE /api/scenes/[id]` — Delete scene

### POST /api/generate
Generates AI videos from scene prompts.

**Input**:
```typescript
{
  scenes: { name: string; prompt: string }[];
  provider: "google" | "wan" | "runway" | "luma" | "zsky";
  apiKey?: string;          // Optional fallback, DB key takes priority
  model?: string;           // Override model selection
}
```

**Output**:
```typescript
{
  results: {
    name: string;
    url: string | null;     // /videos/<name>.mp4?t=<timestamp>
    status: "done" | "filtered" | "error";
    error?: string;
  }[];
}
```

**Flow**:
1. Validate input (scenes array, API key availability)
2. Ensure `public/videos/` directory exists
3. For each scene sequentially:
   a. Call `ai.models.generateVideos()` with retry on 429
   b. Poll `ai.operations.getVideosOperation()` every 15s
   c. Check for RAI content filtering
   d. Download video via `ai.files.download()` or decode base64
   e. Save to `public/videos/<scene-name>.mp4`
4. 5s delay between scenes to avoid rate limits
5. Return all results

### POST /api/concat
Merges multiple videos using ffmpeg.

**Input**:
```typescript
{
  videos: string[];   // Array of video URLs (e.g., "/videos/scene-01.mp4?t=...")
}
```

**Output**:
```typescript
{
  url: string;   // "/videos/final.mp4?t=<timestamp>"
}
```

**Flow**:
1. Validate ≥2 videos
2. Strip query params, resolve to absolute paths
3. Verify each file exists
4. Write ffmpeg concat list file
5. Execute `ffmpeg -y -f concat -safe 0 -i list -c copy output`
6. Clean up temp list file
7. Return URL with cache-buster

## Patterns to Follow

### API Key Resolution (via ProviderConfigResolver port)
```typescript
// Generation feature has its own port — no cross-feature imports
const resolved = await providerResolver.resolve(input.provider, input.apiKey);
// Resolution chain inside PrismaProviderConfigAdapter:
// 1. DB: Prisma query for provider's stored key
// 2. Env var: provider-specific fallback
// 3. Request body: optional override
```
DB key takes priority. Never log API keys.

### Rate Limit Retry
```typescript
for (let attempt = 0; attempt < 3; attempt++) {
  try {
    operation = await ai.models.generateVideos({ ... });
    break;
  } catch (err: any) {
    if (err?.status === 429 && attempt < 2) {
      await sleep((attempt + 1) * 30000);  // 30s, 60s backoff
      continue;
    }
    throw err;
  }
}
```

### Polling Pattern
```typescript
while (!operation.done) {
  await sleep(15000);
  try {
    operation = await ai.operations.getVideosOperation({ operation });
  } catch {
    // Retry silently on poll error
  }
}
```

### File I/O in Routes
- Use Node.js `fs` (readFileSync, writeFileSync, existsSync)
- Use `path.join(process.cwd(), "public", "videos", ...)` for output
- Use `mkdirSync(outDir, { recursive: true })` to ensure directory
- NEVER use relative paths — always resolve from `process.cwd()`

## Rules

1. **Always return JSON** — even on errors, return `{ error: string }`
2. **Status codes**: 400 for input errors, 500 for server errors
3. **No streaming** — video generation is async polling, not SSE
4. **Sequential scenes** — process one at a time with delay between
5. **Cache busting** — always append `?t=${Date.now()}` to video URLs
6. **No PII logging** — never log API keys or full prompts in production
7. **Timeout awareness** — ffmpeg concat has 60s timeout, video gen can take minutes
8. **File cleanup** — always delete temp files (concat-list.txt) in finally blocks
9. **Content filtering** — check `raiMediaFilteredCount` and return `filtered` status
10. **Provider dispatch** — resolve via ProviderConfigResolver port, select correct adapter
11. **Thin routes** — route handlers only parse HTTP + call use-case + return response
12. **Feature isolation** — each `.fastify.ts` lives in its feature folder, not a central `routes/` dir
13. **DI** — inject adapters at server startup (composition root in `src/server/index.ts`)
