import { z } from 'zod'

export const zoneFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Zone name is required')
    .regex(/^[a-z0-9.-]+$/i, 'Use letters, digits, dots, and hyphens'),
})

export type ZoneFormValues = z.infer<typeof zoneFormSchema>
