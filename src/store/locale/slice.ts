import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { DEFAULT_LOCALE } from "@/i18n/config"
import type { Locale } from "@/i18n/config"

interface ILocaleState {
  locale: Locale
}

const initialState: ILocaleState = {
  locale: DEFAULT_LOCALE,
}

export const localeSlice = createSlice({
  name: "locale",
  initialState,
  reducers: {
    setLocale: (state, action: PayloadAction<Locale>) => {
      state.locale = action.payload
    },
  },
})

export default localeSlice.reducer
