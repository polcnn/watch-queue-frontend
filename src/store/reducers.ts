"use client"
import { combineReducers } from "redux"
import locale from "./locale/slice"
import { userSlice } from "./user/slice"
import { uiSlice } from "./ui/slice"
import { contentSlice } from "./content/slice"
import { queueSlice } from "./queue/slice"

export const reducerList = {
  locale,
  user: userSlice.reducer,
  ui: uiSlice.reducer,
  content: contentSlice.reducer,
  queue: queueSlice.reducer,
}

export const rootReducer = combineReducers(reducerList)
export type RootState = ReturnType<typeof rootReducer>
