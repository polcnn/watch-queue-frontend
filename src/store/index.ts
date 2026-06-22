"use client"

import { configureStore } from "@reduxjs/toolkit"
import createSagaMiddleware from "redux-saga"
import { useDispatch, useSelector } from "react-redux"
import type { TypedUseSelectorHook } from "react-redux"
import { rootReducer } from "./reducers"
import type { RootState } from "./reducers"
import rootSaga from "./saga"

export type AppPreloadedState = Partial<RootState>

export const makeStore = (preloadedState?: AppPreloadedState) => {
  const sagaMiddleware = createSagaMiddleware()

  const store = configureStore({
    devTools: process.env.NODE_ENV !== "production",
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(sagaMiddleware),
  })

  sagaMiddleware.run(rootSaga)

  return store
}

export type AppStore = ReturnType<typeof makeStore>
export type AppDispatch = AppStore["dispatch"]

export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
