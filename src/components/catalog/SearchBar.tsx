"use client"

import _ from "lodash"
import { useCallback, useRef, useState } from "react"
import { Clock, Search, X } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store"
import { uiActions } from "@/store/ui/action"
import { selectUserId } from "@/store/user/selector"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { useLocale } from "@/hooks/useLocale"
import useSearchHistory from "@/hooks/useSearchHistory"
import { SEARCH_DEBOUNCE_MS } from "@/constants/ui.constants"

const SearchBar = ({ className }: { className?: string }) => {
  const dispatch = useAppDispatch()
  const { t } = useLocale()
  const userId = useAppSelector(selectUserId)

  const [inputValue, setInputValue] = useState("")
  const [open, setOpen] = useState(false)

  const { history, addToHistory, removeFromHistory } = useSearchHistory(userId, inputValue)

  const debouncedDispatch = useRef(
    _.debounce((value: string) => {
      dispatch(uiActions.setSearchQuery(value))
    }, SEARCH_DEBOUNCE_MS)
  ).current

  const dispatchQuery = useCallback(
    (value: string) => {
      debouncedDispatch.cancel()
      dispatch(uiActions.setSearchQuery(value))
    },
    [dispatch, debouncedDispatch]
  )

  const handleChange = useCallback(
    (value: string) => {
      setInputValue(value)
      debouncedDispatch(value)
    },
    [debouncedDispatch]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Enter") return
      const trimmed = inputValue.trim()
      if (!trimmed) return
      addToHistory(trimmed)
      dispatchQuery(trimmed)
      setOpen(false)
    },
    [inputValue, addToHistory, dispatchQuery]
  )

  const handleHistorySelect = useCallback(
    (query: string) => {
      setInputValue(query)
      dispatchQuery(query)
      setOpen(false)
    },
    [dispatchQuery]
  )

  const handleRemove = useCallback(
    (query: string, e: React.MouseEvent) => {
      e.stopPropagation()
      removeFromHistory(query)
    },
    [removeFromHistory]
  )

  const handleFocus = useCallback(() => {
    if (history.length > 0) setOpen(true)
  }, [history.length])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={`relative flex-1 ${className ?? ""}`}>
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-8 pl-8 text-[12px]"
            placeholder={t("catalog.searchPlaceholder")}
            value={inputValue}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
          />
        </div>
      </PopoverAnchor>

      {history.length > 0 && (
        <PopoverContent
          className="p-1"
          style={{ width: "var(--radix-popover-trigger-width)" }}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <p className="px-2 py-1 text-[10px] text-muted-foreground">
            {t("catalog.searchHistory")}
          </p>
          {history.map((query) => (
            <div
              key={query}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[12px] hover:bg-muted"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleHistorySelect(query)}
            >
              <Clock className="h-3 w-3 shrink-0 text-muted-foreground" />
              <span className="flex-1 truncate">{query}</span>
              <button
                aria-label={t("catalog.clearHistoryItem")}
                onClick={(e) => handleRemove(query, e)}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </PopoverContent>
      )}
    </Popover>
  )
}

export default SearchBar
