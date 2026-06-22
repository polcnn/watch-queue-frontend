"use client"

import { AlertCircle, WifiOff } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store"
import { contentActions } from "@/store/content/action"
import {
  selectContentStatus,
  selectContentIsFailure,
  selectContentError,
  selectFilteredContent,
} from "@/store/content/selector"
import { selectSearchQuery, selectActiveGenre } from "@/store/ui/selector"
import { selectQueueFetchStatus } from "@/store/queue/selector"
import { Skeleton } from "@/components/ui/skeleton"
import ErrorState from "@/components/common/ErrorState"
import { useLocale } from "@/hooks/useLocale"
import ContentCard from "./ContentCard"

const SKELETON_COUNT = 8

const ContentGrid = () => {
  const dispatch = useAppDispatch()
  const { t } = useLocale()

  const isLoading = useAppSelector(selectContentStatus)
  const isFailure = useAppSelector(selectContentIsFailure)
  const contentError = useAppSelector(selectContentError)
  const searchQuery = useAppSelector(selectSearchQuery)
  const activeGenre = useAppSelector(selectActiveGenre)
  const filteredItems = useAppSelector(
    selectFilteredContent(searchQuery, activeGenre),
  )
  const queueFetchStatus = useAppSelector(selectQueueFetchStatus)

  if (isLoading || queueFetchStatus.isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-lg">
            <Skeleton className="aspect-video w-full" />

            <div className="p-2">
              <Skeleton className="mb-2 h-3 w-1/2" />
              <Skeleton className="mb-1 h-4 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isFailure) {
    const isNetworkError = contentError?.statusCode === 0

    return (
      <ErrorState
        icon={isNetworkError ? WifiOff : AlertCircle}
        message={t(isNetworkError ? "catalog.networkError" : "catalog.serverError")}
        onRetry={() => dispatch(contentActions.fetch())}
      />
    )
  }

  if (filteredItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[14px] font-medium text-foreground">
          {t("catalog.noResults")}
        </p>

        <p className="mt-1 text-[12px] text-muted-foreground">
          {t("catalog.noResultsHint")}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 lg:grid-cols-4">
      {filteredItems.map((content) => (
        <ContentCard key={content.id} content={content} />
      ))}
    </div>
  )
}

export default ContentGrid
