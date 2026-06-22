export const UNSAVED = "UNSAVED" as const
export const QUEUED = "QUEUED" as const
export const WATCHED = "WATCHED" as const

export const QUEUE_STATES = [QUEUED, WATCHED] as const
export type QueueState = typeof QUEUE_STATES[number]
export type QueueItemState = QueueState | typeof UNSAVED

export interface QueueItem {
  userId: string
  contentId: string
  state: QueueState
  updatedAt: string
}

export type QueueMap = Record<string, QueueState>
