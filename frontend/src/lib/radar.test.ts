import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  RADAR_TIMEOUT_MS,
  decodeBasicHtmlEntities,
  fetchLatestRadar,
  isInformationalNoiseItem,
  isSafeHttpsUrl,
  parseArchiveIndex,
  parseLatestFeed,
  parsePipelineHealth,
  selectCuratedHighlights,
  selectTopSignalItems,
  type RadarItem,
} from './radar'

const SAMPLE_LATEST_PAYLOAD = {
  schema_version: '1.0',
  generated_at: '2026-12-22T20:30:52.232756Z',
  items: [
    {
      id: 'item-info-newest',
      title: 'Introducing Claude Opus&nbsp;5.6 and AI R&amp;D updates',
      summary: 'Announcements',
      url: 'https://www.anthropic.com/news/announcements',
      source: 'Anthropic Newsroom',
      category: 'AI_MODELS',
      severity: 'INFO',
      ingestion_method: 'SCRAPER',
      published_at: '2026-12-22T20:30:52.232756Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['anthropic-news'],
    },
    {
      id: 'item-critical-older',
      title: 'Apple patches MobileBackup zero-day flaw exploited in attacks',
      summary: 'Zero-day security update.',
      url: 'https://www.bleepingcomputer.com/news/security/apple-patches-mobilebackup-zero-day-flaw-exploited-in-attacks',
      source: 'BleepingComputer Security News',
      category: 'CYBER_THREAT',
      severity: 'CRITICAL',
      ingestion_method: 'RSS',
      published_at: '2026-12-22T10:05:05Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['security'],
    },
    {
      id: 'item-critical-newer',
      title: 'Vercel removes 9,100 malicious AI skills stealing Windows credentials',
      summary: 'Threat actors flooded rankings.',
      url: 'https://www.bleepingcomputer.com/news/security/vercel-removes-9-100-malicious-ai-skills-stealing-windows-credentials',
      source: 'BleepingComputer Security News',
      category: 'CYBER_THREAT',
      severity: 'CRITICAL',
      ingestion_method: 'RSS',
      published_at: '2026-12-22T16:32:08Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['security', 'artificial intelligence'],
    },
    {
      id: 'item-high-cve',
      title: 'Chromium CVE-2026-141906: Out of bounds read in FileSystem in Google Chrome',
      summary: 'Information published.',
      url: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-141906',
      source: 'Microsoft Security Response Center',
      category: 'VULNERABILITY',
      severity: 'HIGH',
      ingestion_method: 'RSS',
      published_at: '2026-12-22T08:30:02Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['cve'],
    },
    {
      id: 'item-devtools-api',
      title: 'OpenAI Python SDK Releases v3.75.0',
      summary: 'Features and fixes.',
      url: 'https://github.com/openai/openai-python/releases/tag/v3.75.0',
      source: 'OpenAI Python SDK Releases',
      category: 'DEV_TOOLS',
      severity: 'INFO',
      ingestion_method: 'API',
      published_at: '2026-12-22T19:29:29Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['release'],
    },
  ],
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('isSafeHttpsUrl', () => {
  it('accepts valid https:// URLs', () => {
    expect(isSafeHttpsUrl('https://www.anthropic.com/news/security')).toBe(true)
    expect(isSafeHttpsUrl('https://learn.carlosdiaz.pro/radar?cat=AI_MODELS#top')).toBe(true)
  })

  it('rejects javascript:, data:, vbscript:, http:, relative, and malformed URLs', () => {
    const unsafeUrls = [
      'javascript:alert(1)',
      'JAVASCRIPT:void(0)',
      '  javascript:alert(document.cookie)  ',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      'http://example.com/insecure',
      'ftp://files.example.com/report.pdf',
      '/relative/path',
      '//protocol-relative.example.com',
      '',
      '   ',
      'not a url',
    ]

    for (const url of unsafeUrls) {
      expect(isSafeHttpsUrl(url), `expected "${url}" to be rejected`).toBe(false)
    }
  })
})

describe('decodeBasicHtmlEntities', () => {
  it('decodes basic HTML entities into plain text without touching tags', () => {
    expect(decodeBasicHtmlEntities('Claude Opus&nbsp;5.6 &amp; R&amp;D')).toBe(
      'Claude Opus 5.6 & R&D',
    )
    expect(decodeBasicHtmlEntities('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;')).toBe(
      '<script>alert("x")</script>',
    )
  })
})

describe('parseLatestFeed', () => {
  it('parses a valid latest.json payload and decodes HTML entities in titles', () => {
    const parsed = parseLatestFeed(SAMPLE_LATEST_PAYLOAD)
    expect(parsed).not.toBeNull()
    expect(parsed?.schema_version).toBe('1.0')
    expect(parsed?.items).toHaveLength(5)
    expect(parsed?.items[0].title).toBe('Introducing Claude Opus 5.6 and AI R&D updates')
  })

  it('accepts enriched optional fields (excerpt, highlights, extraction_layer, geo) while staying backward-compatible', () => {
    const enrichedPayload = {
      schema_version: '1.0',
      generated_at: '2027-01-01T12:00:00Z',
      items: [
        {
          id: 'enriched-1',
          title: 'Claude Safety &amp; Alignment Report',
          summary: 'Short summary for cards.',
          excerpt: 'Extended clean excerpt with rich details from the official article.',
          highlights: ['Point one &amp; details', 'Point two&nbsp;verified'],
          url: 'https://www.anthropic.com/news/safety-report',
          source: 'Anthropic Newsroom',
          source_id: 'anthropic-news',
          extraction_layer: 'scraper:css+article',
          category: 'AI_MODELS',
          severity: 'INFO',
          ingestion_method: 'SCRAPER',
          published_at: '2027-01-01T10:00:00Z',
          fetched_at: '2027-01-01T12:00:00Z',
          tags: ['anthropic-news'],
          source_origin: {
            country_code: 'US',
            label: 'San Francisco, CA',
            lat: 37.789,
            lng: -122.401,
          },
          mentioned_countries: [
            { country_code: 'UA', label: 'Ukraine', lat: 50.4501, lng: 30.5234 },
          ],
        },
      ],
    }

    const parsed = parseLatestFeed(enrichedPayload)
    expect(parsed).not.toBeNull()
    expect(parsed?.items).toHaveLength(1)
    const item = parsed!.items[0]
    expect(item.title).toBe('Claude Safety & Alignment Report')
    expect(item.excerpt).toBe('Extended clean excerpt with rich details from the official article.')
    expect(item.highlights).toEqual(['Point one & details', 'Point two verified'])
    expect(item.extraction_layer).toBe('scraper:css+article')
    expect(item.source_origin?.country_code).toBe('US')
    expect(item.mentioned_countries?.[0].country_code).toBe('UA')
  })

  it('discards items with javascript: or non-https URLs while keeping valid sibling items', () => {
    const mixedPayload = {
      schema_version: '1.0',
      generated_at: '2026-12-22T20:30:52Z',
      items: [
        SAMPLE_LATEST_PAYLOAD.items[1],
        {
          ...SAMPLE_LATEST_PAYLOAD.items[0],
          id: 'xss-javascript',
          url: 'javascript:alert(1)',
        },
        {
          ...SAMPLE_LATEST_PAYLOAD.items[0],
          id: 'xss-data',
          url: 'data:text/html,<svg onload=alert(1)>',
        },
        {
          ...SAMPLE_LATEST_PAYLOAD.items[0],
          id: 'insecure-http',
          url: 'http://example.com/news',
        },
        {
          id: 'corrupt-missing-fields',
          title: '',
          url: 'https://example.com/ok',
        },
        {
          ...SAMPLE_LATEST_PAYLOAD.items[0],
          id: 'invalid-severity',
          severity: 'ULTRA_EXTREME',
        },
      ],
    }

    const parsed = parseLatestFeed(mixedPayload)
    expect(parsed).not.toBeNull()
    expect(parsed?.items).toHaveLength(1)
    expect(parsed?.items[0].id).toBe('item-critical-older')
  })

  it('returns null for corrupt top-level payloads', () => {
    const corruptPayloads: unknown[] = [
      null,
      undefined,
      'not json',
      42,
      [],
      {},
      { schema_version: '1.0', generated_at: 'not-a-date', items: [] },
      { schema_version: '1.0', generated_at: '2026-12-22T20:30:52Z', items: 'not-an-array' },
    ]

    for (const payload of corruptPayloads) {
      expect(parseLatestFeed(payload)).toBeNull()
    }
  })
})

describe('selectTopSignalItems', () => {
  it('prioritizes CRITICAL and HIGH items first, then newest published_at, capped at limit', () => {
    const parsed = parseLatestFeed(SAMPLE_LATEST_PAYLOAD)
    expect(parsed).not.toBeNull()

    const top = selectTopSignalItems(parsed!.items, 4)
    expect(top.map((item) => item.id)).toEqual([
      'item-critical-newer',
      'item-critical-older',
      'item-high-cve',
      'item-info-newest',
    ])
  })

  it('deduplicates items with identical ids', () => {
    const parsed = parseLatestFeed(SAMPLE_LATEST_PAYLOAD)
    const duplicated: RadarItem[] = [parsed!.items[1], parsed!.items[1]]
    expect(selectTopSignalItems(duplicated, 6)).toHaveLength(1)
  })

  it('demotes MSRC informational acknowledgement noise behind genuine signals', () => {
    const parsed = parseLatestFeed(SAMPLE_LATEST_PAYLOAD)!
    const noisyItem: RadarItem = {
      ...parsed.items[3],
      id: 'msrc-noise',
      severity: 'HIGH',
      summary: 'Updated an acknowledgement. This is an informational change only.',
    }
    expect(isInformationalNoiseItem(noisyItem)).toBe(true)

    const ranked = selectTopSignalItems([noisyItem, parsed.items[0]], 2)
    expect(ranked[0].id).toBe('item-info-newest')
    expect(ranked[1].id).toBe('msrc-noise')
  })
})

describe('selectCuratedHighlights & telemetry schemas', () => {
  it('picks 3 diverse items across security, AI models, and dev tools without repeating sources', () => {
    const parsed = parseLatestFeed(SAMPLE_LATEST_PAYLOAD)!
    const highlights = selectCuratedHighlights(parsed.items, 3)
    expect(highlights).toHaveLength(3)
    const categories = highlights.map((h) => h.category)
    expect(categories).toContain('CYBER_THREAT')
    expect(categories).toContain('AI_MODELS')
    expect(categories).toContain('DEV_TOOLS')
  })

  it('validates archive/index.json and rejects path traversal entries', () => {
    const index = parseArchiveIndex({
      schema_version: '1.0',
      generated_at: '2026-12-29T10:00:00Z',
      months: [
        { month: '2026-12', count: 42, path: 'archive/2026-12.json' },
        { month: '2026-11', count: 10, path: '../secret.json' },
      ],
    })
    expect(index).not.toBeNull()
    expect(index?.months).toHaveLength(1)
    expect(index?.months[0].month).toBe('2026-12')
  })

  it('validates health.json and sorts FAILED -> DEGRADED -> OK', () => {
    const health = parsePipelineHealth({
      schema_version: '1.0',
      generated_at: '2026-12-29T10:00:00Z',
      sources: {
        okSrc: {
          source_id: 'openai-news',
          source_name: 'OpenAI News',
          ingestion_method: 'RSS',
          status: 'OK',
          latency_ms: 110,
          items_count: 8,
        },
        degSrc: {
          source_id: 'anthropic-news',
          source_name: 'Anthropic Newsroom',
          ingestion_method: 'SCRAPER',
          status: 'DEGRADED',
          fallback_level: 2,
          latency_ms: 340,
          items_count: 5,
        },
      },
    })
    expect(health).not.toBeNull()
    expect(health?.sources.map((s) => s.status)).toEqual(['DEGRADED', 'OK'])
  })
})

describe('fetchLatestRadar', () => {
  it('fetches and validates latest.json from the configured base URL', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_LATEST_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const result = await fetchLatestRadar({
      baseUrl: 'https://data.carlosdiaz.pro/',
      fetchImpl: fetchMock,
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'https://data.carlosdiaz.pro/latest.json',
      expect.objectContaining({
        method: 'GET',
        signal: expect.any(AbortSignal),
      }),
    )
    expect(result?.items).toHaveLength(5)
  })

  it('degrades silently (returns null) on HTTP error, network error, or malformed JSON', async () => {
    const httpErrorFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }))
    expect(await fetchLatestRadar({ fetchImpl: httpErrorFetch })).toBeNull()

    const networkErrorFetch = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await fetchLatestRadar({ fetchImpl: networkErrorFetch })).toBeNull()

    const badJsonFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('{corrupt-json', { status: 200 }),
    )
    expect(await fetchLatestRadar({ fetchImpl: badJsonFetch })).toBeNull()
  })

  it('aborts the request after the 5s timeout and returns null', async () => {
    vi.useFakeTimers()

    let observedSignal: AbortSignal | undefined
    const hangingFetch = vi.fn<typeof fetch>().mockImplementation((_input, init) => {
      observedSignal = init?.signal ?? undefined
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'))
        })
      })
    })

    const promise = fetchLatestRadar({ fetchImpl: hangingFetch })

    expect(observedSignal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(RADAR_TIMEOUT_MS)
    expect(observedSignal?.aborted).toBe(true)

    const result = await promise
    expect(result).toBeNull()
  })
})
