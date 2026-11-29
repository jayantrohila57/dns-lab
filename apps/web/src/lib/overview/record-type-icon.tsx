import {
  ArrowLeftRight,
  AtSign,
  FileKey,
  FileText,
  Globe,
  Globe2,
  HelpCircle,
  Link2,
  Mail,
  Network,
  Radio,
  Server,
  Shield,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const RECORD_TYPE_ICONS: Record<string, LucideIcon> = {
  A: Globe,
  AAAA: Globe2,
  CNAME: Link2,
  MX: Mail,
  TXT: FileText,
  NS: Server,
  SOA: Shield,
  PTR: ArrowLeftRight,
  SRV: Radio,
  CAA: FileKey,
  SPF: AtSign,
  DNSKEY: Network,
}

export function RecordTypeIcon({
  type,
  className,
}: {
  type: string
  className?: string
}) {
  const Icon = RECORD_TYPE_ICONS[type.toUpperCase()] ?? HelpCircle
  return <Icon aria-hidden className={cn('shrink-0', className)} />
}