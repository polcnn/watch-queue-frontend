"use client"

import _ from "lodash"
import { useState, useEffect, useCallback } from "react"
import {
  SEARCH_HISTORY_STORAGE_PREFIX,
  MAX_SEARCH_HISTORY,
} from "@/constants/search.constants"

export const storageKey = (userId: string): string =>
  `${SEARCH_HISTORY_STORAGE_PREFIX}-${userId}`

export const loadHistory = (userId: string): string[] => {
  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === "string")
  } catch {
    return []
  }
}

export const saveHistory = (userId: string, items: string[]): void => {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(items))
  } catch {
    // storage full or unavailable — fail silently
  }
}

export const buildUpdatedHistory = (
  query: string,
  current: string[],
  max: number
): string[] => _.take(_.uniq([query, ...current]), max)

export const filterHistory = (history: string[], input: string): string[] => {
  const needle = input.trim().toLowerCase()
  if (!needle) return history
  return history.filter((q) => q.toLowerCase().includes(needle))
}

const useSearchHistory = (userId: string, inputValue: string) => {
  const [allHistory, setAllHistory] = useState<string[]>([])

  useEffect(() => {
    if (!userId) return
    setAllHistory(loadHistory(userId))
  }, [userId])

  const addToHistory = useCallback(
    (query: string) => {
      const trimmed = query.trim()
      if (!trimmed || !userId) return
      const updated = buildUpdatedHistory(trimmed, allHistory, MAX_SEARCH_HISTORY)
      setAllHistory(updated)
      saveHistory(userId, updated)
    },
    [userId, allHistory]
  )

  const removeFromHistory = useCallback(
    (query: string) => {
      const updated = allHistory.filter((q) => q !== query)
      setAllHistory(updated)
      saveHistory(userId, updated)
    },
    [userId, allHistory]
  )

  const history = filterHistory(allHistory, inputValue)

  return { history, addToHistory, removeFromHistory }
}

export default useSearchHistory
