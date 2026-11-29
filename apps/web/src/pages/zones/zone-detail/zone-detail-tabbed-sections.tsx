import { FileKey2, Layers, ListTree, Settings2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ZoneRecord } from '@/lib/api/schemas'
import type { RecordTypeBucket } from '@/lib/overview/records'
import type { ParsedSoa } from '@/lib/zones/soa-parse'
import type { AddressComposition, ZoneDetailMetadata } from '@/lib/zones/zone-detail'
import type { ZoneDetailTableActions } from '@/lib/zones/zone-detail-columns'
import { ZoneDetailNameserversTable } from '@/pages/zones/zone-detail/zone-detail-nameservers-table'
import { ZoneDetailRecordTypesTable } from '@/pages/zones/zone-detail/zone-detail-record-types-table'
import { ZoneDetailRecordsPreview } from '@/pages/zones/zone-detail/zone-detail-records-preview'
import { ZoneDetailSoaTable } from '@/pages/zones/zone-detail/zone-detail-soa-table'
import { ZoneDetailSummaryTable } from '@/pages/zones/zone-detail/zone-detail-summary-table'

export type ZoneDetailTabbedSectionsProps = {
  loading: boolean
  isRefreshing: boolean
  metadata: ZoneDetailMetadata | null
  permissions: { editable: number; protected: number } | null
  addressMix: AddressComposition | null
  soa: ParsedSoa | null
  soaMalformed: boolean
  recordTypes: RecordTypeBucket[]
  nameservers: ZoneRecord[]
  previewRecords: ZoneRecord[]
  recordCount: number
  tableActions: ZoneDetailTableActions
  onCopyRevision: () => void
}

function TabLabel({ icon: Icon, children }: { icon: typeof Settings2; children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-3.5 shrink-0 opacity-80" />
      <span>{children}</span>
    </span>
  )
}

export function ZoneDetailTabbedSections({
  loading,
  isRefreshing,
  metadata,
  permissions,
  addressMix,
  soa,
  soaMalformed,
  recordTypes,
  nameservers,
  previewRecords,
  recordCount,
  tableActions,
  onCopyRevision,
}: ZoneDetailTabbedSectionsProps) {
  return (
    <Tabs className="w-full gap-3" defaultValue="overview">
      <TabsList className="w-fit max-w-full" size="sm" variant="underline">
        <TabsTrigger value="overview">
          <TabLabel icon={Settings2}>Overview</TabLabel>
        </TabsTrigger>
        <TabsTrigger value="authority">
          <TabLabel icon={FileKey2}>Authority</TabLabel>
        </TabsTrigger>
        <TabsTrigger value="records">
          <TabLabel icon={Layers}>Records</TabLabel>
        </TabsTrigger>
        <TabsTrigger value="preview">
          <TabLabel icon={ListTree}>Preview</TabLabel>
        </TabsTrigger>
      </TabsList>

      <TabsContent className="flex flex-col gap-2" value="overview">
        <ZoneDetailSummaryTable
          addressMix={addressMix}
          loading={loading}
          metadata={metadata}
          onCopyRevision={onCopyRevision}
          permissions={permissions}
        />
      </TabsContent>

      <TabsContent className="flex flex-col gap-2" value="authority">
        <ZoneDetailSoaTable loading={loading} malformed={soaMalformed} soa={soa} />
        <ZoneDetailNameserversTable
          isRefreshing={isRefreshing}
          loading={loading}
          nameservers={nameservers}
          tableActions={tableActions}
        />
      </TabsContent>

      <TabsContent className="flex flex-col gap-2" value="records">
        <ZoneDetailRecordTypesTable breakdown={recordTypes} loading={loading} />
      </TabsContent>

      <TabsContent className="flex flex-col gap-2" value="preview">
        <ZoneDetailRecordsPreview
          isRefreshing={isRefreshing}
          loading={loading}
          previewRecords={previewRecords}
          recordCount={recordCount}
        />
      </TabsContent>
    </Tabs>
  )
}
