# Harleen — 19th Birthday Interactive Keepsake

An editorial, tactile, interactive birthday keepsake built with Next.js App Router, React 19, Tailwind CSS v4, and Framer Motion. Designed as a single cohesive story across a curtain Start Gate, a 3D editorial Hero portrait stage, eight interactive chapters, and a full-bleed chapter index.

---

## Experience Architecture

The site unfolds chronologically across eight numbered chapters paired with persistent navigation, music playback, and accessible fullscreen overlays:

| Chapter | Anchor | Experience |
| :--- | :--- | :--- |
| **Gate & Hero** | `#hero` | Curtain **StartGate** (keyboard/scroll/tap entry + autoplay unlock) and **Hero3D** reactive frame with live countdown to February 16 |
| **01 · Cake** | `#cake` | **BirthdayCakeCeremony** — microphone breath detection via Web Audio API with fallback tap-to-wish candles and chime synthesis |
| **02 · Reveal** | `#reveal` | **PhotoScrollReveal** — interactive vertical drag/keyboard divider slider comparing dual editorial portraits |
| **03 · Music** | `#sound` | **TurntablePlayer** — tactile vinyl record player with audio scrubbing, Web Audio frequency reactivity, and Spotify playlist modal |
| **04 · 16 Reasons** | `#reasons` | **SixteenReasons** — deck of flippable 3D keepsake cards with favorites filtering and progress tracking |
| **05 · Memories** | `#memories` | **ThemedGalleries** & **PhotoLightbox** — category-filtered photography and video galleries paired with aspect-aware fullscreen lightbox navigation |
| **06 · Letter** | `#letter` | **ArchivalLetter** — wax-sealed parchment stationery envelope that unseals with tactile paper layering and fullscreen reading mode |
| **07 · Keepsake** | `#vault` | **MidnightVault** — HMAC session-authenticated private vault unlocked via `/api/auth/recipient` |
| **08 · Write back** | `#notes` | **GuestbookWall** — mood-tagged notes wall and submission modal backed by `/api/wishes` (Upstash/Vercel Redis or local JSON fallback) |

