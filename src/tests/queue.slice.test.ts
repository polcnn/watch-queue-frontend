import { queueSlice } from "@/store/queue/slice"
import type { QueueMap } from "@/types/queue.types"
import type { IAsyncState } from "@/types/store.types"

const { reducer, actions } = queueSlice

const makeInitialState = () => ({
  items: {} as QueueMap,
  pending: [] as string[],
  fetchStatus: {
    isLoading: false,
    isSuccess: false,
    isFailure: false,
  } as IAsyncState,
})

// ─────────────────── State Machine Transitions ───────────────────

describe("queue slice — state machine transitions", () => {
  describe("UNSAVED → QUEUED (optimisticUpdate)", () => {
    it("adds contentId with QUEUED state when not previously in map", () => {
      const state = reducer(makeInitialState(), actions.optimisticUpdate({ contentId: "c1", state: "QUEUED" }))
      expect(state.items["c1"]).toBe("QUEUED")
    })
  })

  describe("QUEUED → WATCHED (optimisticUpdate)", () => {
    it("updates existing QUEUED entry to WATCHED", () => {
      const base = { ...makeInitialState(), items: { c1: "QUEUED" as const } }
      const state = reducer(base, actions.optimisticUpdate({ contentId: "c1", state: "WATCHED" }))
      expect(state.items["c1"]).toBe("WATCHED")
    })
  })

  describe("WATCHED → UNSAVED (optimisticRemove)", () => {
    it("removes the contentId key from items map", () => {
      const base = { ...makeInitialState(), items: { c1: "WATCHED" as const } }
      const state = reducer(base, actions.optimisticRemove({ contentId: "c1" }))
      expect(state.items).not.toHaveProperty("c1")
    })
  })

  describe("full cycle: UNSAVED → QUEUED → WATCHED → UNSAVED", () => {
    it("transitions through all three states correctly", () => {
      let state = makeInitialState()

      // UNSAVED → QUEUED
      state = reducer(state, actions.optimisticUpdate({ contentId: "c1", state: "QUEUED" }))
      expect(state.items["c1"]).toBe("QUEUED")

      // QUEUED → WATCHED
      state = reducer(state, actions.optimisticUpdate({ contentId: "c1", state: "WATCHED" }))
      expect(state.items["c1"]).toBe("WATCHED")

      // WATCHED → UNSAVED (remove)
      state = reducer(state, actions.optimisticRemove({ contentId: "c1" }))
      expect(state.items).not.toHaveProperty("c1")
    })
  })

  describe("multiple items are tracked independently", () => {
    it("updating one item does not affect others", () => {
      const base = { ...makeInitialState(), items: { c1: "QUEUED" as const, c2: "WATCHED" as const } }
      const state = reducer(base, actions.optimisticUpdate({ contentId: "c1", state: "WATCHED" }))
      expect(state.items["c1"]).toBe("WATCHED")
      expect(state.items["c2"]).toBe("WATCHED")
    })
  })
})

// ─────────────────── Optimistic Rollback ───────────────────

describe("queue slice — optimistic rollback (revertUpdate)", () => {
  it("removes item when prevState is UNSAVED (revert an add)", () => {
    const base = { ...makeInitialState(), items: { c1: "QUEUED" as const } }
    const state = reducer(base, actions.revertUpdate({ contentId: "c1", prevState: "UNSAVED" }))
    expect(state.items).not.toHaveProperty("c1")
  })

  it("restores previous QUEUED state when reverting a WATCHED transition", () => {
    const base = { ...makeInitialState(), items: { c1: "WATCHED" as const } }
    const state = reducer(base, actions.revertUpdate({ contentId: "c1", prevState: "QUEUED" }))
    expect(state.items["c1"]).toBe("QUEUED")
  })

  it("restores previous WATCHED state when reverting a remove", () => {
    const base = { ...makeInitialState(), items: {} }
    const state = reducer(base, actions.revertUpdate({ contentId: "c1", prevState: "WATCHED" }))
    expect(state.items["c1"]).toBe("WATCHED")
  })
})

// ─────────────────── Pending (Race Condition Guard) ───────────────────

describe("queue slice — pending set (race condition guard)", () => {
  it("addPending registers a contentId as in-flight", () => {
    const state = reducer(makeInitialState(), actions.addPending("c1"))
    expect(state.pending).toContain("c1")
  })

  it("addPending is idempotent — same id is not duplicated", () => {
    let state = reducer(makeInitialState(), actions.addPending("c1"))
    state = reducer(state, actions.addPending("c1"))
    expect(state.pending.filter((id) => id === "c1")).toHaveLength(1)
  })

  it("removePending clears the in-flight marker", () => {
    let state = reducer(makeInitialState(), actions.addPending("c1"))
    state = reducer(state, actions.removePending("c1"))
    expect(state.pending).not.toContain("c1")
  })

  it("removePending does not affect other pending ids", () => {
    let state = reducer(makeInitialState(), actions.addPending("c1"))
    state = reducer(state, actions.addPending("c2"))
    state = reducer(state, actions.removePending("c1"))
    expect(state.pending).not.toContain("c1")
    expect(state.pending).toContain("c2")
  })
})

// ─────────────────── Fetch Status ───────────────────

describe("queue slice — fetch status", () => {
  it("setFetchPending marks isLoading true", () => {
    const state = reducer(makeInitialState(), actions.setFetchPending())
    expect(state.fetchStatus.isLoading).toBe(true)
    expect(state.fetchStatus.isSuccess).toBe(false)
  })

  it("setFetchFulfilled normalises QueueItem array into QueueMap", () => {
    const items = [
      { userId: "alice", contentId: "c1", state: "QUEUED" as const, updatedAt: "2026-01-01" },
      { userId: "alice", contentId: "c2", state: "WATCHED" as const, updatedAt: "2026-01-02" },
    ]
    const state = reducer(makeInitialState(), actions.setFetchFulfilled(items))
    expect(state.items).toEqual({ c1: "QUEUED", c2: "WATCHED" })
    expect(state.fetchStatus.isSuccess).toBe(true)
    expect(state.fetchStatus.isLoading).toBe(false)
  })

  it("setFetchFulfilled with empty array clears the queue map", () => {
    const base = { ...makeInitialState(), items: { c1: "QUEUED" as const } }
    const state = reducer(base, actions.setFetchFulfilled([]))
    expect(state.items).toEqual({})
  })

  it("setFetchFailed marks isFailure with the error payload", () => {
    const error = { message: "Network error", statusCode: 0 }
    const state = reducer(makeInitialState(), actions.setFetchFailed(error))
    expect(state.fetchStatus.isFailure).toBe(true)
    expect(state.fetchStatus.error).toEqual(error)
    expect(state.fetchStatus.isLoading).toBe(false)
  })
})

// ─────────────────── Reset ───────────────────

describe("queue slice — reset", () => {
  it("clears all items and pending when user switches", () => {
    const populated = {
      items: { c1: "QUEUED" as const, c2: "WATCHED" as const },
      pending: ["c1"],
      fetchStatus: { isLoading: false, isSuccess: true, isFailure: false, error: undefined },
    }
    const state = reducer(populated, actions.reset())
    expect(state.items).toEqual({})
    expect(state.pending).toEqual([])
    expect(state.fetchStatus.isSuccess).toBe(false)
  })
})
