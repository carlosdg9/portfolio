import { z } from 'zod'

export const RADAR_DEFAULT_BASE_URL = 'https://data.carlosdiaz.pro'
export const RADAR_FULL_VIEW_URL = '/tech-news'
export const RADAR_TIMEOUT_MS = 5000

const HTML_ENTITY_MAP: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&lt;': '<',
  '&gt;': '>',
  '&mdash;': '—',
  '&ndash;': '–',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&hellip;': '…',
}

export function decodeBasicHtmlEntities(value: string): string {
  return value
    .replace(/&(nbsp|amp|quot|#39|apos|lt|gt|mdash|ndash|rsquo|lsquo|ldquo|rdquo|hellip);/gi, (match) => {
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

export const RADAR_SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const
export const RadarSeveritySchema = z.enum(RADAR_SEVERITIES)
export type RadarSeverity = z.infer<typeof RadarSeveritySchema>

export const RADAR_INGESTION_METHODS = ['API', 'RSS', 'SCRAPER'] as const
export const RadarIngestionMethodSchema = z.enum(RADAR_INGESTION_METHODS)
export type RadarIngestionMethod = z.infer<typeof RadarIngestionMethodSchema>

export const RADAR_HEALTH_STATUSES = ['OK', 'DEGRADED', 'FAILED'] as const
export const RadarHealthStatusSchema = z.enum(RADAR_HEALTH_STATUSES)
export type RadarHealthStatus = z.infer<typeof RadarHealthStatusSchema>

export const GeoPointSchema = z.object({
  country_code: z.string().trim().regex(/^[A-Z]{2}$/, 'ISO-3166 alpha-2 code required'),
  label: z.string().trim().min(1).max(120).transform(decodeBasicHtmlEntities),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

export type GeoPoint = z.infer<typeof GeoPointSchema>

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
  excerpt: z
    .string()
    .max(2500)
    .nullable()
    .optional()
    .transform((v) => (v ? decodeBasicHtmlEntities(v) : undefined)),
  highlights: z
    .array(z.string().trim().min(1).max(400).transform(decodeBasicHtmlEntities))
    .max(8)
    .optional()
    .default([]),
  url: z.string().trim().refine(isSafeHttpsUrl, 'URL must be a valid https:// URL'),
  source: z.string().trim().min(1).max(160),
  source_id: z.string().trim().min(1).max(64).nullable().optional(),
  extraction_layer: z.string().trim().min(1).max(64).nullable().optional(),
  category: z.string().trim().min(1).max(64),
  severity: RadarSeveritySchema,
  ingestion_method: RadarIngestionMethodSchema,
  published_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid published_at timestamp'),
  fetched_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid fetched_at timestamp'),
  tags: z.array(z.string().trim().min(1).max(64)).optional().default([]),
  source_origin: GeoPointSchema.nullable().optional(),
  mentioned_countries: z.array(GeoPointSchema).max(12).optional().default([]),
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

const ArchiveMonthEntrySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
  count: z.number().int().nonnegative(),
  path: z
    .string()
    .trim()
    .regex(/^archive\/\d{4}-\d{2}\.json$/, 'Invalid archive path'),
})

export type RadarArchiveMonthEntry = z.infer<typeof ArchiveMonthEntrySchema>

const ArchiveIndexEnvelopeSchema = z.object({
  schema_version: z.string().trim().min(1),
  generated_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid generated_at timestamp'),
  months: z.array(z.unknown()),
})

export interface RadarArchiveIndex {
  schema_version: string
  generated_at: string
  months: RadarArchiveMonthEntry[]
}

const ArchiveMonthEnvelopeSchema = z.object({
  schema_version: z.string().trim().min(1),
  generated_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid generated_at timestamp'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
  count: z.number().int().nonnegative().optional(),
  items: z.array(z.unknown()),
})

export interface RadarArchiveMonth extends LatestFeed {
  month: string
}

export const RadarSourceHealthSchema = z.object({
  source_id: z.string().trim().min(1).max(128),
  source_name: z.string().trim().min(1).max(160),
  ingestion_method: RadarIngestionMethodSchema,
  status: RadarHealthStatusSchema,
  fallback_level: z.number().int().nonnegative().optional().default(1),
  consecutive_failures: z.number().int().nonnegative().optional().default(0),
  http_status: z.number().int().nullable().optional().default(null),
  latency_ms: z.number().nonnegative().nullable().optional().default(null),
  last_success_at: z
    .string()
    .trim()
    .refine(isValidIsoTimestamp)
    .nullable()
    .optional()
    .default(null),
  last_attempt_at: z
    .string()
    .trim()
    .refine(isValidIsoTimestamp)
    .nullable()
    .optional()
    .default(null),
  circuit_open_until: z
    .string()
    .trim()
    .refine(isValidIsoTimestamp)
    .nullable()
    .optional()
    .default(null),
  items_count: z.number().int().nonnegative().optional().default(0),
  error: z.string().max(500).nullable().optional().default(null),
  origin: GeoPointSchema.nullable().optional(),
})

export type RadarSourceHealth = z.infer<typeof RadarSourceHealthSchema>

const PipelineHealthEnvelopeSchema = z.object({
  schema_version: z.string().trim().min(1),
  generated_at: z.string().trim().refine(isValidIsoTimestamp, 'Invalid generated_at timestamp'),
  sources: z.record(z.string(), z.unknown()),
})

export interface RadarPipelineHealth {
  schema_version: string
  generated_at: string
  sources: RadarSourceHealth[]
}

const SEVERITY_WEIGHT: Record<RadarSeverity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFO: 4,
}

const INFORMATIONAL_NOISE_RE =
  /informational change only|updated an acknowledgement|updated acknowledgment|editorial change only/i

export function isInformationalNoiseItem(item: Pick<RadarItem, 'summary'>): boolean {
  return INFORMATIONAL_NOISE_RE.test(item.summary)
}

export function getItemCountryCodes(item: RadarItem): string[] {
  const codes = new Set<string>()
  if (item.source_origin?.country_code) {
    codes.add(item.source_origin.country_code)
  }
  for (const country of item.mentioned_countries ?? []) {
    codes.add(country.country_code)
  }
  return Array.from(codes)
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

export function parseArchiveIndex(raw: unknown): RadarArchiveIndex | null {
  const envelope = ArchiveIndexEnvelopeSchema.safeParse(raw)
  if (!envelope.success) {
    return null
  }

  const months: RadarArchiveMonthEntry[] = []
  for (const candidate of envelope.data.months) {
    const parsed = ArchiveMonthEntrySchema.safeParse(candidate)
    if (parsed.success) {
      months.push(parsed.data)
    }
  }

  months.sort((a, b) => b.month.localeCompare(a.month))

  return {
    schema_version: envelope.data.schema_version,
    generated_at: envelope.data.generated_at,
    months,
  }
}

export function parseArchiveMonth(raw: unknown): RadarArchiveMonth | null {
  const envelope = ArchiveMonthEnvelopeSchema.safeParse(raw)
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
    month: envelope.data.month,
    items: validItems,
  }
}

export function parsePipelineHealth(raw: unknown): RadarPipelineHealth | null {
  const envelope = PipelineHealthEnvelopeSchema.safeParse(raw)
  if (!envelope.success) {
    return null
  }

  const sources: RadarSourceHealth[] = []
  for (const candidate of Object.values(envelope.data.sources)) {
    const parsed = RadarSourceHealthSchema.safeParse(candidate)
    if (parsed.success) {
      sources.push(parsed.data)
    }
  }

  const statusRank: Record<RadarHealthStatus, number> = {
    FAILED: 0,
    DEGRADED: 1,
    OK: 2,
  }

  sources.sort(
    (a, b) =>
      statusRank[a.status] - statusRank[b.status] || a.source_name.localeCompare(b.source_name),
  )

  return {
    schema_version: envelope.data.schema_version,
    generated_at: envelope.data.generated_at,
    sources,
  }
}

export function mergeUniqueRadarItems(existing: RadarItem[], incoming: RadarItem[]): RadarItem[] {
  const byId = new Map<string, RadarItem>()
  for (const item of existing) {
    byId.set(item.id, item)
  }
  for (const item of incoming) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item)
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => Date.parse(b.published_at) - Date.parse(a.published_at) || a.id.localeCompare(b.id),
  )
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
      const noiseDiff = Number(isInformationalNoiseItem(a)) - Number(isInformationalNoiseItem(b))
      if (noiseDiff !== 0) return noiseDiff

      const severityDiff = SEVERITY_WEIGHT[a.severity] - SEVERITY_WEIGHT[b.severity]
      if (severityDiff !== 0) return severityDiff

      const timeDiff = Date.parse(b.published_at) - Date.parse(a.published_at)
      if (timeDiff !== 0) return timeDiff

      return a.id.localeCompare(b.id)
    })
    .slice(0, Math.max(0, limit))
}

