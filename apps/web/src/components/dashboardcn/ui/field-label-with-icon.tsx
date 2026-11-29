import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { FieldLabel } from '@/components/ui/field'
import { cn } from '@/lib/utils'

export const fieldLabelIconClassName = 'text-muted-foreground size-3.5 shrink-0 opacity-80'

type FieldLabelWithIconProps = React.ComponentProps<typeof FieldLabel> & {
  icon?: LucideIcon
  /** Non-Lucide adornment (e.g. {@link RecordTypeIcon}). */
  adornment?: ReactNode
}

export function FieldLabelWithIcon({
  icon: Icon,
  adornment,
  className,
  children,
  ...props
}: FieldLabelWithIconProps) {
  return (
    <FieldLabel className={cn('gap-1.5', className)} {...props}>
      {adornment ?? (Icon ? <Icon aria-hidden className={fieldLabelIconClassName} /> : null)}
      {children}
    </FieldLabel>
  )
}
