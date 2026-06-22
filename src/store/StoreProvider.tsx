"use client"

import { useRef } from "react"
import type { ReactNode } from "react"
import { Provider } from "react-redux"
import { makeStore } from "."
import type { AppStore, AppPreloadedState } from "."

interface IProps {
  children: ReactNode
  initialState?: AppPreloadedState
}

const StoreProvider = ({ children, initialState }: IProps) => {
  const storeRef = useRef<AppStore>(undefined)

  if (!storeRef.current) {
    storeRef.current = makeStore(initialState)
  }

  return <Provider store={storeRef.current}>{children}</Provider>
}

export default StoreProvider
