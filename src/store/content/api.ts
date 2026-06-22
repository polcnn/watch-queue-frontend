"use client"

import instance from "@/services/instance"
import type { Content } from "@/types/content.types"

const API = {
  fetchContent: (): Promise<Content[]> =>
    instance.get<{ data: Content[] }>("content").then((r) => r.data.data),
}

export default API
