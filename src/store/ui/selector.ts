"use client"
import type { RootState } from "@/store/reducers"

export const selectSearchQuery = (state: RootState) => state.ui.searchQuery
export const selectActiveGenre = (state: RootState) => state.ui.activeGenre
