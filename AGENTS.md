<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Study Space — Agent Guide

## Product

Retro pixel-art focus space: Pomodoro timer, lo-fi music, ambient video backgrounds, notes/checklist, profile stats, friends + leaderboards. UI copy is **Vietnamese**. Deploy: `https://retro-studyspace.vercel.app`.

## Stack (do not downgrade)

- **Next.js 16.3** App Router · **React 19** · **JavaScript** (JSX, not TypeScript in app code)
- **Tailwind 3** + `src/app/globals.css` pixel utilities
- **Zustand 5** + `persist` (`studyspace-storage`) · cloud hydrate via `useCloudSync`
- **Supabase**: Auth, PostgreSQL, Storage (`@supabase/ssr` + `supabase-js`)
- **Three.js**: `PixelSnow` only
- **Vercel Analytics** in root layout

## Source layout

```
src/
  app/           # routes: /, /login, /setup, /space, /profile, auth/callback
  components/    # Background, Notes, PixelSnow, Sound, Timer, UI, Social
  data/          # backgrounds.js, methods.js, sounds.js (static catalogs)
  hooks/         # useTimer, useCloudSync, useAudioMixer, useLocalStorage
  lib/           # utils.js, profileSync.js, supabase/{client,server,middleware}.js
  store/         # useStore.js
supabase/migrations/  # SQL to run in Supabase SQL Editor
```

Root `src/middleware.js` → `lib/supabase/middleware.js`. Protects `/space` and `/profile`.

## Database (code-facing)

| Table | Role |
|-------|------|
| `profiles` | `total_focus_minutes`, `username`, `avatar_url`, `friend_code` |
| `user_data` | notes, checklist, `custom_backgrounds`, `custom_music` |
| `custom_methods` | user Pomodoro presets |
| `focus_logs` | completed work sessions |
| `friendships` | pending/accepted/rejected pairs |

Storage bucket: `backgrounds` — paths `{user_id}/*`, `{user_id}/music/*`, notes images under user folder.

New schema changes: add a file under `supabase/migrations/` and tell the user to run it in the SQL Editor. Do not invent tables without a migration.

## Agent rules of thumb

1. Preserve retro pixel design: VT323 (`font-pixel`), mint/cream/charcoal, `.pixel-btn`, `.pixel-window`, `.pixel-panel`.
2. Prefer extending Zustand + `useCloudSync` over ad-hoc localStorage.
3. No timer **Skip** — ranking depends on completed sessions only.
4. Custom music/backgrounds: sync through `user_data` JSON columns + Storage; mirror existing upload limits/patterns.
5. Public social data lives on `profiles` — call `ensureProfileRow` when auth user is available.
6. Read Next docs under `node_modules/next/dist/docs/` before using unfamiliar Next 16 APIs.
7. Do not commit secrets (`.env.local`). Respond to the user in Vietnamese when chatting; keep code identifiers in English.

## Cursor rules

Project rules live in `.cursor/rules/*.mdc`. Skills under `.agents/skills/` are optional design helpers — use only when the task matches.
