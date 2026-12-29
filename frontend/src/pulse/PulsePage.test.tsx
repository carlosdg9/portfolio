import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../lib/i18n'
import { ThemeProvider } from '../lib/theme'
import PulseProjectShowcase from '../components/PulseProjectShowcase'
import PulsePage from './PulsePage'

const MOCK_LATEST = {
  schema_version: '1.0',
  generated_at: '2026-12-29T10:00:00Z',
  items: [
    {
      id: 'sig-ai',
      title: 'Claude Sonnet 5 architecture notes',
      summary: 'Frontier model release details.',
      url: 'https://www.anthropic.com/news/claude-5',
      source: 'Anthropic Newsroom',
      category: 'AI_MODELS',
      severity: 'INFO',
      ingestion_method: 'SCRAPER',
      published_at: '2026-12-29T09:30:00Z',
      fetched_at: '2026-12-29T10:00:00Z',
      tags: ['ai'],
    },
    {
      id: 'sig-sec',
      title: 'CISA adds active RCE zero-day to KEV catalog',
      summary: 'Confirmed active exploitation.',
      url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
      source: 'CISA Known Exploited Vulnerabilities',
      category: 'VULNERABILITY',
      severity: 'CRITICAL',
      ingestion_method: 'API',
      published_at: '2026-12-29T08:15:00Z',
      fetched_at: '2026-12-29T10:00:00Z',
      tags: ['kev', 'zero-day'],
    },
    {
      id: 'sig-dev',
      title: 'OpenAI Python SDK v3.80.0 released',
      summary: 'Typed streaming improvements.',
      url: 'https://github.com/openai/openai-python/releases/tag/v3.80.0',
      source: 'OpenAI Python SDK Releases',
      category: 'DEV_TOOLS',
      severity: 'INFO',
      ingestion_method: 'API',
      published_at: '2026-12-29T07:00:00Z',
      fetched_at: '2026-12-29T10:00:00Z',
      tags: ['sdk'],
    },
  ],
}

const MOCK_HEALTH = {
  schema_version: '1.0',
  generated_at: '2026-12-29T10:00:00Z',
  sources: {
    'openai-news': {
      source_id: 'openai-news',
      source_name: 'OpenAI News',
      ingestion_method: 'RSS',
      status: 'OK',
      fallback_level: 1,
      latency_ms: 95,
      items_count: 10,
    },
    'cisa-kev': {
      source_id: 'cisa-kev',
      source_name: 'CISA Known Exploited Vulnerabilities',
      ingestion_method: 'API',
      status: 'OK',
      fallback_level: 1,
      latency_ms: 142,
      items_count: 15,
    },
  },
}

const MOCK_INDEX = {
  schema_version: '1.0',
  generated_at: '2026-12-29T10:00:00Z',
  months: [{ month: '2026-12', count: 3, path: 'archive/2026-12.json' }],
}

beforeEach(() => {
  window.scrollTo = vi.fn()
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    if (url.endsWith('/latest.json')) {
      return new Response(JSON.stringify(MOCK_LATEST), { status: 200 })
    }
    if (url.endsWith('/health.json')) {
      return new Response(JSON.stringify(MOCK_HEALTH), { status: 200 })
    }
    if (url.endsWith('/archive/index.json')) {
      return new Response(JSON.stringify(MOCK_INDEX), { status: 200 })
    }
    return new Response(null, { status: 404 })
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderWithProviders(ui: React.ReactElement, initialEntries = ['/pulse']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('PulseProjectShowcase & PulsePage', () => {
  it('renders live telemetry and direct links to /pulse and 3D network inside Projects card', async () => {
    renderWithProviders(<PulseProjectShowcase baseUrl="https://data.carlosdiaz.pro" />, ['/'])

    expect(await screen.findByText(/2\/2/)).toBeInTheDocument()
    expect(
      screen.getByText(/CISA adds active RCE zero-day to KEV catalog/i),
    ).toBeInTheDocument()

    const links = screen.getAllByRole('link')
    const hrefs = links.map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('/pulse')
    expect(hrefs).toContain('/pulse?view=network')
  })

  it('renders CD / pulse Bento highlights, explains selected filters, and switches to 3D Network view', async () => {
    renderWithProviders(<PulsePage baseUrl="https://data.carlosdiaz.pro" />, ['/pulse'])

    expect(
      await screen.findAllByText(/CISA adds active RCE zero-day to KEV catalog/i),
    ).not.toHaveLength(0)

    // Clicking a filter updates the self-explanatory caption
    const scraperButtons = screen.getAllByRole('button', { name: /Scraper Resiliente|Resilient Scraper/i })
    fireEvent.click(scraperButtons[0])

    await waitFor(() => {
      expect(screen.getByText(/JSON-LD\/OpenGraph/i)).toBeInTheDocument()
    })

    // Switch to 3D Global Network & Architecture tab
    const networkTab = screen.getByRole('tab', { name: /3D/i })
    fireEvent.click(networkTab)

    expect(await screen.findByText(/95 ms/i)).toBeInTheDocument()

    // Select CISA KEV node and verify live latency updates to 142 ms
    const cisaNodeBtn = screen.getByRole('button', { name: /CISA KEV/i })
    fireEvent.click(cisaNodeBtn)

    expect(await screen.findByText(/142 ms/i)).toBeInTheDocument()
  })
})
