# Frontend Rules — CineGen Studio

## Stack
- **Framework**: Next.js 16 App Router (frontend only, proxies `/api` to Fastify)
- **React**: 19.2.4 with hooks
- **Styling**: Tailwind CSS 4 (`@theme inline` in globals.css)
- **Icons**: Lucide React
- **State**: React useState/useRef/useEffect (no external state lib)
- **Data**: All data fetched from Fastify API via `/api/*` (proxied by Next.js rewrites)

## Architecture

Currently a single-page app in `src/app/page.tsx` with `"use client"`.

### Layout: Three-Panel Design
```
┌──────────┬─────────────────────┬──────────┐
│ Sidebar  │   Main Editor       │ Preview  │
│ 280px    │   flex-1            │ 320px    │
│          │                     │ (cond.)  │
│ - Brand  │ - Scene cards       │ - Video  │
│ - Config │ - Prompt textareas  │ - DL btn │
│ - Gallery│ - Badge selectors   │          │
│ - Actions│                     │          │
└──────────┴─────────────────────┴──────────┘
```

- **Sidebar** (`aside`, 280px): Brand header, settings drawer, video gallery, action buttons
- **Main** (`main`, flex-1): Scene cards with prompts and badge selectors
- **Preview** (`aside`, 320px): Conditional panel when a video is selected

## Component Patterns

### Current Internal Components (in page.tsx)
- `Loader` — animated dots indicator
- `StatusDot` — scene status indicator
- `Dropdown` — custom select with outside-click handling
- `Home` — main page component (default export)

### When Extracting Components
If page.tsx exceeds 600 LOC, extract to `src/components/`:
```
src/components/
├── scene-card.tsx          # Scene editor card with badges
├── badge-selector.tsx      # Badge category row
├── video-gallery.tsx       # Sidebar gallery
├── settings-drawer.tsx     # Provider/model/key config
├── preview-panel.tsx       # Video preview sidebar
├── dropdown.tsx            # Reusable dropdown
└── loader.tsx              # Loading indicator
```

### State Management
State is distributed across custom hooks in `features/studio/hooks/`:
```typescript
// useScenes
scenes: Scene[]             // Core data — all scene objects

// useProvider (data from /api/providers)
providers: ProviderOption[] // From database via API
provider: string            // "google" | "wan" | "runway" | "luma" | "zsky"
model: string               // Active model identifier
models: ModelOption[]       // Models for current provider (from DB)
apiKey: string              // Temp input for saving to DB
hasKey: boolean             // Whether provider has a key in DB
showSettings: boolean       // Settings drawer visibility

// useGeneration
isGenerating: boolean       // Global generation lock

// useMerging
isMerging: boolean          // Merge in progress
mergedUrl: string|null      // Final cut video URL

// usePreview
selectedVideo: string|null  // Gallery selection
```

**Rule**: When extracting components, pass state via props. Don't introduce
a state management library unless the app grows to 10+ components with
shared state.

## Tailwind CSS 4 Theme

### Theme Tokens (defined in globals.css `@theme inline`)
```css
--color-bg: #212121;           /* Card backgrounds */
--color-bg-dark: #171717;      /* Sidebar, panels */
--color-bg-darker: #0d0d0d;   /* Page background */
--color-bg-light: #2f2f2f;    /* Hover states, badges */
--color-bg-hover: #3a3a3a;    /* Active hover */
--color-border: rgba(255,255,255,0.08);        /* Default borders */
--color-border-strong: rgba(255,255,255,0.15); /* Hover/focus borders */
--color-text: #ececec;         /* Primary text */
--color-text-dim: #b4b4b4;    /* Secondary text */
--color-text-muted: #767676;  /* Tertiary/label text */
--color-accent: #10a37f;       /* Primary action color (green) */
--color-accent-hover: #1a7f64; /* Accent hover state */
```

### Usage Rules
- ALWAYS use theme tokens: `bg-bg-dark`, `text-text-muted`, `border-border`
- NEVER hardcode hex colors in components
- Exception: semantic Tailwind colors for status (`emerald-400`, `red-400`, `amber-400`)
- Font sizes: Use Tailwind scale (`text-xs`, `text-sm`, `text-[10px]`, `text-[11px]`)
- Labels: `text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted`

### Custom CSS Classes (globals.css)
- `.loader-dot` — pulsing animation for loading indicator
- `.animate-in` — fade-in + translateY entrance animation
- Custom scrollbar styling (thin, transparent track, rgba thumb)

## UI Patterns

### Scene Cards
```
┌────────────────────────────────────────┐
│ 01  scene-name              ● status ✕ │  ← Header
│                                        │
│ [Prompt textarea, 4 rows]              │  ← Prompt
│                                        │
│ ─────────────────────────────          │
│ ASPECT  [9:16] [16:9] [1:1] ...       │  ← Badges
│ PLATFORM [TikTok] [Reels] ...         │
│ CAMERA  [Hollywood] [Drone] ...       │
│ STYLE   [Ultra Real] [Anime] ...      │
│ MOOD    [Epic] [Intimate] ...         │
│                                        │
│ ⚠ Error message if any                │  ← Error
└────────────────────────────────────────┘
```

### Badge Toggle Logic
```typescript
function toggleBadge(sceneId, badge, category) {
  // If already active → remove
  // If exclusive category → remove others in category, add this one
  // If non-exclusive → just add
}
```

### Gallery Video Thumbnails
- Play on mouse enter, pause + reset on mouse leave
- Ring-2 accent border when selected
- Gradient overlay at bottom with scene name
- Play icon overlay on hover

### Dropdown Component
- Custom implementation (not native select)
- Outside-click detection via `useRef` + `useEffect`
- Supports label + description per option
- Chevron rotation animation on open/close

## Reglas de Frontend

1. **"use client"** — page.tsx must be client component (uses hooks, DOM events)
2. **No SSR data fetching** — all data comes from client-side fetch to API routes
3. **API keys** — stored in PostgreSQL per provider, managed via `/api/api-keys`
4. **Responsive** — currently desktop-only fixed layout. If adding mobile, use Tailwind breakpoints
5. **Accessibility** — use semantic HTML, button elements (not div onClick), proper labels
6. **Video elements** — always include `muted playsInline` for inline preview
7. **Animation** — use `.animate-in` class for entrance animations, CSS transitions for hover states
8. **No external UI lib** — no shadcn, no Radix, no MUI. Custom components only.
9. **Icon convention** — Lucide React, import individual icons, use `size` and `strokeWidth` props
