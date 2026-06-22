"use client"

import { createSelector } from "@reduxjs/toolkit"
import type { RootState } from "@/store/reducers"
import { UNSAVED, QUEUED, WATCHED } from "@/types/queue.types"
import type { Content } from "@/types/content.types"

export const selectQueueMap = (state: RootState) => state.queue.items
export const selectQueuePending = (state: RootState) => state.queue.pending
export const selectQueueFetchStatus = (state: RootState) => state.queue.fetchStatus

export const selectItemState = (contentId: string) => (state: RootState) =>
  state.queue.items[contentId] ?? UNSAVED

export const selectIsPending = (contentId: string) => (state: RootState) =>
  state.queue.pending.includes(contentId)

export const selectQueuedItems = (contentItems: Content[]) =>
  createSelector(selectQueueMap, (queueMap) =>
    contentItems.filter((c) => queueMap[c.id] === QUEUED)
  )

export const selectWatchedItems = (contentItems: Content[]) =>
  createSelector(selectQueueMap, (queueMap) =>
    contentItems.filter((c) => queueMap[c.id] === WATCHED)
  )
