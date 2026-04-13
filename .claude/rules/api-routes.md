# API Routes Rules — CineGen Studio

## Stack
- **Framework**: Next.js 16 App Router (Route Handlers)
- **Location**: `src/app/api/`
- **Pattern**: `export async function POST(req: Request)`

## Routes

### POST /api/generate
Generates AI videos from scene prompts.

**Input**:
```typescript
{
  scenes: { name: string; prompt: string }[];
  provider: "google" | "wan";
  apiKey?: string;          // Client-side key, falls back to server env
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

### API Key Resolution
```typescript
const key = apiKey || process.env.GOOGLE_API_KEY;
if (!key) {
  return Response.json({ error: "No API key" }, { status: 400 });
}
```
Client key takes priority over server env. Never log API keys.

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
10. **Image reference** — check for `../scene.png` for image-to-video input
