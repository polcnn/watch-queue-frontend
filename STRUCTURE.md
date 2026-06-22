# Frontend Structure

Tech: Next.js 16 · React 19 · TypeScript · Tailwind v4 · Shadcn (radix-vega) · Redux Toolkit · Redux Saga · Axios

## Directory Layout

```
frontend/src/
│
├── app/
│   ├── layout.tsx                   # Root layout — wraps with StoreProvider + Toaster
│   ├── providers.tsx                # Client-side providers (Redux store)
│   ├── globals.css                  # Tailwind v4 @import + @theme inline {} color tokens
│   ├── page.tsx                     # / → renders AppShell with Browse tab active
│   └── queue/
│       └── page.tsx                 # /queue → renders AppShell with Queue tab active
│
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx             # Root shell — fetches content + queue on mount; renders Header, Sidebar, BottomNav, and the active view
│   │   ├── Header.tsx               # Logo + LocaleSwitcher + UserSelector (all screens); logo + search row (desktop, md:flex)
│   │   ├── Sidebar.tsx              # Desktop-only (md:flex) — nav links + GenreFilter
│   │   └── BottomNav.tsx            # Mobile-only (md:hidden) — Browse | My Queue tabs; fixed at bottom
│   │
│   ├── user/
│   │   └── UserSelector.tsx         # Shadcn DropdownMenu — 3 preset users + custom ID input
│   │
│   ├── catalog/
│   │   ├── BrowseView.tsx           # Mobile search row (md:hidden) + ContentGrid
│   │   ├── ContentGrid.tsx          # Skeleton / error state (ErrorState + Retry) / empty state / 2–4 col grid of ContentCards
│   │   ├── ContentCard.tsx          # Card with thumbnail, metadata, and 3-state queue button
│   │   ├── GenreFilter.tsx          # Horizontal scrollable Badge pills — "All" + genre names
│   │   └── SearchBar.tsx            # Debounced 300ms search; per-user history in localStorage; Popover autocomplete
│   │
│   ├── queue/
│   │   ├── QueueView.tsx            # "Up Next" (QUEUED/amber) + "Watched" (WATCHED/green) sections; ErrorState on fetch failure
│   │   └── QueueItem.tsx            # Compact row — thumbnail, title, metadata, queue button
│   │
│   ├── common/
│   │   ├── ErrorState.tsx           # Reusable error display — LucideIcon + message + optional Retry button
│   │   └── LocaleSwitcher.tsx       # EN / TH pill sliding toggle — bg-muted capsule with sliding bg-background indicator; mounted in Header
│   │
│   └── ui/                          # Shadcn primitives — do NOT edit manually
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dropdown-menu.tsx
│       ├── field.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── scroll-area.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── skeleton.tsx
│       └── sonner.tsx
│
├── store/
│   ├── index.ts                     # makeStore — configures Redux + Saga middleware; exports AppDispatch, useAppDispatch, useAppSelector
│   ├── reducers.ts                  # combineReducers — register new slices here
│   ├── saga.ts                      # rootSaga — register new sagas here
│   ├── StoreProvider.tsx            # Client component — wraps children with Redux Provider
│   │
│   ├── content/
│   │   ├── key.ts                   # CONTENT_FETCH_ACTION string constant
│   │   ├── api.ts                   # Axios call — GET /content
│   │   ├── action.ts                # contentActions — merges slice.actions + saga createActions
│   │   ├── slice.ts                 # contentSlice — { items: Content[], fetchStatus: IAsyncState }
│   │   ├── saga.ts                  # fetchContentSaga — takeEvery CONTENT_FETCH_ACTION
│   │   └── selector.ts              # selectAllContent, selectFilteredContent(search, genre) — factory
│   │
│   ├── queue/
│   │   ├── key.ts                   # QUEUE_FETCH_ACTION, QUEUE_UPDATE_ACTION, QUEUE_REMOVE_ACTION
│   │   ├── api.ts                   # Axios calls — GET /queue/:userId, PUT, DELETE
│   │   ├── action.ts                # queueActions — merges slice.actions + saga createActions
│   │   ├── slice.ts                 # queueSlice — { items: QueueMap, pending: string[], fetchStatus }
│   │   ├── saga.ts                  # fetchQueueSaga, updateStateSaga (optimistic), removeItemSaga (optimistic)
│   │   └── selector.ts              # selectQueueState(id), selectIsPending(id), selectQueuedItems(items), selectWatchedItems(items) — factories
│   │
│   ├── user/
│   │   ├── action.ts                # userActions.setUser — persists to localStorage("wq-userId")
│   │   ├── slice.ts                 # userSlice — { userId: string }
│   │   └── selector.ts              # selectUserId
│   │
│   ├── ui/
│   │   ├── action.ts                # uiActions — setActiveTab, setSearchQuery, setActiveGenre
│   │   ├── slice.ts                 # uiSlice — { activeTab, searchQuery, activeGenre }
│   │   └── selector.ts              # selectActiveTab, selectSearchQuery, selectActiveGenre
│   │
│   └── locale/
│       ├── action.ts                # localeActions.setLocale
│       ├── slice.ts                 # localeSlice — { locale: "en" | "th" }
│       └── selector.ts              # selectLocale
│
├── hooks/
│   ├── useLocale.ts                 # Returns { locale, t(key) } — reads from locale Redux slice
│   └── useSearchHistory.ts          # Per-user search history in localStorage — read, save, clear
│
├── services/
│   └── instance.ts                  # Axios instance with baseURL from env; throws { statusCode } on error
│
├── i18n/
│   ├── config.ts                    # i18n setup
│   ├── en.json                      # English strings
│   └── th.json                      # Thai strings
│
├── types/
│   ├── content.types.ts             # Content interface
│   ├── queue.types.ts               # QueueState, QueueItemState, QueueItem, QueueMap, QUEUE_STATES, UNSAVED/QUEUED/WATCHED constants
│   └── store.types.ts               # IAsyncState, IAsyncStateError
│
├── constants/
│   ├── locale.constants.ts          # Locale strings ("en", "th")
│   ├── search.constants.ts          # SEARCH_DEBOUNCE_MS = 300
│   ├── store.constants.ts           # asyncState default shape
│   ├── ui.constants.ts              # Tab names, default genre
│   └── user.constants.ts            # Preset users (Alice, Bob, Charlie), localStorage key
│
├── config/
│   └── env.ts                       # Typed env accessor — only place process.env is read
│
├── lib/
│   ├── format.ts                    # Duration formatter, rating formatter
│   └── utils.ts                     # cn() — Tailwind class merge (clsx + tailwind-merge)
│
├── utils/
│   └── redux/
│       ├── createAction.ts          # Typed createAction wrapper
│       └── defaultSagaRoutine/      # Reusable get/create saga helpers
│
├── proxy.ts                         # Next.js 16 proxy (replaces middleware) — export named `proxy`
│
└── tests/
    ├── content.selector.test.ts
    ├── queue.saga.test.ts
    ├── queue.selector.test.ts
    ├── queue.slice.test.ts
    └── search.history.test.ts
```

