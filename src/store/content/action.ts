"use client"

import { createAction } from "@reduxjs/toolkit"
import { contentSlice } from "./slice"
import { CONTENT_FETCH_ACTION } from "./key"

export const contentActions = {
  ...contentSlice.actions,
  fetch: createAction(CONTENT_FETCH_ACTION),
}
