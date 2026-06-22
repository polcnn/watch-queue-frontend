# Frontend Design

## Overview

A Next.js 16 single-page app for browsing a video catalog and managing a per-user watch queue. Two views — Browse and My Queue — presented in a responsive shell that adapts between mobile and desktop layouts.

---

## Visual System

### Theme

Shadcn **zinc light** with hardcoded hex values. CSS variables are not used for color tokens — hardcoding prevents host dark mode from bleeding through.

### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#fff` | Page background |
| `card` | `#fafafa` | Card surface |
| `card2` | `#f4f4f5` | Alternate card surface, skeleton |
| `border` | `#e4e4e7` | Card borders, dividers |
| `fg` | `#09090b` | Primary text |
| `muted-fg` | `#71717a` | Secondary text (metadata, labels) |
| `muted` | `#a1a1aa` | Placeholder, disabled |
| `primary` | `#18181b` | Buttons, active nav |
| `primary-fg` | `#fafafa` | Text on primary buttons |

### Queue State Colors

| State | Background | Border | Text |
|---|---|---|---|
| `QUEUED` | `#fef3c7` (amber-100) | `#fcd34d` (amber-300) | `#b45309` (amber-700) |
| `WATCHED` | `#dcfce7` (green-100) | `#86efac` (green-300) | `#15803d` (green-700) |

### Type Scale

| Size | Usage |
|---|---|
| 10px | Duration chip, tiny timestamps |
| 11px | Badges, section labels, nav labels, genre list, muted metadata |
| 12px | Card titles, queue item titles, inputs, primary UI text |
| 13px | Dropdown user names, search input |
| 14px | Desktop sidebar logo |
| 16px | Mobile header logo |

---

## Layout

### Responsive Strategy

Two breakpoints — mobile (`< md`) and desktop (`≥ md`). The layout shell flips entirely rather than progressively adapting, because mobile and desktop navigation patterns are fundamentally different (bottom tab bar vs. sidebar).

### Mobile Layout

```
┌────────────────────────────────┐
│  Header (logo + locale + user) │
├────────────────────────────────┤
│                         │
│  Content area           │
│  (Browse / Queue)       │
│                         │
├─────────────────────────┤
│  BottomNav (Browse | Q) │  ← 48px, fixed
└─────────────────────────┘
```

- `Header`: logo + `LocaleSwitcher` (pill toggle) + `UserSelector` dropdown
- `BottomNav`: two tabs — Browse and My Queue — fixed at bottom
- Toast notifications sit at `bottom: 72px` (above the nav bar)
- Search bar and genre filter live inside `BrowseView` on mobile

### Desktop Layout

```
┌────────┬──────────────────────────────┐
│        │ Header                       │
│        │ (logo + locale + user)       │
│Sidebar ├──────────────────────────────┤
│(120px) │ Header search row (md:flex)  │
│nav     ├──────────────────────────────┤
│genre   │                              │
│        │ Content area                 │
│        │                              │
└────────┴──────────────────────────────┘
```

- `Sidebar`: fixed 120px left column — nav links, genre filter (no logo)
- `Header`: logo + `LocaleSwitcher` + `UserSelector` on all screen sizes; desktop-only second row adds search bar and genre filter inline (`md:flex`, browse page only)
- `BottomNav` is hidden (`md:hidden`)
- Content grid expands to 4 columns at `≥ 1024px`

---

## Content Grid

- 2-column card grid on mobile
- 4-column card grid on desktop (≥ 1024px)
- Loading state: skeleton cards in same grid layout
- Empty state: centered message when no results match
- Error state: `ErrorState` component — icon + message + Retry button

---

## Error States

Shared `ErrorState` component (`components/common/ErrorState.tsx`) used by `ContentGrid` and `QueueView`.

| Prop | Type | Purpose |
|---|---|---|
| `icon` | `LucideIcon` | `WifiOff` for network errors, `AlertCircle` for server errors |
| `message` | `string` | Pre-translated string from `t()` |
| `onRetry` | `() => void` (optional) | Re-dispatches the fetch action |

