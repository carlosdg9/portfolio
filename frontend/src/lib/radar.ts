import { z } from 'zod'

export const RADAR_DEFAULT_BASE_URL = 'https://data.carlosdiaz.pro'
export const RADAR_FULL_VIEW_URL = 'https://learn.carlosdiaz.pro/radar'
export const RADAR_TIMEOUT_MS = 5000

const HTML_ENTITY_MAP: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&lt;': '<',
  '&gt;': '>',
}

export function decodeBasicHtmlEntities(value: string): string {
  return value
    .replace(/&(nbsp|amp|quot|#39|apos|lt|gt);/gi, (match) => {
      const normalized = match.toLowerCase()
      return HTML_ENTITY_MAP[normalized] ?? match
    })
    .replace(/\s+/g, ' ')
    .trim()
}

export function isSafeHttpsUrl(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' && parsed.hostname.length > 0
  } catch {
    return false
  }
}

function isValidIsoTimestamp(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  return !Number.isNaN(Date.parse(trimmed))
}

export const RadarSeveritySchema = z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'])
export type RadarSeverity = z.infer<typeof RadarSeveritySchema>

export const RadarIngestionMethodSchema = z.enum(['API', 'RSS', 'SCRAPER'])
export type RadarIngestionMethod = z.infer<typeof RadarIngestionMethodSchema>

export const RadarItemSchema = z.object({
  id: z.string().trim().min(1).max(128),
  title: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .transform(decodeBasicHtmlEntities)
    .refine((v) => v.length > 0, 'Title cannot be empty'),
  summary: z.string().max(2000).optional().default('').transform(decodeBasicHtmlEntities),
  url: z.string().trim().refine(isSafeHttpsUrl, 'URL must be a valid https:// URL'),
  source: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(64),
  severity: RadarSeveritySchema,
  ingestion_method: RadarIngestionMethodSchema,
  published_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid published_at timestamp'),
  fetched_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid fetched_at timestamp'),
  tags: z.array(z.string().trim().min(1).max(64)).optional().default([]),
})

export type RadarItem = z.infer<typeof RadarItemSchema>

const LatestFeedEnvelopeSchema = z.object({
  schema_version: z.string().trim().min(1),
  generated_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid generated_at timestamp'),
  items: z.array(z.unknown()),
})

export interface LatestFeed {
  schema_version: string
  generated_at: string
  items: RadarItem[]
}

const SEVERITY_WEIGHT: Record<RadarSeverity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFO: 4,
}

export function parseLatestFeed(raw: unknown): LatestFeed | null {
  const envelope = LatestFeedEnvelopeSchema.safeParse(raw)
  if (!envelope.success) {
    return null
  }

  const validItems: RadarItem[] = []
  for (const candidate of envelope.data.items) {
    const parsed = RadarItemSchema.safeParse(candidate)
    if (parsed.success) {
      validItems.push(parsed.data)
    }
  }

  return {
    schema_version: envelope.data.schema_version,
    generated_at: envelope.data.generated_at,
    items: validItems,
  }
}

export function selectTopSignalItems(items: RadarItem[], limit = 6): RadarItem[] {
  const seen = new Set<string>()
  const unique: RadarItem[] = []

  for (const item of items) {
    if (!seen.has(item.id)) {
      seen.add(item.id)
      unique.push(item)
    }
  }

  return unique
    .sort((a, b) => {
      const severityDiff = SEVERITY_WEIGHT[a.severity] - SEVERITY_WEIGHT[b.severity]
      if (severityDiff !== 0) return severityDiff

      const timeDiff = Date.parse(b.published_at) - Date.parse(a.published_at)
      if (timeDiff !== 0) return timeDiff

      return a.id.localeCompare(b.id)
    })
    .slice(0, Math.max(0, limit))
}

export function resolveRadarBaseUrl(override?: string): string {
  const raw = override ?? import.meta.env.VITE_RADAR_BASE_URL ?? RADAR_DEFAULT_BASE_URL
  const trimmed = typeof raw === 'string' ? raw.trim() : ''
  if (!trimmed) {
    return RADAR_DEFAULT_BASE_URL
  }

  const normalized = trimmed.replace(/\/+$/, '')

  if (normalized.startsWith('/') && !normalized.startsWith('//') && !normalized.includes('..')) {
    return normalized
  }

  if (isSafeHttpsUrl(normalized)) {
    return normalized
  }

  return RADAR_DEFAULT_BASE_URL
}

export interface FetchLatestRadarOptions {
  baseUrl?: string
  timeoutMs?: number
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}

export async function fetchLatestRadar(
  options: FetchLatestRadarOptions = {},
): Promise<LatestFeed | null> {
  const {
    baseUrl,
    timeoutMs = RADAR_TIMEOUT_MS,
    signal: externalSignal,
    fetchImpl = fetch,
  } = options

  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()

  if (externalSignal) {
    if (externalSignal.aborted) {
      return null
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true })
  }

  const timeoutId = globalThis.setTimeout(() => {
    controller.abort()
  }, timeoutMs)

  try {
    const endpoint = `${resolveRadarBaseUrl(baseUrl)}/latest.json`
    const response = await fetchImpl(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      return null
    }

    const payload: unknown = await response.json()
    return parseLatestFeed(payload)
  } catch {
    return null
  } finally {
    globalThis.clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}
