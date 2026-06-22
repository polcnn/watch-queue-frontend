# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Version: Next.js 16.2.9

### Breaking changes from your training data

- **Middleware is now called Proxy.** The file is `proxy.ts` (or `src/proxy.ts`), and the exported function must be named `proxy`, not `middleware`. The `config.matcher` export works the same way.
- **Tailwind CSS v4** — no `tailwind.config.ts`. All theme customization goes in `globals.css` via `@theme inline {}`. No `theme.extend` object.
- **Shadcn style: `radix-vega`** — this is not the default `new-york` or `default` style from your training data. Component output may differ.
- **React 19** — use `use()` for async in Server Components, not `await` at the top level of components.

### File conventions (App Router)

- Route files: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`
- API routes: `app/api/.../route.ts` — export named functions `GET`, `POST`, `PUT`, `DELETE`
- Proxy: `src/proxy.ts` — export named function `proxy` (NOT default, NOT `middleware`)
- Client components: add `'use client'` directive at the top

### What this project uses

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind v4, Shadcn (radix-vega), Lucide icons, Axios
- **State:** Redux Toolkit + Redux Saga
- **Backend:** Express 5, better-sqlite3, TypeScript (separate `backend/` directory)
- **Styling:** Tailwind v4 via `@import "tailwindcss"` in globals.css — no config file

### Shadcn components

Install via: `npx shadcn add <component>` from the `frontend/` directory. Components land in `src/components/ui/`. Do NOT hand-write Shadcn primitives.

### Environment variables

- Client-side: must be prefixed `NEXT_PUBLIC_`
- Access through `src/config/env.ts` — never read `process.env` directly in components

**Files (all in `frontend/`):**

| File | Committed | Purpose |
|------|-----------|---------|
| `.env.example` | Yes | Template — lists every required variable; copy to `.env.development` to get started |
| `.env.development` | No (gitignored) | Local dev overrides — created from `.env.example` |
| `.env.production` | No (gitignored) | Production values — set via hosting platform env config, not committed |

**Variables:**

| Variable | Example value | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | `YOUR_API_BASE_URL_HERE` | Base URL for the Express backend API |

## Coding Conventions

### 1. Arrow Functions

Always use arrow function syntax. Never use `function` keyword declarations.

```ts
// correct
const MyComponent = () => { ... }
const handleClick = () => { ... }
const fetchData = async () => { ... }

// wrong
function MyComponent() { ... }
function handleClick() { ... }
```

### 2. Quotes

Always use double quotes `"` for strings. Single quotes `'` are not allowed except inside JSX attribute strings where double quotes would conflict.

```ts
// correct
import { foo } from "bar"
const label = "Hello"

// wrong
import { foo } from 'bar'
const label = 'Hello'
```

### 3. Import Order

Imports must be grouped and ordered as follows. No blank lines between groups. Keep each group alphabetically sorted.

1. React / Next.js core (e.g. `react`, `next/*`)
2. Third-party libraries (e.g. `axios`, `lucide-react`, `redux`)
3. Internal aliases — store, hooks, services (e.g. `@/store/*`, `@/hooks/*`, `@/services/*`)
4. Internal aliases — components (e.g. `@/components/*`)
5. Internal aliases — types, config, utils, i18n (e.g. `@/types/*`, `@/config/*`, `@/lib/*`, `@/i18n/*`)
6. Relative imports (e.g. `./foo`, `../bar`)

```ts
// correct
import { useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { BookmarkPlus } from "lucide-react"
import { useQueue } from "@/hooks/useQueue"
import { Button } from "@/components/ui/button"
import { ContentCard } from "@/components/common/ContentCard"
import type { Content } from "@/types/content.types"
```

### 4. Shadcn Components

Always prefer Shadcn UI components over custom HTML elements. Never write raw `<button>`, `<input>`, `<select>`, `<dialog>`, `<label>`, etc. when a Shadcn equivalent exists.

- Install with: `npx shadcn add <component>` from the `frontend/` directory
- Components live in `src/components/ui/` — do NOT hand-write or edit them
- Compose app components from Shadcn primitives, not the other way around

```tsx
// correct
import { Button } from "@/components/ui/button"
<Button variant="outline">Add to Queue</Button>

// wrong
<button className="...">Add to Queue</button>
```

### 5. Custom Component Exports

Custom components (in `components/common/` and `app/`) must use `export default`. Named exports are reserved for utilities, hooks, types, and constants — never for React components.

```tsx
// correct
const ContentCard = () => { ... }
export default ContentCard

// wrong
export const ContentCard = () => { ... }
```

### 6. i18n — No Hard-coded Text

Every visible string shown to the user must come from the i18n translation system. Hard-coding text directly in JSX or component logic is strictly forbidden.

- Translation files: `src/i18n/en.json`, `src/i18n/th.json`
- Access via the `useLocale` hook which exposes a `t(key)` function
- Every key used in code must exist in both `en.json` and `th.json`

```tsx
// correct
const { t } = useLocale()
<Button>{t("queue.addToQueue")}</Button>
<p>{t("catalog.noResults")}</p>

// wrong
<Button>Add to Queue</Button>
<p>No results found</p>
```

### 7. TypeScript — No `any`

`any` is strictly forbidden. Use `unknown` for truly unknown values, narrow with type guards, and define explicit interfaces for all data shapes.

```ts
// correct
const handleError = (error: unknown) => { ... }
const data = response.data as { message?: string } | undefined

// wrong
const handleError = (error: any) => { ... }
const data = response.data as any
```

