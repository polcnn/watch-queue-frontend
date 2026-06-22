"use client";

import type { ReactNode } from "react";
import StoreProvider from "@/store/StoreProvider";
import type { AppPreloadedState } from "@/store";

interface IProps {
  children: ReactNode;
  initialState?: AppPreloadedState;
}

export const Providers = ({ children, initialState }: IProps) => {
  return (
    <StoreProvider initialState={initialState}>
      {children}
    </StoreProvider>
  );
};
