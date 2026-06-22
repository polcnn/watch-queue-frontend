"use client"

import _ from "lodash"
import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import type { IAsyncState, IAsyncStateError } from "@/types/store.types"
import { asyncState } from "@/constants/store.constants"
import { UNSAVED } from "@/types/queue.types"
import type { QueueItem, QueueItemState, QueueMap, QueueState } from "@/types/queue.types"

interface QueueSliceState {
  items: QueueMap
  pending: string[]
  fetchStatus: IAsyncState
}

const initialState: QueueSliceState = {
  items: {},
  pending: [],
  fetchStatus: { ...asyncState, isLoading: true },
}

export const queueSlice = createSlice({
  name: "queue",
  initialState,
  reducers: {
    optimisticUpdate: (state, action: PayloadAction<{ contentId: string; state: QueueState }>) => {
      state.items[action.payload.contentId] = action.payload.state
    },
    optimisticRemove: (state, action: PayloadAction<{ contentId: string }>) => {
      delete state.items[action.payload.contentId]
    },
    revertUpdate: (
      state,
      action: PayloadAction<{ contentId: string; prevState: QueueItemState }>
    ) => {
      if (action.payload.prevState === UNSAVED) {
        delete state.items[action.payload.contentId]
      } else {
        state.items[action.payload.contentId] = action.payload.prevState
      }
    },
    addPending: (state, action: PayloadAction<string>) => {
      state.pending = _.union(state.pending, [action.payload])
    },
    removePending: (state, action: PayloadAction<string>) => {
      state.pending = _.without(state.pending, action.payload)
    },
    setFetchPending: (state) => {
      state.fetchStatus = { ...asyncState, isLoading: true }
    },
    setFetchFulfilled: (state, action: PayloadAction<QueueItem[]>) => {
      state.fetchStatus = { ...asyncState, isLoading: false, isSuccess: true }
      state.items = _.mapValues(_.keyBy(action.payload, "contentId"), "state") as QueueMap
    },
    setFetchFailed: (state, action: PayloadAction<IAsyncStateError>) => {
      state.fetchStatus = { ...asyncState, isLoading: false, isFailure: true, error: action.payload }
    },
    reset: () => initialState,
  },
})
