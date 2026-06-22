"use client";

import { AlertCircle, WifiOff } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { queueActions } from "@/store/queue/action";
import { selectContentItems } from "@/store/content/selector";
import {
  selectQueuedItems,
  selectWatchedItems,
  selectQueueFetchStatus,
} from "@/store/queue/selector";
import { selectUserId } from "@/store/user/selector";
import ErrorState from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/hooks/useLocale";
import QueueItem from "./QueueItem";

const SectionHeader = ({
  color,
  label,
  count,
}: {
  color: string;
  label: string;
  count: number;
}) => (
  <div className="flex items-center gap-2 px-3 py-2">
    <span
      className="h-2 w-2 rounded-full shrink-0"
      style={{ background: color }}
    />

    <span className="text-[11px] md:text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">
      {label}
    </span>

    <span className="ml-auto text-[10px] md:text-[12px] text-muted-foreground">
      {count}
    </span>
  </div>
);

const QueueView = () => {
  const dispatch = useAppDispatch();
  const { t } = useLocale();

  const userId = useAppSelector(selectUserId);
  const contentItems = useAppSelector(selectContentItems);
  const queuedItems = useAppSelector(selectQueuedItems(contentItems));
  const watchedItems = useAppSelector(selectWatchedItems(contentItems));
  const queueFetchStatus = useAppSelector(selectQueueFetchStatus);

  if (queueFetchStatus.isLoading) {
    const SkeletonRow = () => (
      <div className="flex items-center gap-3 rounded-md px-3 py-2">
        <Skeleton className="h-7.5 w-12 shrink-0 rounded" />

        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-12" />
        </div>

        <Skeleton className="h-7 w-20" />
      </div>
    );

    return (
      <div className="flex flex-col py-2">
        <div>
          <div className="flex items-center gap-2 px-3 py-2">
            <Skeleton className="h-2 w-2 rounded-full shrink-0" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="ml-auto h-3 w-4" />
          </div>

          {Array.from({ length: 2 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2 px-3 py-2">
            <Skeleton className="h-2 w-2 rounded-full shrink-0" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="ml-auto h-3 w-4" />
          </div>

          {Array.from({ length: 2 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (queueFetchStatus.isFailure) {
    const isNetworkError = queueFetchStatus.error?.statusCode === 0;

    return (
      <ErrorState
        icon={isNetworkError ? WifiOff : AlertCircle}
        message={t(isNetworkError ? "queue.networkError" : "queue.serverError")}
        onRetry={() => dispatch(queueActions.fetch({ userId }))}
      />
    );
  }

  const hasItems = queuedItems.length > 0 || watchedItems.length > 0;

  if (!hasItems) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[14px] md:text-[16px] font-medium text-foreground">
          {t("queue.empty")}
        </p>

        <p className="mt-1 text-[12px] md:text-[14px] text-muted-foreground">
          {t("queue.emptyHint")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col py-2">
      {queuedItems.length > 0 && (
        <div>
          <SectionHeader
            color="#b45309"
            label={t("queue.queued")}
            count={queuedItems.length}
          />

          {queuedItems.map((content) => (
            <QueueItem key={content.id} content={content} />
          ))}
        </div>
      )}

      {watchedItems.length > 0 && (
        <div className={queuedItems.length > 0 ? "mt-4" : ""}>
          <SectionHeader
            color="#15803d"
            label={t("queue.watched")}
            count={watchedItems.length}
          />

          {watchedItems.map((content) => (
            <QueueItem key={content.id} content={content} />
          ))}
        </div>
      )}
    </div>
  );
};

export default QueueView;