### 8. State Management — Redux Toolkit + Redux Saga

Each feature slice lives in `src/store/<feature>/` and follows this structure:

| File | Purpose |
|------|---------|
| `key.ts` | Action type string constants (saga-driven actions only) |
| `api.ts` | Axios calls using `instance` from `@/services/instance` |
| `action.ts` | Single export `<feature>Actions` — combines `slice.actions` + saga trigger `createAction`s |
| `slice.ts` | `createSlice` with `extraReducers` for async states |
| `saga.ts` | `takeEvery` wired to `defaultSagaRoutine` helpers |
| `selector.ts` | `createSelector` functions |

**Rules:**
- Import the axios `instance` directly — never use a wrapper service object
- Async flow (API calls): define action key in `key.ts` → `createAction` in `action.ts` → handle in saga → update state via `extraReducers`
- Sync flow (local state): define reducer in `slice.ts` → expose via `slice.actions` in `action.ts`
- `action.ts` is the single source of truth for dispatching — components never import from `slice.ts` directly
- Use `createAction<T>()` in `slice.ts` `extraReducers` for fulfilled/rejected cases so RTK knows the payload type
- Register new slices in `src/store/reducers.ts` and new sagas in `src/store/saga.ts`

```ts
// correct — dispatching from a component
import { authActions } from "@/store/auth/action"
dispatch(authActions.signin({ email, password }))
dispatch(authActions.signout())

// wrong — importing slice directly in a component
import { authSlice } from "@/store/auth/slice"
dispatch(authSlice.actions.signout())
```

### 9. Existing Store Slices

| Slice | State shape | Key actions |
|-------|-------------|-------------|
| `auth` | IAsyncState | `signin`, `signout` |
| `locale` | `{ locale: string }` | `setLocale` |
| `user` | `{ userId: string }` | `setUser` — persists to `localStorage("wq-userId")` |
| `ui` | `{ activeTab, searchQuery, activeGenre }` | `setActiveTab`, `setSearchQuery`, `setActiveGenre` |
| `content` | `IAsyncState & { items: Content[] }` | `fetch` (saga) |
| `queue` | `{ items: QueueMap, pending: string[], fetchStatus }` | `fetch`, `updateState`, `remove` (sagas, optimistic) |

**User switch flow** — always dispatch these three in order:
```ts
dispatch(userActions.setUser(newId))       // persist to localStorage
dispatch(queueActions.reset())             // clear queue state
dispatch(queueActions.fetch({ userId: newId })) // reload from API
```

**Queue state machine:**
```
UNSAVED →[click]→ QUEUED   (PUT /queue/:userId/:contentId { state: "QUEUED" })
QUEUED  →[click]→ WATCHED  (PUT /queue/:userId/:contentId { state: "WATCHED" })
WATCHED →[click]→ UNSAVED  (DELETE /queue/:userId/:contentId)
```
Optimistic: update Redux first, call API, revert + `toast.error` on failure.
Race condition guard: button `disabled` while `selectIsPending(contentId)` is true.

### 10. Component Tree

```
src/components/
  layout/
    AppShell.tsx     — root shell; fetches content + queue on mount
    Header.tsx       — logo + LocaleSwitcher + UserSelector; desktop search row (hidden md:flex)
    Sidebar.tsx      — desktop nav + genre filter (hidden md:flex)
    BottomNav.tsx    — mobile tab bar (md:hidden)
  user/
    UserSelector.tsx — DropdownMenu: 3 presets + custom ID input
  common/
    ErrorState.tsx   — reusable error display: LucideIcon + message + optional Retry button; used by ContentGrid and QueueView
    LocaleSwitcher.tsx — EN / TH pill sliding toggle; mounted in Header (visible on all pages, mobile + desktop)
  catalog/
    BrowseView.tsx   — mobile search row (md:hidden) + ContentGrid
    ContentCard.tsx  — card with 3-state queue button
    ContentGrid.tsx  — loading skeleton / error state (with Retry) / empty / grid states
    GenreFilter.tsx  — horizontal scrollable Badge pills
    SearchBar.tsx    — debounced (300ms) search input with per-user search history autocomplete (localStorage, Enter to save, Popover dropdown)
  queue/
    QueueView.tsx    — "Up Next" (amber) + "Watched" (green) sections; error state with Retry on fetch failure
    QueueItem.tsx    — compact row with same queue button logic as ContentCard
```

**Responsive rules:**
- Mobile (`< md`): `Header` + `BottomNav` nav; `BrowseView` owns the search/genre row
- Desktop (`≥ md`): `Sidebar` owns nav + genre filter; `Header` desktop row owns search/genre

### 11. Factory Selectors

`selectFilteredContent`, `selectQueuedItems`, and `selectWatchedItems` are factory functions — they return a memoised selector when called with arguments. Call them inside `useAppSelector`:

```ts
// correct
const items = useAppSelector(selectFilteredContent(searchQuery, activeGenre))
const queued = useAppSelector(selectQueuedItems(contentItems))

// wrong — calling without useAppSelector
const items = selectFilteredContent(searchQuery, activeGenre)(store.getState())
```

### 12. i18n in Sagas

Sagas cannot use React hooks. To access translation strings in a saga, import the locale JSON directly:

```ts
import en from "@/i18n/en.json"
toast.error(en.queue.updateError)
```

Do not hard-code English strings in saga files.
