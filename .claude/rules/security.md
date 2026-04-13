# Security Rules — CineGen Studio

## API Key Management

### Client-Side Storage
- API key stored in `localStorage` under key `cinegen_api_key`
- Loaded on component mount via `useEffect`
- Sent to API routes in request body as `apiKey` field
- Input type `password` in the UI
- User can override server key with their own

### Server-Side Fallback
- `.env.local` contains `GOOGLE_API_KEY` for server-side default
- Parent directory `.env` contains `DASHSCOPE_API_KEY` for Wan provider
- API route resolves: `const key = apiKey || process.env.GOOGLE_API_KEY`

### CRITICAL Rules
1. **NEVER log API keys** — not in console.log, not in error messages
2. **NEVER commit .env files** — `.gitignore` already excludes `.env*`
3. **NEVER expose keys in client bundle** — keys flow through API routes only
4. **NEVER hardcode keys** — always use env vars or client input
5. **Input type password** — always mask key input in the UI

## Environment Variables

### Required (.env.local)
```
GOOGLE_API_KEY=AIza...          # Google Veo API key
```

### Optional (parent .env for CLI script)
```
DASHSCOPE_API_KEY=sk-...        # Alibaba Wan DashScope key
DASHSCOPE_BASE_URL=https://dashscope-intl.aliyuncs.com
WAN_MODEL=wan2.6-i2v-flash
GOOGLE_MODEL=veo-3.0-generate-001
```

### Rules
- Variables with `NEXT_PUBLIC_` prefix are exposed to browser — NEVER use for secrets
- All API keys must be server-side only (no `NEXT_PUBLIC_` prefix)
- `.env.local` is git-ignored and NOT deployed — use platform env vars in prod

## Input Validation

### API Route Inputs
```typescript
// ALWAYS validate before processing
if (!scenes || scenes.length === 0) {
  return Response.json({ error: "No scenes" }, { status: 400 });
}

if (!key) {
  return Response.json({ error: "No API key" }, { status: 400 });
}
```

### Prompt Sanitization
- User prompts are sent directly to AI providers — no HTML rendering
- Badge prompts are predefined constants (trusted)
- File names derived from scene names — validate for path traversal:
  ```typescript
  // Sanitize scene name for filesystem
  const safeName = scene.name.replace(/[^a-zA-Z0-9_-]/g, '');
  ```

## File System Security

### Generated Videos
- Output ONLY to `public/videos/` directory
- NEVER allow user-controlled paths outside this directory
- Validate file existence before including in concat list
- Strip query parameters from video URLs before resolving paths

### ffmpeg Execution
```typescript
// Current pattern — command injection risk via scene names
execSync(`ffmpeg -y -f concat -safe 0 -i "${listFile}" -c copy "${outPath}"`, {
  timeout: 60000,
});
```

**Hardening recommendations** (flag as follow-up):
- Sanitize all file paths used in shell commands
- Use `execFile` instead of `execSync` with string interpolation
- Validate absolute paths don't escape `public/videos/`

## Error Response Security

1. **Never expose stack traces** — return generic error messages
2. **Never expose file system paths** — only return URL paths (`/videos/...`)
3. **Never expose provider error details** — map to user-friendly messages
4. **Log errors server-side** without sensitive data

```typescript
// GOOD: Generic error to client
return Response.json({ error: "Video generation failed" }, { status: 500 });

// BAD: Leaking internals
return Response.json({ error: err.stack }, { status: 500 });
```

## Rate Limiting Awareness

### Google Veo
- 429 errors handled with exponential backoff (30s, 60s, 90s)
- Max 3 attempts per scene
- 5s delay between scene generations

### DashScope (Wan)
- No explicit rate limiting in current code
- Parallel execution for all scenes
- Monitor for 429/throttling responses

## Checklist Pre-Deploy

- [ ] No API keys in source code
- [ ] .env.local NOT committed
- [ ] No NEXT_PUBLIC_ prefix on secret variables
- [ ] Error responses don't expose internals
- [ ] Scene names sanitized for file system operations
- [ ] ffmpeg commands don't allow path traversal
- [ ] Video output constrained to public/videos/
- [ ] localStorage key name doesn't conflict with other apps