## Store Slice Rules

Each feature slice in `src/store/<feature>/` follows this contract:

| File | Purpose | Rule |
|---|---|---|
| `key.ts` | Action type string constants for saga-driven actions | One constant per saga trigger |
| `api.ts` | Axios calls — imports `instance` from `@/services/instance` | Never import a service wrapper |
| `action.ts` | `<feature>Actions` — merges `slice.actions` + saga `createAction`s | Single dispatch source for components |
| `slice.ts` | `createSlice` — state shape + reducers | Never imported directly by components |
| `saga.ts` | `takeEvery` wired to API calls; optimistic update pattern | Imports `en.json` for toast strings (no hooks) |
| `selector.ts` | `createSelector` factory functions | Factory pattern — call inside `useAppSelector` |

## Redux Store Slices

| Slice | State shape | Key actions |
|---|---|---|
| `locale` | `{ locale: "en" \| "th" }` | `setLocale` |
| `user` | `{ userId: string }` | `setUser` — persists to `localStorage("wq-userId")` |
| `ui` | `{ activeTab, searchQuery, activeGenre }` | `setActiveTab`, `setSearchQuery`, `setActiveGenre` |
| `content` | `{ items: Content[], fetchStatus: IAsyncState }` | `fetch` (saga) |
| `queue` | `{ items: QueueMap, pending: string[], fetchStatus: IAsyncState }` | `fetch`, `updateState`, `remove` (sagas, optimistic) |

## Queue State Machine

```
UNSAVED ──[click]──► QUEUED   PUT /queue/:userId/:contentId { state: "QUEUED" }
QUEUED  ──[click]──► WATCHED  PUT /queue/:userId/:contentId { state: "WATCHED" }
WATCHED ──[click]──► UNSAVED  DELETE /queue/:userId/:contentId
```

`UNSAVED` is client-only — no row exists in the database. The button is disabled while `selectIsPending(contentId)` is true.

**Optimistic flow:**
1. Snapshot `prevState`
2. Dispatch `optimisticUpdate` / `optimisticRemove` immediately
3. Call API
4. Success → `toast.success`
5. Failure → dispatch `revertUpdate(prevState)` + `toast.error`

## User Switch Flow

Always dispatch these three in order:

```ts
dispatch(userActions.setUser(newId))
dispatch(queueActions.reset())
dispatch(queueActions.fetch({ userId: newId }))
```

## Component Rules

- All visible strings via `useLocale().t(key)` — never hard-coded in JSX
- Custom components use `export default` — named exports are for utilities, hooks, types, constants only
- Always use Shadcn primitives (`Button`, `Input`, `Select`, etc.) — never raw HTML elements
- Arrow functions only — no `function` keyword declarations
- Double quotes for all strings
- `any` is forbidden — use `unknown` + type guards
- Environment variables accessed only through `src/config/env.ts`

## Responsive Layout

| Breakpoint | Nav | Search + Genre | Grid |
|---|---|---|---|
| `< md` (mobile) | `BottomNav` (fixed) | Inside `BrowseView` | 2 columns |
| `≥ md` (desktop) | `Sidebar` (120px left) | `Header` desktop row | 4 columns (≥ 1024px) |

## Data Flow

```
AppShell (mount)
  ├── dispatch(contentActions.fetch())  ──► GET /content
  └── dispatch(queueActions.fetch())   ──► GET /queue/:userId

User action (ContentCard / QueueItem button click)
  └── dispatch(queueActions.updateState / remove)
        └── saga: optimisticUpdate → PUT or DELETE /queue/:userId/:contentId → revert on failure

Search input (SearchBar)
  └── debounce 300ms → dispatch(uiActions.setSearchQuery)
        └── selectFilteredContent(query, genre) re-memoises → ContentGrid re-renders

Genre pill (GenreFilter)
  └── dispatch(uiActions.setActiveGenre) → same selector path
```

## Dev Commands

```bash
npm run dev            # Next.js dev server (NODE_ENV=development)
npm run build          # Production build
npm start              # Serve production build
npm test               # Jest — all tests
npm run lint           # ESLint check
npm run lint:fix       # ESLint autofix
```
