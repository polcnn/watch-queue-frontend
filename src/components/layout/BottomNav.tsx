"use client";

import { usePathname, useRouter } from "next/navigation";
import { Film, ListVideo } from "lucide-react";
import { useAppSelector } from "@/store";
import { selectQueueMap } from "@/store/queue/selector";
import { QUEUED } from "@/types/queue.types";
import { useLocale } from "@/hooks/useLocale";
import { cn } from "@/lib/utils";

const BottomNav = ({ className }: { className?: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const queueMap = useAppSelector(selectQueueMap);
  const { t } = useLocale();

  const queuedCount = Object.values(queueMap).filter(
    (s) => s === QUEUED,
  ).length;

  const tabs = [
    { href: "/", label: t("nav.catalog"), icon: Film },
    {
      href: "/queue",
      label: t("nav.myQueue"),
      icon: ListVideo,
      count: queuedCount,
    },
  ];

  return (
    <nav className={cn("flex border-t border-border bg-background", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.href}
          onClick={() => router.push(tab.href)}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-muted-foreground transition-colors relative",
            pathname === tab.href && "text-foreground",
          )}
        >
          {pathname === tab.href && (
            <span className="absolute inset-x-1/4 top-0 h-0.5 rounded-b bg-foreground" />
          )}
          <tab.icon className="h-6 w-6" />
          <span className="text-[11px] font-medium">{tab.label}</span>
          {tab.count && tab.count > 0 ? (
            <span className="absolute right-[calc(50%-20px)] top-1.5 flex h-3.75 min-w-3.75 items-center justify-center rounded-full border-2 border-background bg-foreground px-0.5 text-[9px] font-bold text-background">
              {tab.count}
            </span>
          ) : null}
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;