Supporting UI primitives:
- **MotionProvider** (`src/components/MotionProvider.tsx`) & `src/lib/motion.ts` — shared editorial cubic-bezier presets, spring configs, and global `<MotionConfig reducedMotion="user">`.
- **NavigationOverlay** (`src/components/NavigationOverlay.tsx`) — fullscreen chapter directory (`01`–`08`) with live section tracking and hover previews.
- **CustomCursor** (`src/components/CustomCursor.tsx`) — pointer-only bespoke cursor with contextual hover states (`view`, `drag`, `music`, `seal`, `card`) automatically disabled on touch/reduced-motion devices.
- **useDialogAccessibility** (`src/lib/useDialogAccessibility.ts`) — focus trapping, `Escape` closing, body scroll lock, and trigger focus restoration across all fullscreen modals.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack, Cache Components)
- **UI & Motion:** React `19.3.0`, Framer Motion `14`, Lucide React, `canvas-confetti`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`), CSS custom properties, Google Fonts via `next/font` (`Young Serif`, `Figtree`, `Reenie Beanie`)
- **Language & Tooling:** TypeScript `5`, ESLint `9` (`eslint-config-next`), `pnpm`, Playwright (Chromium E2E & visual verification)

---

## Local Setup

### Prerequisites

- Node.js 20+
- `pnpm` (`packageManager: pnpm@12.21.0`)

### Install Dependencies

```bash
pnpm install
```

### Environment Variables

Configure environment variables in `.env.local` for development or in your hosting provider for production:

| Variable | Required in Production | Purpose |
| :--- | :--- | :--- |
| `RECIPIENT_PASSCODE` | Yes | Server-side passcode verified by `/api/auth/recipient` to unlock the private Keepsake Vault (legacy fallback: `HARLEEN_ACCESS_TOKEN`). |
| `SESSION_SECRET` | Yes | Secret used to sign and verify HMAC recipient session cookies (falls back to an ephemeral dev secret outside production). |
| `ADMIN_TOKEN` | Recommended | Token (`x-admin-token` or Bearer header) authorizing privileged reads of stored wishes on `GET /api/wishes`. |
| `UPSTASH_REDIS_REST_URL` | For Redis | REST endpoint for Upstash Redis persistence and rate limiting (also accepts `KV_REST_API_URL`). |
| `UPSTASH_REDIS_REST_TOKEN` | For Redis | Bearer token for Upstash Redis (also accepts `KV_REST_API_TOKEN`). |
| `ALLOW_FILE_STORAGE` | Optional (`"true"`) | Enables local `src/data/wishes.json` persistence under `next start` when no Redis instance is configured. |
| `TRUSTED_IP_HEADER` | Optional | Header name inspected before `x-forwarded-for` / `x-real-ip` when extracting client IPs for rate limiting. |
| `NTFY_TOPIC` | Optional | Enables optional `ntfy` push notifications for secret notes / recipient activity. |
| `NTFY_ALLOW_PRIVATE_CONTENT` | Optional (`"true"`) | Opts in to including wish text in secret `ntfy` alerts. |
| `NOTIFY_PUBLIC_NOTES` | Optional (`"true"`) | Opts in to sending `ntfy` notifications for public guestbook notes. |

Never commit `.env*` secrets or personal passcodes to version control.

---

## Commands

### Development

```bash
pnpm dev
```

### Validation & Production Build

Run all repository validation checks before deploying:

```bash
pnpm check-assets          # Verifies every /media/ and /music/ reference resolves inside public/
pnpm exec tsc --noEmit     # Strict TypeScript type checking
pnpm lint                  # ESLint across app and component files
pnpm build                 # Production Next.js build
```

### Production Server & E2E Suite

Start the built server (example with local file storage enabled for standalone verification):

```bash
ALLOW_FILE_STORAGE=true \
RECIPIENT_PASSCODE="<your-passcode>" \
SESSION_SECRET="<at-least-32-char-random-secret>" \
pnpm start
```

Run the Playwright responsive, interaction, accessibility, and screenshot verification suite:

```bash
node scripts/verify-e2e.mjs
# Optionally capture full viewport/chapter/modal screenshots outside the repo:
SCREENSHOT_DIR=/tmp/harleen-screenshots node scripts/verify-e2e.mjs
```

---

## Project Structure

```text
├── scripts/
│   ├── check-assets.mjs           # Static media/audio asset integrity verifier
│   ├── take-screenshots.js        # Auxiliary screenshot capture helper
│   └── verify-e2e.mjs             # Multi-viewport Playwright E2E, a11y, and reduced-motion suite
├── src/
│   ├── app/
│   │   ├── api/auth/recipient/    # HMAC recipient session login & status endpoint
│   │   ├── api/wishes/            # Guestbook & wish persistence endpoint (Redis / JSON fallback)
│   │   ├── globals.css            # Design tokens, paper surfaces, foil accents, motion overrides
│   │   ├── layout.tsx             # Font setup, metadata, and global MotionProvider
│   │   ├── not-found.tsx          # Editorial 404 keepsake page
│   │   └── page.tsx               # Main 8-chapter composition, sticky header, and scroll telemetry
│   ├── components/                # Chapter components, overlays, cursor, and UI primitives
│   ├── data/
│   │   ├── captions.ts            # Photo and video editorial captions
│   │   ├── config.ts              # Theme configuration, dates, tracklist, and gallery categories
│   │   ├── copy.ts                # Centralized UI copy and chapter strings
│   │   ├── mediaCatalog.ts        # Typed media catalog with aspect ratios and focal crop hints
│   │   ├── mediaCatalog.json      # Generated asset dimension index
│   │   └── wishes.json            # Local fallback seed data for GuestbookWall
│   └── lib/
│       ├── motion.ts              # Shared motion easings, springs, and viewport settings
│       ├── session.ts             # Constant-time passcode comparison & HMAC session signing
│       ├── stream.ts              # Server persistence & Upstash rate-limiting helpers
│       └── useDialogAccessibility.ts
└── public/
    ├── media/                     # Curated photography (.jpg/.png/.webp) and video reels (.mp4 + posters)
    ├── music/                     # Original MP3 soundtrack & chapter companion tracks
    └── photos/                    # Auxiliary sample photo assets
```