/**
 * Picks up to `limit` diverse protagonist items across distinct categories & sources
 * (e.g. 1 Security/CVE, 1 AI Models, 1 Dev Tools) so the Bento overview never repeats clones.
 */
export function selectCuratedHighlights(items: RadarItem[], limit = 3): RadarItem[] {
  const ranked = selectTopSignalItems(items, items.length)
  if (ranked.length <= limit) return ranked

  const preferredBuckets: string[][] = [
    ['VULNERABILITY', 'CYBER_THREAT'],
    ['AI_MODELS'],
    ['DEV_TOOLS', 'SPACE_TECH'],
  ]

  const picked: RadarItem[] = []
  const pickedIds = new Set<string>()
  const usedSources = new Set<string>()

  for (const bucket of preferredBuckets) {
    if (picked.length >= limit) break
    const match =
      ranked.find(
        (item) =>
          !pickedIds.has(item.id) &&
          !usedSources.has(item.source) &&
          !isInformationalNoiseItem(item) &&
          bucket.includes(item.category),
      ) ??
      ranked.find((item) => !pickedIds.has(item.id) && bucket.includes(item.category))

    if (match) {
      picked.push(match)
      pickedIds.add(match.id)
      usedSources.add(match.source)
    }
  }

  for (const item of ranked) {
    if (picked.length >= limit) break
    if (!pickedIds.has(item.id) && !usedSources.has(item.source)) {
      picked.push(item)
      pickedIds.add(item.id)
      usedSources.add(item.source)
    }
  }

  for (const item of ranked) {
    if (picked.length >= limit) break
    if (!pickedIds.has(item.id)) {
      picked.push(item)
      pickedIds.add(item.id)
    }
  }

  return picked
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

async function fetchRadarJson(
  relativePath: string,
  options: FetchLatestRadarOptions = {},
): Promise<unknown | null> {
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
    const endpoint = `${resolveRadarBaseUrl(baseUrl)}/${relativePath.replace(/^\/+/, '')}`
    const response = await fetchImpl(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch {
    return null
  } finally {
    globalThis.clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}

export async function fetchLatestRadar(
  options: FetchLatestRadarOptions = {},
): Promise<LatestFeed | null> {
  const payload = await fetchRadarJson('latest.json', options)
  return payload ? parseLatestFeed(payload) : null
}

export async function fetchRadarHealth(
  options: FetchLatestRadarOptions = {},
): Promise<RadarPipelineHealth | null> {
  const payload = await fetchRadarJson('health.json', options)
  return payload ? parsePipelineHealth(payload) : null
}

export async function fetchRadarArchiveIndex(
  options: FetchLatestRadarOptions = {},
): Promise<RadarArchiveIndex | null> {
  const payload = await fetchRadarJson('archive/index.json', options)
  return payload ? parseArchiveIndex(payload) : null
}

export async function fetchRadarArchiveMonth(
  month: string,
  options: FetchLatestRadarOptions = {},
): Promise<RadarArchiveMonth | null> {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return null
  }
  const payload = await fetchRadarJson(`archive/${month}.json`, options)
  return payload ? parseArchiveMonth(payload) : null
}
