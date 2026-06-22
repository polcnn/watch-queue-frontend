"use client"

import { createAction } from "@reduxjs/toolkit"
import { queueSlice } from "./slice"
import { QUEUE_FETCH_ACTION, QUEUE_UPDATE_ACTION, QUEUE_REMOVE_ACTION } from "./key"
import type { QueueItemState, QueueState } from "@/types/queue.types"

export const queueActions = {
  ...queueSlice.actions,
  fetch: createAction<{ userId: string }>(QUEUE_FETCH_ACTION),
  updateState: createAction<{
    userId: string
    contentId: string
    prevState: QueueItemState
    nextState: QueueState
  }>(QUEUE_UPDATE_ACTION),
  remove: createAction<{
    userId: string
    contentId: string
    prevState: QueueState
  }>(QUEUE_REMOVE_ACTION),
}
