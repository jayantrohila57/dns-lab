import { z } from 'zod'

export const apiErrorSchema = z.object({
  error: z.string(),
})

export const apiHealthSchema = z.object({
  status: z.literal('ok'),
})

export const corednsProbeSchema = z.object({
  service: z.literal('coredns'),
  status: z.enum(['healthy', 'ready']),
})

export const zoneSummarySchema = z.object({
  name: z.string(),
  serial: z.number(),
  revision: z.string(),
  record_count: z.number(),
})

export const zoneListSchema = z.array(zoneSummarySchema)

export const zoneRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  ttl: z.number(),
  value: z.string(),
  editable: z.boolean(),
})

export const zoneViewSchema = zoneSummarySchema.extend({
  records: z.array(zoneRecordSchema),
})

export type ApiHealth = z.infer<typeof apiHealthSchema>
export type CorednsProbe = z.infer<typeof corednsProbeSchema>
export type ZoneSummary = z.infer<typeof zoneSummarySchema>
export type ZoneRecord = z.infer<typeof zoneRecordSchema>
export type ZoneView = z.infer<typeof zoneViewSchema>
