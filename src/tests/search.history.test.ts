import {
  storageKey,
  loadHistory,
  saveHistory,
  buildUpdatedHistory,
  filterHistory,
} from "@/hooks/useSearchHistory"

// ── localStorage mock ──────────────────────────────────────────
const store: Record<string, string> = {}
const localStorageMock = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => {
    store[k] = v
  },
  removeItem: (k: string) => {
    delete store[k]
  },
  clear: () => {
    Object.keys(store).forEach((k) => delete store[k])
  },
}
Object.defineProperty(global, "localStorage", { value: localStorageMock })

beforeEach(() => localStorageMock.clear())

// ── storageKey ─────────────────────────────────────────────────
describe("storageKey", () => {
  it("returns prefixed key for userId", () => {
    expect(storageKey("alice")).toBe("wq-search-history-alice")
  })
})

// ── loadHistory ────────────────────────────────────────────────
describe("loadHistory", () => {
  it("returns empty array when nothing stored", () => {
    expect(loadHistory("alice")).toEqual([])
  })

  it("returns stored array", () => {
    localStorage.setItem("wq-search-history-alice", JSON.stringify(["action", "drama"]))
    expect(loadHistory("alice")).toEqual(["action", "drama"])
  })

  it("returns empty array on invalid JSON", () => {
    localStorage.setItem("wq-search-history-alice", "not-json")
    expect(loadHistory("alice")).toEqual([])
  })

  it("returns empty array when stored value is not an array", () => {
    localStorage.setItem("wq-search-history-alice", JSON.stringify({ foo: "bar" }))
    expect(loadHistory("alice")).toEqual([])
  })

  it("filters out non-string entries", () => {
    localStorage.setItem(
      "wq-search-history-alice",
      JSON.stringify(["valid", 42, null, "also-valid"])
    )
    expect(loadHistory("alice")).toEqual(["valid", "also-valid"])
  })
})

// ── saveHistory ────────────────────────────────────────────────
describe("saveHistory", () => {
  it("persists array to localStorage", () => {
    saveHistory("alice", ["comedy", "thriller"])
    expect(localStorage.getItem("wq-search-history-alice")).toBe(
      JSON.stringify(["comedy", "thriller"])
    )
  })

  it("isolates by userId", () => {
    saveHistory("alice", ["action"])
    saveHistory("bob", ["drama"])
    expect(loadHistory("alice")).toEqual(["action"])
    expect(loadHistory("bob")).toEqual(["drama"])
  })
})

// ── buildUpdatedHistory ────────────────────────────────────────
describe("buildUpdatedHistory", () => {
  it("prepends new query to front", () => {
    expect(buildUpdatedHistory("comedy", ["action"], 10)).toEqual(["comedy", "action"])
  })

  it("moves duplicate to front instead of duplicating", () => {
    expect(buildUpdatedHistory("action", ["comedy", "action", "drama"], 10)).toEqual([
      "action",
      "comedy",
      "drama",
    ])
  })

  it("trims list to max", () => {
    const current = Array.from({ length: 10 }, (_, i) => `item${i}`)
    const result = buildUpdatedHistory("new", current, 10)
    expect(result).toHaveLength(10)
    expect(result[0]).toBe("new")
  })

  it("handles empty current list", () => {
    expect(buildUpdatedHistory("action", [], 10)).toEqual(["action"])
  })
})

// ── filterHistory ──────────────────────────────────────────────
describe("filterHistory", () => {
  const history = ["avatar films", "comedy", "action hero", "drama"]

  it("returns all items when input is empty", () => {
    expect(filterHistory(history, "")).toEqual(history)
  })

  it("filters case-insensitively by substring", () => {
    expect(filterHistory(history, "act")).toEqual(["action hero"])
  })

  it("returns empty array when nothing matches", () => {
    expect(filterHistory(history, "xyz")).toEqual([])
  })

  it("trims input before matching", () => {
    expect(filterHistory(history, "  comedy  ")).toEqual(["comedy"])
  })
})
