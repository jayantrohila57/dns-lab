import type { LucideIcon } from 'lucide-react'

type IconColumnHeaderProps = {
  icon: LucideIcon
  label: string
}

export function IconColumnHeader({ icon: Icon, label }: IconColumnHeaderProps) {
  return (
    <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
      <Icon aria-hidden className="size-3.5 shrink-0 opacity-80" />
      <span>{label}</span>
    </span>
  )
}
