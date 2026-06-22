import { selectFilteredContent, selectGenres } from "@/store/content/selector"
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

const makeRootState = (items: Content[]): RootState =>
  ({
    content: {
      items,
      isLoading: false,
      isSuccess: true,
      isFailure: false,
      error: undefined,
    },
  } as unknown as RootState)

const catalog = [
  makeContent({ id: "c1", title: "Inception", genre: "Sci-Fi" }),
  makeContent({ id: "c2", title: "Parasite", genre: "Drama" }),
  makeContent({ id: "c3", title: "Breaking Bad", genre: "Drama" }),
  makeContent({ id: "c4", title: "Interstellar", genre: "Sci-Fi" }),
]

// ─────────────────── selectFilteredContent ───────────────────

describe("selectFilteredContent", () => {
  it("returns all items when search is empty and genre is All", () => {
    const state = makeRootState(catalog)
    const result = selectFilteredContent("", "All")(state)
    expect(result).toHaveLength(4)
  })

  it("filters by partial title search (case-insensitive)", () => {
    const state = makeRootState(catalog)
    const result = selectFilteredContent("inter", "All")(state)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe("Interstellar")
  })

  it("search is case-insensitive", () => {
    const state = makeRootState(catalog)
    const upperResult = selectFilteredContent("INC", "All")(state)
    const lowerResult = selectFilteredContent("inc", "All")(state)
    expect(upperResult).toEqual(lowerResult)
  })

  it("filters by exact genre", () => {
    const state = makeRootState(catalog)
    const result = selectFilteredContent("", "Drama")(state)
    expect(result).toHaveLength(2)
    expect(result.every((c) => c.genre === "Drama")).toBe(true)
  })

  it("intersects search and genre — returns only matching on both", () => {
    const state = makeRootState(catalog)
    // "para" matches Parasite; Drama genre matches Parasite and Breaking Bad
    const result = selectFilteredContent("para", "Drama")(state)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe("Parasite")
  })

  it("returns empty array when search matches nothing", () => {
    const state = makeRootState(catalog)
    const result = selectFilteredContent("xyz-nomatch", "All")(state)
    expect(result).toHaveLength(0)
  })

  it("returns empty array when genre matches nothing", () => {
    const state = makeRootState(catalog)
    const result = selectFilteredContent("", "Horror")(state)
    expect(result).toHaveLength(0)
  })

  it("returns empty array when catalog is empty", () => {
    const state = makeRootState([])
    const result = selectFilteredContent("", "All")(state)
    expect(result).toHaveLength(0)
  })

  it("search + genre intersection that matches nothing returns empty array", () => {
    const state = makeRootState(catalog)
    // "inception" exists in Sci-Fi, not Drama
    const result = selectFilteredContent("inception", "Drama")(state)
    expect(result).toHaveLength(0)
  })
})

// ─────────────────── selectGenres ───────────────────

describe("selectGenres", () => {
  it("returns All as the first entry", () => {
    const state = makeRootState(catalog)
    const genres = selectGenres(state)
    expect(genres[0]).toBe("All")
  })

  it("returns unique genres (no duplicates)", () => {
    const state = makeRootState(catalog)
    const genres = selectGenres(state)
    const withoutAll = genres.slice(1)
    expect(new Set(withoutAll).size).toBe(withoutAll.length)
  })

  it("returns genres sorted alphabetically", () => {
    const state = makeRootState(catalog)
    const genres = selectGenres(state).slice(1)
    expect(genres).toEqual([...genres].sort())
  })

  it("contains all genres present in the catalog", () => {
    const state = makeRootState(catalog)
    const genres = selectGenres(state)
    expect(genres).toContain("Sci-Fi")
    expect(genres).toContain("Drama")
  })

  it("returns only All when catalog is empty", () => {
    const state = makeRootState([])
    const genres = selectGenres(state)
    expect(genres).toEqual(["All"])
  })
})
