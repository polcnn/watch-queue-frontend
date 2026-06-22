"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { userActions } from "@/store/user/action";
import { queueActions } from "@/store/queue/action";
import { selectUserId } from "@/store/user/selector";
import { cn } from "@/lib/utils";
import { useLocale } from "@/hooks/useLocale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CUSTOM_USERS_STORAGE_KEY,
  MAX_RECENT_USERS,
  MAX_USER_ID_LENGTH,
  PRESET_USERS,
} from "@/constants/user.constants";

const PRESET_IDS = new Set<string>(PRESET_USERS.map((u) => u.id));

const loadRecentUsers = (): string[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
};

const saveRecentUsers = (list: string[]) => {
  localStorage.setItem(CUSTOM_USERS_STORAGE_KEY, JSON.stringify(list));
};

const addToRecent = (userId: string, current: string[]): string[] => {
  const filtered = current.filter((id) => id !== userId);
  return [userId, ...filtered].slice(0, MAX_RECENT_USERS);
};

const UserSelector = () => {
  const [customId, setCustomId] = useState("");
  const [error, setError] = useState("");
  const [recentUsers, setRecentUsers] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecentUsers(loadRecentUsers());
    setMounted(true);
  }, []);

  const dispatch = useAppDispatch();
  const { t } = useLocale();

  const userId = useAppSelector(selectUserId);

  const currentUser = PRESET_USERS.find((u) => u.id === userId);
  const displayName = currentUser?.name ?? userId;

  const switchUser = (newUserId: string) => {
    dispatch(userActions.setUser(newUserId));
    dispatch(queueActions.reset());
    dispatch(queueActions.fetch({ userId: newUserId }));
    setCustomId("");
    setError("");
  };

  const switchCustomUser = (newUserId: string) => {
    if (!PRESET_IDS.has(newUserId)) {
      const updated = addToRecent(newUserId, recentUsers);
      setRecentUsers(updated);
      saveRecentUsers(updated);
    }
    switchUser(newUserId);
  };

  const removeRecentUser = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentUsers.filter((u) => u !== id);
    setRecentUsers(updated);
    saveRecentUsers(updated);
    if (id === userId) switchUser(PRESET_USERS[0].id);
  };

  const handleCustomGo = () => {
    const trimmed = customId.trim();

    if (!trimmed) {
      setError(t("user.emptyError"));
      return;
    }

    if (trimmed.length > MAX_USER_ID_LENGTH) {
      setError(t("user.tooLongError"));
      return;
    }

    switchCustomUser(trimmed);
  };

  const allUsers = [
    ...PRESET_USERS.map((u) => ({ id: u.id, name: u.name, isPreset: true })),
    ...recentUsers
      .filter((id) => !PRESET_IDS.has(id))
      .map((id) => ({ id, name: id, isPreset: false })),
  ];

  if (!mounted) {
    return (
      <div className="flex h-8 items-center gap-2 px-2">
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="h-4 w-16" />
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex h-8 items-center gap-2 px-2 text-[12px]"
        >
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-[10px] font-bold bg-primary text-primary-foreground!">
              {displayName[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <span className="max-w-20 truncate font-medium">{displayName}</span>

          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-50">
        {allUsers.map((u) => (
          <DropdownMenuItem
            key={u.id}
            onClick={() => switchCustomUser(u.id)}
            className="flex items-center gap-2"
          >
            <Avatar className="h-6 w-6">
              <AvatarFallback
                className={cn(
                  "text-[10px] font-bold text-primary-foreground!",
                  u.id === userId ? "bg-primary" : "bg-zinc-900",
                )}
              >
                {u.name[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <span className="text-[12px]">{u.name}</span>

            {!u.isPreset && (
              <button
                onClick={(e) => removeRecentUser(u.id, e)}
                className="ml-auto rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <div className="px-2 py-2">
          <p className="mb-1.5 text-[10px] text-muted-foreground">
            {t("user.placeholder")}
          </p>

          <div className="flex gap-1">
            <Input
              ref={inputRef}
              value={customId}
              onChange={(e) => {
                setCustomId(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleCustomGo()}
              placeholder={t("user.inputExample")}
              className="h-7 text-[12px]"
            />

            <Button onClick={handleCustomGo} className="h-7 px-2 text-[11px]">
              {t("user.go")}
            </Button>
          </div>

          {error && (
            <p className="mt-1 text-[10px] text-destructive">{error}</p>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserSelector;
