"use client"

import { takeEvery, put, call } from "redux-saga/effects"
import type { SagaIterator } from "redux-saga"
import { toast } from "sonner"
import en from "@/i18n/en.json"
import API from "./api"
import { queueSlice } from "./slice"
import { QUEUE_FETCH_ACTION, QUEUE_UPDATE_ACTION, QUEUE_REMOVE_ACTION } from "./key"
import { QUEUED } from "@/types/queue.types"
import type { QueueItem, QueueItemState, QueueState } from "@/types/queue.types"
import type { IAsyncStateError } from "@/types/store.types"

const { optimisticUpdate, optimisticRemove, revertUpdate, addPending, removePending, setFetchPending, setFetchFulfilled, setFetchFailed } = queueSlice.actions

const fetchQueueSaga = function* (action: {
  type: string
  payload: { userId: string }
}): SagaIterator {
  yield put(setFetchPending())
  try {
    const items: QueueItem[] = yield call(API.fetchQueue, action.payload.userId)
    yield put(setFetchFulfilled(items))
  } catch (err: unknown) {
    const error: IAsyncStateError = {
      message: err instanceof Error ? err.message : "Failed to load queue",
      statusCode: 0,
    }
    yield put(setFetchFailed(error))
  }
}

const updateStateSaga = function* (action: {
  type: string
  payload: { userId: string; contentId: string; prevState: QueueItemState; nextState: QueueState }
}): SagaIterator {
  const { userId, contentId, prevState, nextState } = action.payload
  yield put(optimisticUpdate({ contentId, state: nextState }))
  yield put(addPending(contentId))
  try {
    yield call(API.updateState, userId, contentId, nextState)
    const successKey = nextState === QUEUED ? en.queue.addedSuccess : en.queue.watchedSuccess
    toast.success(successKey)
  } catch (err: unknown) {
    const statusCode = (err as { statusCode?: number })?.statusCode ?? 0
    const errorKey = statusCode === 0 ? en.queue.networkError : en.queue.serverError
    yield put(revertUpdate({ contentId, prevState }))
    toast.error(errorKey)
  } finally {
    yield put(removePending(contentId))
  }
}

const removeItemSaga = function* (action: {
  type: string
  payload: { userId: string; contentId: string; prevState: QueueState }
}): SagaIterator {
  const { userId, contentId, prevState } = action.payload
  yield put(optimisticRemove({ contentId }))
  yield put(addPending(contentId))
  try {
    yield call(API.removeItem, userId, contentId)
    toast.success(en.queue.removedSuccess)
  } catch (err: unknown) {
    const statusCode = (err as { statusCode?: number })?.statusCode ?? 0
    const errorKey = statusCode === 0 ? en.queue.networkError : en.queue.serverError
    yield put(revertUpdate({ contentId, prevState }))
    toast.error(errorKey)
  } finally {
    yield put(removePending(contentId))
  }
}

const queueSaga = function* (): SagaIterator {
  yield takeEvery(QUEUE_FETCH_ACTION, fetchQueueSaga)
  yield takeEvery(QUEUE_UPDATE_ACTION, updateStateSaga)
  yield takeEvery(QUEUE_REMOVE_ACTION, removeItemSaga)
}

export default queueSaga
