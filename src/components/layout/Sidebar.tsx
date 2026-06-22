"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, ListVideo } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { uiActions } from "@/store/ui/action";
import { selectActiveGenre } from "@/store/ui/selector";
import { selectGenres } from "@/store/content/selector";
import { selectQueueMap } from "@/store/queue/selector";
import { QUEUED } from "@/types/queue.types";
import { useLocale } from "@/hooks/useLocale";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const Sidebar = ({ className }: { className?: string }) => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const activeGenre = useAppSelector(selectActiveGenre);
  const genres = useAppSelector(selectGenres);
  const queueMap = useAppSelector(selectQueueMap);
  const { t } = useLocale();

  const queuedCount = Object.values(queueMap).filter(
    (s) => s === QUEUED,
  ).length;

  const navItems = [
    { href: "/", label: t("nav.catalog"), icon: Film },
    {
      href: "/queue",
      label: t("nav.myQueue"),
      icon: ListVideo,
      count: queuedCount,
    },
  ];

  return (
    <aside
      className={cn(
        "w-50 flex-col border-r border-border bg-background",
        className,
      )}
    >
      {/* Navigation */}
      <nav className="px-2 py-1">
        {navItems.map((item, idx) => (
          <Link key={`nav-item-${idx}`} href={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-2 text-[12px] md:text-[14px] font-medium",
                pathname === item.href &&
                  "bg-accent font-semibold text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />

              {item.label}

              {item.count && item.count > 0 ? (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] md:text-[12px] text-background">
                  {item.count}
                </span>
              ) : null}
            </Button>
          </Link>
        ))}
      </nav>

      <Separator />

      {/* Genre filter */}
      <div className="px-2 py-2">
        <p className="px-2 pb-1 text-[9px] md:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("filter.label")}
        </p>

        {["All", ...genres.filter((g) => g !== "All")].map((genre) => (
          <button
            key={genre}
            onClick={() => dispatch(uiActions.setActiveGenre(genre))}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] md:text-[13px] text-muted-foreground transition-colors hover:bg-accent",
              activeGenre === genre && "font-semibold text-foreground",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full bg-border",
                activeGenre === genre && "bg-foreground",
              )}
            />
            {genre === "All" ? t("filter.all") : genre}
          </button>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
