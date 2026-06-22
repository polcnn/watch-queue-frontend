"use client"
import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { DEFAULT_GENRE } from "@/constants/ui.constants"

interface UIState {
  searchQuery: string
  activeGenre: string
}

const initialState: UIState = {
  searchQuery: "",
  activeGenre: DEFAULT_GENRE,
}

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    setActiveGenre: (state, action: PayloadAction<string>) => {
      state.activeGenre = action.payload
    },
  },
})
