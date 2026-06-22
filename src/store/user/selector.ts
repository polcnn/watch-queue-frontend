"use client"
import type { RootState } from "@/store/reducers"

export const selectUserId = (state: RootState) => state.user.userId
