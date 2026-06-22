"use client"

import { RotateCcw } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/useLocale"

interface Props {
  icon: LucideIcon
  message: string
  onRetry?: () => void
}

const ErrorState = ({ icon: Icon, message, onRetry }: Props) => {
  const { t } = useLocale()

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <Icon className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} />
      <p className="text-[13px] text-muted-foreground">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-[12px]"
          onClick={onRetry}
        >
          <RotateCcw className="h-3 w-3" />
          {t("common.retry")}
        </Button>
      )}
    </div>
  )
}

export default ErrorState
