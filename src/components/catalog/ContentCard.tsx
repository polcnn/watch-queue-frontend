"use client";

import { Film } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { queueActions } from "@/store/queue/action";
import { selectItemState, selectIsPending } from "@/store/queue/selector";
import { selectUserId } from "@/store/user/selector";
import { UNSAVED, QUEUED, WATCHED } from "@/types/queue.types";
import type { QueueItemState } from "@/types/queue.types";
import { useLocale } from "@/hooks/useLocale";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Content } from "@/types/content.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const queueButtonProps = (state: QueueItemState) => {
  if (state === QUEUED) {
    return {
      className:
        "w-full text-[11px] md:text-[13px] border border-green-300 bg-green-500/10 text-green-700 hover:bg-green-500/20 transition-all duration-150",
      variant: "outline" as const,
    };
  }

  if (state === WATCHED) {
    return {
      className:
        "w-full text-[11px] md:text-[13px] transition-all duration-150",
      variant: "destructive" as const,
    };
  }

  return {
    className: "w-full text-[11px] md:text-[13px] transition-all duration-150",
    variant: "outline" as const,
  };
};

const ContentCard = ({ content }: { content: Content }) => {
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

  const buttonLabel =
    itemState === QUEUED
      ? t("queue.markWatched")
      : itemState === WATCHED
        ? t("queue.remove")
        : t("queue.addToQueue");

  const { className: btnClass, variant: btnVariant } =
    queueButtonProps(itemState);

  return (
    <Card className="overflow-hidden p-0 gap-2">
      <div className="relative aspect-video bg-muted">
        <Film className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/40" />

        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-1 py-0.5 text-[10px] md:text-[12px] font-medium text-white">
          {formatDuration(content.duration)}
        </span>
      </div>

      <CardContent className="p-2">
        <div className="mb-1.5 flex items-start justify-between gap-1">
          <Badge variant="secondary" className="text-[10px] md:text-[12px]">
            {content.genre}
          </Badge>

          <span className="text-[10px] md:text-[12px] text-muted-foreground">
            {content.year} · ★{content.rating.toFixed(1)}
          </span>
        </div>

        <p className="mb-2 line-clamp-2 text-[12px] md:text-[14px] font-medium leading-tight text-foreground">
          {content.title}
        </p>

        <Button
          {...{ variant: btnVariant }}
          className={cn(btnClass)}
          disabled={isPending}
          onClick={handleQueue}
          size="sm"
        >
          {buttonLabel}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ContentCard;
