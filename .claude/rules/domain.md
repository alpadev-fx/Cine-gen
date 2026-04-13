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

### Google Veo (Primary)
- **SDK**: `@google/genai` (GoogleGenAI class)
- **Models**: veo-3.0, veo-3.1, veo-3.1-fast, veo-3.1-lite, veo-2.0
- **Flow**: `generateVideos()` → poll `getVideosOperation()` → download
- **Rate Limiting**: 429 errors → exponential backoff (30s, 60s, 90s)
- **Polling**: 15s intervals until `operation.done === true`
- **Output**: Download via `ai.files.download()` or decode `videoBytes`
- **Safety**: Check `raiMediaFilteredCount` for content policy blocks
- **Config defaults**: aspectRatio "9:16", numberOfVideos 1, durationSeconds 8, personGeneration "allow_adult"

### Alibaba Wan (Secondary, via DashScope)
- **API**: REST (DashScope international endpoint)
- **Models**: wan2.6-i2v-flash (fast), wan2.6-i2v (quality)
- **Flow**: POST create task → GET poll status → download MP4 URL
- **Status values**: PENDING → RUNNING → SUCCEEDED | FAILED | UNKNOWN
- **Supports**: Image-to-video (requires `scene.png` reference image)
- **Config defaults**: resolution "1080P", duration 15, prompt_extend true

### Provider Selection Pattern
```typescript
// Provider determines available models
provider === "google"
  ? [veo-3.0, veo-3.1, veo-3.1-fast, veo-3.1-lite, veo-2.0]
  : [wan2.6-i2v-flash, wan2.6-i2v]
```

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
6. **API Key ↔ Provider**: API key stored in localStorage, falls back to
   server .env. Key is provider-agnostic in the UI but provider-specific
   in the API route.
7. **Image Reference**: Google Veo optionally uses `../scene.png` as image
   input if the file exists. Wan requires it for i2v models.

## Data Flow

```
User prompt + Badges → buildPrompt() → POST /api/generate
  → Google Veo SDK / Wan REST → Poll until done
  → Save MP4 to public/videos/ → Return URL
  → Update scene state → Gallery renders
  → Optional: POST /api/concat → ffmpeg merge → Final cut
```
