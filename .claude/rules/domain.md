# Domain Rules — CineGen Studio (AI Video Generation)

## Business Domain

CineGen Studio generates cinematic AI videos from text prompts. Users
compose multi-scene projects, enhance prompts with visual badges, generate
videos through AI providers, preview results, and merge scenes into a
final cut.

## Core Concepts

### Scene
The fundamental unit of work. Each scene has:
- `id`: unique string identifier
- `name`: user-editable label (e.g., "scene-01")
- `prompt`: text prompt describing the video content
- `status`: lifecycle state (see below)
- `videoUrl`: path to generated MP4 (null until done)
- `error`: error message if generation failed
- `activeBadges`: array of badge labels currently applied

### Scene Status Workflow
```
idle → generating → done | filtered | error
```
- **idle**: Scene created, awaiting generation
- **generating**: API call in progress, polling for result
- **done**: Video generated successfully, videoUrl populated
- **filtered**: Content blocked by provider safety policy (RAI filter)
- **error**: Generation failed (API error, timeout, rate limit)

Status is TERMINAL for `done`, `filtered`, `error`. Reset to `idle` only
on explicit re-generation.

### Badge System
Badges enhance the base prompt with predefined cinematographic instructions.
Organized into categories:

| Category   | Exclusive? | Purpose                                    |
|------------|------------|--------------------------------------------|
| Aspect     | Yes        | Aspect ratio (9:16, 16:9, 1:1, 4:5, 4:3)  |
| Platform   | Yes        | Optimize for platform (TikTok, Reels, etc.) |
| Camera     | No         | Camera technique (Hollywood, Drone, POV...) |
| Style      | No         | Visual style (Ultra Real, Cyberpunk, Anime) |
| Mood       | No         | Emotional tone (Epic, Intimate, Suspense)   |

**Exclusive categories**: Only one badge can be active at a time.
**Non-exclusive**: Multiple badges can stack.

Badge prompts are PREPENDED to the user's scene prompt in `buildPrompt()`.

## AI Providers

Providers and models are stored in **PostgreSQL** and loaded via
`/api/providers`. The generation route resolves the correct adapter
based on the `provider` field in the request.

### Google Veo
- **Adapter**: `google-veo.adapter.ts` (SDK: `@google/genai`)
- **Models**: veo-3.0, veo-3.1, veo-3.1-fast, veo-3.1-lite, veo-2.0
- **Flow**: `generateVideos()` → poll `getVideosOperation()` → download
- **Rate Limiting**: 429 → exponential backoff (30s, 60s, 90s)
- **Config defaults**: aspectRatio "9:16", durationSeconds 8

### Alibaba Wan (DashScope)
- **Adapter**: `wan-dashscope.adapter.ts` (REST)
- **Models**: wan2.1-t2v-turbo, wan2.1-t2v-plus, wan2.6-t2v (text-to-video)
- **Flow**: POST create task → GET poll status → download MP4
- **Status values**: PENDING → RUNNING → SUCCEEDED | FAILED | UNKNOWN
- **Config defaults**: resolution "1080P", duration 5, prompt_extend true

### Runway
- **Adapter**: `runway.adapter.ts` (REST)
- **Models**: gen4_turbo
- **Flow**: POST `/image_to_video` (text-only) → poll `/tasks/{id}` → download
- **Config defaults**: ratio mapped from aspectRatio, duration 5

### Luma AI (Dream Machine)
- **Adapter**: `luma.adapter.ts` (REST)
- **Models**: ray-2, ray-flash-2
- **Flow**: POST `/generations` → poll → download from `assets.video`
- **States**: dreaming → completed | failed
- **Config defaults**: resolution "1080p", duration "5s"

### ZSky AI
- **Adapter**: `zsky.adapter.ts` (REST, synchronous)
- **Models**: zsky-default
- **Flow**: POST `/video/generate` → returns MP4 directly (no polling)
- **Free tier**: works without API key

### Provider Selection
Providers are loaded from the database. The generation route uses a
switch on `provider` value to instantiate the correct adapter.
All adapters implement the `VideoGenerator` port interface.

## Video Processing

### ffmpeg Concat
- Used to merge multiple scene videos into a single "final cut"
- Creates a temp `concat-list.txt` with `file '<absolute_path>'` entries
- Runs `ffmpeg -y -f concat -safe 0 -i list.txt -c copy output.mp4`
- `-c copy` = stream copy (no re-encoding), fast but requires same codec
- Temp file cleaned up after concat
- **Timeout**: 60s for concat operation

### Output Directory
- All generated videos: `public/videos/<scene-name>.mp4`
- Merged video: `public/videos/final.mp4`
- Directory auto-created if missing

## Cross-Domain Rules

1. **Badge ↔ Prompt**: Badges modify the prompt, NOT the generation config.
   Badge prompts are pure text prepended to user prompt.
2. **Provider ↔ Model**: Changing provider resets model to provider default.
3. **Scene ↔ Video**: One scene produces exactly one video. Re-generation
   overwrites the previous video file.
4. **Gallery ↔ Status**: Only scenes with `status === "done"` appear in gallery.
5. **Merge ↔ Gallery**: Merge requires ≥2 completed scenes. Uses gallery order.
6. **API Key ↔ Provider**: API keys stored in PostgreSQL per provider.
   Resolution order: DB (Prisma) → env var → request body fallback.

## Data Flow

```
User prompt + Badges → buildPrompt() → POST /api/generate
  → Resolve provider from DB → Select adapter (Veo/Wan/Runway/Luma/ZSky)
  → Resolve API key (DB → env → request) → Generate + poll
  → Save MP4 to public/videos/ → Return URL
  → Update scene state → Gallery renders
  → Optional: POST /api/concat → ffmpeg merge → Final cut
```
