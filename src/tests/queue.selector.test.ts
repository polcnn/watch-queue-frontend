import {
  selectItemState,
  selectIsPending,
  selectQueuedItems,
  selectWatchedItems,
} from "@/store/queue/selector"
import type { RootState } from "@/store/reducers"
import type { Content } from "@/types/content.types"

const makeContent = (overrides: Partial<Content> = {}): Content => ({
  id: "c1",
  title: "Inception",
  genre: "Sci-Fi",
  thumbnail: null,
  duration: 148,
  year: 2010,
  rating: 8.8,
  ...overrides,
})

const makeQueueState = (
  items: Record<string, "QUEUED" | "WATCHED"> = {},
  pending: string[] = [],
): RootState["queue"] => ({
  items,
  pending,
  fetchStatus: { isLoading: false, isSuccess: false, isFailure: false, error: undefined },
})

const makeRootState = (queue: RootState["queue"]): RootState =>
  ({ queue } as unknown as RootState)

// ─────────────────── selectItemState ───────────────────

describe("selectItemState", () => {
  it("returns the stored state for a known contentId", () => {
    const state = makeRootState(makeQueueState({ c1: "QUEUED" }))
    expect(selectItemState("c1")(state)).toBe("QUEUED")
  })

  it("returns WATCHED for a watched item", () => {
    const state = makeRootState(makeQueueState({ c1: "WATCHED" }))
    expect(selectItemState("c1")(state)).toBe("WATCHED")
  })

  it("returns UNSAVED (default) when contentId is not in the map", () => {
    const state = makeRootState(makeQueueState({}))
    expect(selectItemState("unknown")(state)).toBe("UNSAVED")
  })
})

// ─────────────────── selectIsPending ───────────────────

describe("selectIsPending", () => {
  it("returns true when contentId is in the pending list", () => {
    const state = makeRootState(makeQueueState({}, ["c1"]))
    expect(selectIsPending("c1")(state)).toBe(true)
  })

  it("returns false when contentId is not in the pending list", () => {
    const state = makeRootState(makeQueueState({}, ["c2"]))
    expect(selectIsPending("c1")(state)).toBe(false)
  })

  it("returns false when pending list is empty", () => {
    const state = makeRootState(makeQueueState({}, []))
    expect(selectIsPending("c1")(state)).toBe(false)
  })
})

// ─────────────────── selectQueuedItems ───────────────────

describe("selectQueuedItems", () => {
  const content = [
    makeContent({ id: "c1" }),
    makeContent({ id: "c2", title: "Parasite" }),
    makeContent({ id: "c3", title: "Breaking Bad" }),
  ]

  it("returns only content items that are in QUEUED state", () => {
    const state = makeRootState(makeQueueState({ c1: "QUEUED", c2: "WATCHED" }))
    const result = selectQueuedItems(content)(state)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("c1")
  })

  it("returns empty array when no items are QUEUED", () => {
    const state = makeRootState(makeQueueState({ c1: "WATCHED" }))
    const result = selectQueuedItems(content)(state)
    expect(result).toHaveLength(0)
  })

  it("returns all items when all are QUEUED", () => {
    const state = makeRootState(makeQueueState({ c1: "QUEUED", c2: "QUEUED", c3: "QUEUED" }))
    const result = selectQueuedItems(content)(state)
    expect(result).toHaveLength(3)
  })

  it("does not include UNSAVED items (those absent from map)", () => {
    const state = makeRootState(makeQueueState({}))
    const result = selectQueuedItems(content)(state)
    expect(result).toHaveLength(0)
  })
})

// ─────────────────── selectWatchedItems ───────────────────

describe("selectWatchedItems", () => {
  const content = [
    makeContent({ id: "c1" }),
    makeContent({ id: "c2", title: "Parasite" }),
  ]

  it("returns only content items that are in WATCHED state", () => {
    const state = makeRootState(makeQueueState({ c1: "QUEUED", c2: "WATCHED" }))
    const result = selectWatchedItems(content)(state)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("c2")
  })

  it("returns empty array when no items are WATCHED", () => {
    const state = makeRootState(makeQueueState({ c1: "QUEUED", c2: "QUEUED" }))
    const result = selectWatchedItems(content)(state)
    expect(result).toHaveLength(0)
  })
})
