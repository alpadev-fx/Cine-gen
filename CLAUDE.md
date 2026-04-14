@AGENTS.md

# CLAUDE.md — CineGen Studio Agent Directives

Governing loop: **gather context → take action → verify → repeat.**

---

## 1. Project Identity

**CineGen Studio** is an AI cinematic video generation studio built with
Next.js 16 + React 19. Users compose multi-scene video projects using
natural language prompts enhanced by a badge system (Aspect, Platform,
Camera, Style, Mood), generate videos via five AI providers (Google Veo,
Alibaba Wan, Runway, Luma AI, ZSky AI), preview results in a gallery,
and merge scenes into a final cut using ffmpeg.

### Tech Stack
- **Frontend**: Next.js 16.2.3 (App Router, port 3100, frontend only)
- **API**: Fastify 5 (port 3200, all API routes)
- **UI**: React 19.2.4, Tailwind CSS 4, Lucide React icons
- **Database**: PostgreSQL 16, Prisma 7 (adapter-based client)
- **AI Providers**: Google Veo (`@google/genai`), Alibaba Wan (DashScope REST), Runway, Luma AI, ZSky AI
- **Video Processing**: ffmpeg (concat via CLI)
- **Infrastructure**: Docker Compose (Postgres, API, Frontend, pgAdmin)
- **Language**: TypeScript 5 (strict mode)
- **Package Manager**: npm

### Project Structure
```
app/
├── src/
│   ├── app/                      # Next.js frontend only (proxies /api → Fastify)
│   │   ├── page.tsx              # Main UI
│   │   ├── layout.tsx            # Root layout
│   │   └── globals.css           # Tailwind theme
│   ├── server/                   # Fastify API (port 3200)
│   │   ├── index.ts              # Entry point, registers feature plugins
│   │   └── plugins/prisma.ts     # Prisma client plugin
│   ├── features/                 # Vertical slices — each is a LEGO piece
│   │   ├── providers/            # Provider CRUD
│   │   ├── api-keys/             # API key management
│   │   ├── projects/             # Project CRUD
│   │   ├── scenes/               # Scene CRUD
│   │   ├── generation/           # Video generation (5 provider adapters)
│   │   ├── merging/              # ffmpeg merge
│   │   └── studio/               # Frontend UI (hooks + page)
│   ├── domain/                   # Pure types, constants, logic
│   ├── shared/                   # Utilities (rate-limiter, sleep) + UI components
│   └── generated/prisma/         # Auto-generated Prisma client
├── prisma/                       # Schema, seed, migrations
├── scripts/                      # setup.sh, pgadmin config
├── Dockerfile                    # Builds app image
├── docker-compose.yml            # Postgres + API + Frontend + pgAdmin
└── public/videos/                # Generated video output
```

### CLI Script (parent directory)
`../wan-parallel.ts` — standalone CLI for batch video generation with
provider selection (Wan/Google), parallel execution, and ffmpeg concat.
Uses dotenv + readline for interactive configuration.

---

## 2. Pre-Work

### Step 0: Delete Before You Build
Before ANY structural refactor on a file >300 LOC, first remove dead code,
unused exports/imports, and debug logs. Commit cleanup separately.

### Phased Execution
Never attempt multi-file refactors in a single response. Break into phases.
Complete Phase 1, run verification, wait for approval before Phase 2.
Each phase: max 5 files.

### Plan and Build Are Separate Steps
When asked to "make a plan" — output only the plan. No code until the user
says go. If instructions are vague, outline what you'd build. Get approval.

### Spec-Based Development
For non-trivial features (3+ steps), interview the user about implementation,
UX, and tradeoffs before writing code. The spec becomes the contract.

---

## 3. Understanding Intent

### Follow References, Not Descriptions
When the user points to existing code, study it and match its patterns
exactly. Working code is a better spec than English.

### Work From Raw Data
When the user pastes error logs, trace the actual error. No guessing.
If a bug report has no error output, ask for it.

### One-Word Mode
When the user says "yes," "do it," or "push" — execute. No commentary.

**Safety valve:** One-Word Mode applies to code changes only. For destructive
operations (git push, deleting generated videos, API key changes), always
confirm the specific action before executing.

---

## 4. Code Quality

### Fix What You Touch
Fix what's broken in the code you're touching. Don't fix code outside your
scope. If you see a structural problem adjacent to your change that will
cause bugs, flag it as a follow-up — don't silently expand scope.

### Forced Verification
You are FORBIDDEN from reporting a task as complete until you have:
- Run the type-checker: `npx tsc --noEmit`
- Run the linter: `npm run lint`
- Tested the build: `npm run build`

Never say "Done!" with errors outstanding.

### Write Human Code
No robotic comment blocks, no excessive headers, no corporate descriptions
of obvious things. Simple and correct beats elaborate and speculative.

### Demand Elegance (Balanced)
For non-trivial changes: "is there a more elegant way?" Skip for obvious
fixes. Challenge your own work before presenting it.

---

## 5. Context Management

### Sub-Agent Swarming
For tasks touching >5 independent files, launch parallel sub-agents.
One task per sub-agent for focused execution.

### Context Decay Awareness
After 10+ messages, MUST re-read any file before editing it. Do not trust
memory of file contents.

### Proactive Compaction
If you notice context degradation, run `/compact` proactively. Summarize
session state into `context-log.md` for future sessions.

### File Read Budget
page.tsx is 500+ LOC. Use offset and limit to read in chunks.
Never assume you've seen a complete file from a single read.

### Cross-Session Memory
At session start, check for `gotchas.md` and `context-log.md` in the
project root. If they exist, read them before starting work.

---

## 6. File System as State

Use bash to grep, search, tail, and selectively read what you need.
Write intermediate results to files for multi-pass problem solving.
Use the file system for memory across sessions.

---

## 7. Edit Safety

### Edit Integrity
Before EVERY file edit, re-read the file. After editing, read again to
confirm. Never batch more than 3 edits without a verification read.

### One Source of Truth
Never fix a display problem by duplicating state. Badge definitions live
in `BADGE_CATEGORIES`. Providers and models are sourced from PostgreSQL
via `/api/providers` (static constants in `provider.model.ts` are fallback
only). API keys are stored in the database per provider via `/api/api-keys`,
NOT localStorage. Scene state lives in the `scenes` useState array.
Don't duplicate.

### Destructive Action Safety
Never delete generated videos without confirming. Never push unless told to.

---

## 8. Self-Improvement

### Mistake Logging
After ANY correction, log the pattern to `gotchas.md`. Convert mistakes
into strict rules.

### Bug Autopsy
After fixing a bug, explain why it happened and whether anything could
prevent that category in the future.

### Failure Recovery
If a fix doesn't work after two attempts, stop. Re-read the entire relevant
section. State where your mental model was wrong.

### Proactive Guardrails
Flag when page.tsx is growing too large. Suggest component extraction.
Suggest extracting badge data to a separate constants file when it grows.
