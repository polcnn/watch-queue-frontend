"use client"

import instance from "@/services/instance"
import type { QueueItem, QueueState } from "@/types/queue.types"

const API = {
  fetchQueue: (userId: string): Promise<QueueItem[]> =>
    instance.get<{ data: QueueItem[] }>(`queue/${userId}`).then((r) => r.data.data),

  updateState: (userId: string, contentId: string, state: QueueState): Promise<QueueItem> =>
    instance
      .put<{ data: QueueItem }>(`queue/${userId}/${contentId}`, { state })
      .then((r) => r.data.data),

  removeItem: (userId: string, contentId: string): Promise<void> =>
    instance.delete(`queue/${userId}/${contentId}`).then(() => undefined),
}

export default API
