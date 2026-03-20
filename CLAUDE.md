# Football Learning Platform — Claude Rules

## Project Overview
Interactive football-themed learning platform for children aged 6–11.
Combines educational activities (quizzes, mini-games) with gamification.

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + Framer Motion (animations)
- **CMS**: Sanity.io (content management)
- **Backend/Auth**: Supabase (database, authentication)
- **Deploy**: Vercel

## Project Structure
```
src/
├── app/              # Next.js App Router pages
│   ├── dashboard/    # user dashboard
│   ├── quiz/         # quiz pages
│   ├── badges/       # badge collection
│   └── login/        # authentication
├── components/
│   ├── ui/           # reusable UI components
│   ├── layout/       # header, footer, nav
│   ├── quiz/         # quiz engine components
│   └── gamification/ # points, badges, progress bar
├── lib/
│   ├── supabase.ts   # Supabase client
│   └── sanity.ts     # Sanity client
├── types/index.ts    # shared TypeScript types
└── hooks/            # custom React hooks
```

## Design System (MUST BE FOLLOWED ACROSS ALL MODULES)

> Visual consistency is the top priority. Every new module MUST use the tokens and components defined below — do not introduce new values without a strong reason.

### Color Palette
```
Primary:    #16A34A (green-600)  — main brand, buttons, highlights
Secondary:  #F59E0B (amber-400)  — accents, stars, rewards
Danger:     #EF4444 (red-500)    — wrong answers, errors
Background: #F0FDF4 (green-50)   — page background
Card:       #FFFFFF              — card background
Text:       #1F2937 (gray-800)   — body text
TextLight:  #6B7280 (gray-500)   — secondary text
```

### Typography
```
Font family : Inter (default Next.js) — do not change
Heading 1   : text-3xl font-extrabold
Heading 2   : text-2xl font-bold
Heading 3   : text-xl font-semibold
Body        : text-base font-normal
Small       : text-sm font-normal
All child-facing text must be at least text-base — never use text-xs for main content
```

### Spacing & Radius
```
Card padding   : p-6
Item gap       : gap-4 (default), gap-6 (between sections)
Border radius  : rounded-2xl (card), rounded-xl (button), rounded-full (badge/avatar)
Shadow         : shadow-md (card), shadow-lg (modal/popup)
```

### Standard UI Components
Always use components from `src/components/ui/` — do NOT recreate similar components elsewhere:
- `Button` — the only button component, variants: `primary`, `secondary`, `danger`
- `Card` — standard wrapper for all cards
- `Badge` — for displaying badges/rewards
- `ProgressBar` — for progress tracking
- `Modal` — for popups/dialogs

### Animations (Framer Motion)
```
Page transition : fade + slide up (y: 20 → 0, opacity: 0 → 1, duration: 0.3)
Button hover    : scale: 1.05, duration: 0.15
Card enter      : stagger 0.1s between cards
Correct answer  : bounce + green color
Wrong answer    : shake + red color
```

### Icons
- Use **emoji** for decorative child-facing icons (ball, star, trophy)
- Use **Heroicons** (included in Next.js) for functional icons (close, arrow, menu)
- Do not mix two different icon libraries

---

## Coding Rules

### General
- Always use **TypeScript** — no `any` types
- Use types from `src/types/index.ts`, extend if needed
- Prefer **functional components** with hooks
- Use **named exports**, not default exports (except pages)
- Keep components small and focused — one responsibility per file
- Before creating a new component, **always check** if one already exists in `src/components/ui/`

### Styling
- Use **only** the color, spacing, and typography values from the Design System above
- Do not hardcode arbitrary colors (e.g. `bg-[#123456]`) — use the defined Tailwind tokens
- Animations via **Framer Motion** must follow the spec above — do not introduce animations with a different feel
- Always **responsive**: mobile-first, test at 375px, 768px, 1280px

### Components
- All reusable UI components go in `src/components/ui/`
- Quiz-specific components go in `src/components/quiz/`
- Gamification components (points, badges, progress) go in `src/components/gamification/`
- Before building a new component, read existing ones first to stay visually consistent

### Data & API
- Use Supabase client from `src/lib/supabase.ts` — do not instantiate new clients
- Use Sanity client from `src/lib/sanity.ts` — do not instantiate new clients
- All database types must match `src/types/index.ts`
- Never expose secrets — all env vars must be prefixed `NEXT_PUBLIC_` only for client-safe values

### Child Safety
- No external links without `rel="noopener noreferrer"`
- No third-party tracking scripts
- No personal data collection beyond what's needed for auth
- All user-generated content must be validated

### Performance
- Use `next/image` for all images
- Use `next/link` for all internal navigation
- Lazy load heavy components with `dynamic()` from Next.js

## Dev Commands
```bash
npm run dev      # start dev server (port 3000)
npm run build    # production build
npm run lint     # run ESLint
```

## Environment Variables
See `.env.local` — never commit this file.
Required:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
