import { createSelector } from "@reduxjs/toolkit"
import type { RootState } from "@/store/reducers"

export const selectLocale = createSelector(
  (state: RootState) => state.locale,
  (locale) => locale.locale,
)
