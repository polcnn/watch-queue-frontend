"use client"
import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { DEFAULT_USER_ID, USER_STORAGE_KEY } from "@/constants/user.constants"

interface UserState {
  userId: string
}

const initialState: UserState = {
  userId: DEFAULT_USER_ID,
}

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<string>) => {
      state.userId = action.payload
      if (typeof window !== "undefined") {
        localStorage.setItem(USER_STORAGE_KEY, action.payload)
      }
    },
  },
})
