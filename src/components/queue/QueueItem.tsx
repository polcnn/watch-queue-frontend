"use client";

import { Film } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { queueActions } from "@/store/queue/action";
import { selectItemState, selectIsPending } from "@/store/queue/selector";
import { selectUserId } from "@/store/user/selector";
import { useLocale } from "@/hooks/useLocale";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/i18n/config";
import type { Content } from "@/types/content.types";
import { UNSAVED, QUEUED, WATCHED } from "@/types/queue.types";
import type { QueueItemState } from "@/types/queue.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const queueButtonConfig = (
  state: QueueItemState,
): { label: TranslationKey; className: string; variant: "outline" | "destructive" } => {
  if (state === QUEUED)
    return {
      label: "queue.markWatched",
      className:
        "border border-green-300 bg-green-500/10 text-green-700 hover:bg-green-500/20 text-[10px] md:text-[12px] h-7 px-2 transition-all duration-150",
      variant: "outline" as const,
    };
  if (state === WATCHED)
    return {
      label: "queue.remove",
      className: "text-[10px] md:text-[12px] h-7 px-2 transition-all duration-150",
      variant: "destructive" as const,
    };
  return {
    label: "queue.addToQueue",
    className: "text-[10px] h-7 px-2 transition-all duration-150",
    variant: "outline" as const,
  };
};

const QueueItem = ({ content }: { content: Content }) => {
  const dispatch = useAppDispatch();
  const { t } = useLocale();

  const userId = useAppSelector(selectUserId);
  const itemState = useAppSelector(
    selectItemState(content.id),
  ) as QueueItemState;
  const isPending = useAppSelector(selectIsPending(content.id));

  const handleQueue = () => {
    if (itemState === UNSAVED) {
      dispatch(
        queueActions.updateState({
          userId,
          contentId: content.id,
          prevState: UNSAVED,
          nextState: QUEUED,
        }),
      );
    } else if (itemState === QUEUED) {
      dispatch(
        queueActions.updateState({
          userId,
          contentId: content.id,
          prevState: QUEUED,
          nextState: WATCHED,
        }),
      );
    } else {
      dispatch(
        queueActions.remove({
          userId,
          contentId: content.id,
          prevState: WATCHED,
        }),
      );
    }
  };

  const { label, className, variant } = queueButtonConfig(itemState);

  return (
    <div className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-muted/50">
      <div className="relative h-7.5 w-12 shrink-0 overflow-hidden rounded bg-muted">
        <Film className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/40" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-[12px] md:text-[14px] font-medium text-foreground">
          {content.title}
        </p>

        <Badge variant="secondary" className="w-fit text-[9px] md:text-[11px]">
          {content.genre}
        </Badge>
      </div>

      <Button
        variant={variant}
        className={cn(className)}
        disabled={isPending}
        onClick={handleQueue}
      >
        {t(label)}
      </Button>
    </div>
  );
};

export default QueueItem;
