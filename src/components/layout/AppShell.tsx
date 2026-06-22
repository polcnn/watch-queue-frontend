"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { contentActions } from "@/store/content/action";
import { queueActions } from "@/store/queue/action";
import { userActions } from "@/store/user/action";
import { selectUserId } from "@/store/user/selector";
import { USER_STORAGE_KEY } from "@/constants/user.constants";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";

const AppShell = ({ children }: { children: ReactNode }) => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectUserId);

  useEffect(() => {
    dispatch(contentActions.fetch());

    const stored = localStorage.getItem(USER_STORAGE_KEY);

    if (stored && stored !== userId) {
      dispatch(userActions.setUser(stored));
      dispatch(queueActions.reset());
      dispatch(queueActions.fetch({ userId: stored }));
    } else {
      dispatch(queueActions.fetch({ userId }));
    }
  }, []);

  return (
    <div className="flex h-dvh flex-col">
      <Header className="shrink-0" />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar className="hidden md:flex" />

        <main className="flex-1 overflow-y-auto bg-muted/30">{children}</main>
      </div>

      <BottomNav className="md:hidden" />

      <Toaster
        position="bottom-center"
        offset={{ bottom: 76 }}
        mobileOffset={{ bottom: 76 }}
      />
    </div>
  );
};

export default AppShell;
