"use client"

import { createSlice, createAction } from "@reduxjs/toolkit"
import type { IAsyncState, IAsyncStateError } from "@/types/store.types"
import { asyncState } from "@/constants/store.constants"
import { CONTENT_FETCH_ACTION } from "./key"
import type { Content } from "@/types/content.types"

interface ContentState extends IAsyncState {
  items: Content[]
}

const initialState: ContentState = {
  ...asyncState,
  isLoading: true,
  items: [],
}

const fetchFulfilled = createAction<Content[]>(`${CONTENT_FETCH_ACTION}/fulfilled`)
const fetchRejected = createAction<IAsyncStateError>(`${CONTENT_FETCH_ACTION}/rejected`)

export const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(`${CONTENT_FETCH_ACTION}/pending`, (state) => ({
        ...state,
        ...asyncState,
        isLoading: true,
      }))
      .addCase(fetchFulfilled, (state, action) => ({
        ...state,
        ...asyncState,
        isLoading: false,
        isSuccess: true,
        items: action.payload,
      }))
      .addCase(fetchRejected, (state, action) => ({
        ...state,
        ...asyncState,
        isLoading: false,
        isFailure: true,
        error: action.payload,
      }))
  },
})
