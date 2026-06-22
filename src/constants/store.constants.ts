import type { IAsyncState } from "@/types/store.types"

export const PERSIST_KEY = "watch-queue"

export const asyncState: IAsyncState = {
  isLoading: false,
  isSuccess: false,
  isFailure: false,
  error: undefined,
}
