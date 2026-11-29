import { Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PageRefreshButtonProps = {
  loading?: boolean
  onRefresh: () => void
  label?: string
  className?: string
}

export function PageRefreshButton({
  loading = false,
  onRefresh,
  label = 'Refresh',
  className,
}: PageRefreshButtonProps) {
  return (
    <Button
      className={cn('h-8 gap-2 px-3 text-xs', className)}
      disabled={loading}
      onClick={() => void onRefresh()}
      size="sm"
      type="button"
      variant="outline"
    >
      {loading ? (
        <Loader2 aria-hidden className="size-3.5 animate-spin" />
      ) : (
        <RefreshCw aria-hidden className="size-3.5" />
      )}
      {label}
    </Button>
  )
}