Error type is detected via `error?.statusCode === 0` (network) vs non-zero (server).

---

## Queue State Machine

Three states cycle on button click. `UNSAVED` is a client-only concept — no row is stored in the database for an unsaved item.

```
UNSAVED ──[click]──► QUEUED  (amber)
                        │
                     [click]
                        │
                        ▼
                    WATCHED  (green)
                        │
                     [click]
                        │
                        ▼
                    UNSAVED  (no badge)
```

Button label and color change to reflect the current state. The button is disabled while a request is in flight (race condition guard via `pending` list in Redux).

---

## Optimistic UI

Queue mutations update Redux state before the API responds:

1. Snapshot `prevState`
2. Apply the next state immediately (`optimisticUpdate` / `optimisticRemove`)
3. Call the API
4. On success: show `toast.success`
5. On failure: revert to `prevState` (`revertUpdate`) + `toast.error`

This makes queue interactions feel instant on good connections and recovers gracefully on failure.

---

## User System

No authentication. Three preset users (Alice, Bob, Charlie) plus a custom ID input. The active user is selected via:

- **Mobile**: `UserSelector` Shadcn `Select` dropdown in the header
- **Desktop**: inline avatar switcher in the sidebar

User ID persists to `localStorage("wq-userId")` on change. Switching users triggers:
1. `userActions.setUser(newId)` — persists
2. `queueActions.reset()` — clears stale queue state
3. `queueActions.fetch({ userId: newId })` — loads the new user's queue

---

## Search

- Debounced 300ms — avoids filtering on every keystroke
- Searches title (case-insensitive) — handled by the backend `?search=` param
- Per-user search history stored in `localStorage` — Popover autocomplete on focus, Enter to save an entry
- History is scoped per user ID so switching users shows their own history

---

## Toast Notifications

Provided by Sonner. All messages come from the i18n system — no hard-coded strings in sagas.

| Event | Type |
|---|---|
| Added to queue | success |
| Marked as watched | success |
| Removed from queue | success |
| API error (5xx) | error |
| Network error (offline) | error |

Position: above the mobile bottom nav (`bottom: 72px`). Auto-dismiss after 2.5s.

---

## i18n

English (`en`) and Thai (`th`) supported. The active locale is stored in Redux (`locale` slice). Components access strings via the `useLocale` hook's `t(key)` function. Sagas — which cannot use hooks — import `en.json` directly.

Every visible string must exist in both `en.json` and `th.json`. Hard-coding visible text in components is forbidden.

The `LocaleSwitcher` is a pill sliding toggle in the `Header` — a `bg-muted` capsule with a `bg-background shadow-sm` indicator that slides to the active locale. No dropdown; the binary nature of the control is expressed directly in the layout.

---

## Architecture Decisions

### Redux Toolkit + Redux Saga

RTK handles synchronous state and slice definition. Sagas handle all async flows (API calls) using `takeEvery` — this keeps components free of async logic and makes side effects independently testable.

Optimistic UI requires saga-level control: snapshot → update → call → revert-on-failure. This flow is difficult to express cleanly with RTK Query or `createAsyncThunk` alone, making Saga the right tool here.

### Factory Selectors

`selectFilteredContent`, `selectQueuedItems`, and `selectWatchedItems` are factory functions — they accept arguments and return a memoised `createSelector` result. Components call them inside `useAppSelector`:

```ts
const items = useAppSelector(selectFilteredContent(searchQuery, activeGenre))
```

This avoids re-creating selectors on every render while still allowing per-call memoisation.

### Single Dispatch Source (`action.ts`)

Each slice exposes a single `<feature>Actions` object that merges `slice.actions` with saga-trigger `createAction` calls. Components import only from `action.ts` — never from `slice.ts` directly. This keeps the public API stable even if the underlying slice structure changes.

### Tailwind v4

No `tailwind.config.ts`. All theme customization is declared in `globals.css` via `@theme inline {}`. Color tokens are defined there and referenced by utility classes throughout the app.
