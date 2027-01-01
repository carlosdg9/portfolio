import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../lib/i18n'
import { SUPPORTED_LANGUAGES } from '../lib/language'
import { ThemeProvider } from '../lib/theme'
import LanguageSwitcher from '../components/LanguageSwitcher'
import PulseProjectShowcase from '../components/PulseProjectShowcase'
import ThemeToggleButton from '../components/ThemeToggleButton'
import { PULSE_COPY, buildGlobePoints } from './pulseData'
import { parseLatestFeed, parsePipelineHealth } from '../lib/radar'
import { LegacyTechNewsRedirect } from '../AppRouter'
import PulsePage from './PulsePage'

const MOCK_LATEST = {
  schema_version: '1.0',
  generated_at: '2027-01-01T12:26:56Z',
  items: [
    {
      id: 'sig-ai',
      title: 'Piloting a speed limit on AI self-improvement',
      summary: 'Anthropic outlines safety guardrails for autonomous research.',
      excerpt:
        'Detailed excerpt explaining the safeguards, evaluation protocols, and oversight milestones published by Anthropic.',
      highlights: [
        'Independent safety evaluation threshold before scaling.',
        'Hardware attestation checkpoints across training clusters.',
      ],
      url: 'https://www.anthropic.com/news/piloting-a-speed-limit',
      source: 'Anthropic Newsroom',
      source_id: 'anthropic-news',
      extraction_layer: 'scraper:css+article',
      category: 'AI_MODELS',
      severity: 'INFO',
      ingestion_method: 'SCRAPER',
      published_at: '2027-01-01T09:30:00Z',
      fetched_at: '2027-01-01T12:26:56Z',
      tags: ['anthropic-news'],
      source_origin: {
        country_code: 'US',
        label: 'San Francisco, CA',
        lat: 37.789,
        lng: -122.401,
      },
      mentioned_countries: [
        { country_code: 'GB', label: 'United Kingdom', lat: 51.5074, lng: -0.1278 },
      ],
    },
    {
      id: 'sig-sec',
      title: 'CVE-2026-160777: CISA adds active RCE zero-day to KEV catalog',
      summary: 'Confirmed active exploitation in enterprise gateways.',
      excerpt:
        'Confirmed active exploitation in enterprise gateways. Apply vendor patch 4.2.1 immediately.',
      highlights: [
        'Vendor / Product: Acme Corp — Edge Gateway',
        'Required action: Apply vendor patch 4.2.1 immediately.',
      ],
      url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-160777',
      source: 'CISA Known Exploited Vulnerabilities',
      source_id: 'cisa-kev',
      extraction_layer: 'api:cisa_kev',
      category: 'VULNERABILITY',
      severity: 'CRITICAL',
      ingestion_method: 'API',
      published_at: '2027-01-01T08:15:00Z',
      fetched_at: '2027-01-01T12:26:56Z',
      tags: ['cisa-kev', 'cve-2026-160777'],
      source_origin: {
        country_code: 'US',
        label: 'Washington, D.C.',
        lat: 38.8816,
        lng: -77.091,
      },
      mentioned_countries: [
        { country_code: 'US', label: 'United States', lat: 38.9072, lng: -77.0369 },
        { country_code: 'DE', label: 'Germany', lat: 52.52, lng: 13.405 },
      ],
    },
    {
      id: 'sig-dev',
      title: 'OpenAI Python SDK v3.77.0 released',
      summary: 'Typed streaming improvements and responses updates.',
      excerpt: 'Added typed streaming helpers and fixed retry jitter on HTTP 429.',
      highlights: ['Added typed streaming helpers', 'Fixed retry jitter on HTTP 429'],
      url: 'https://github.com/openai/openai-python/releases/tag/v3.77.0',
      source: 'OpenAI Python SDK Releases',
      source_id: 'github-openai-sdk',
      extraction_layer: 'api:github_releases',
      category: 'DEV_TOOLS',
      severity: 'INFO',
      ingestion_method: 'API',
      published_at: '2027-01-01T07:00:00Z',
      fetched_at: '2027-01-01T12:26:56Z',
      tags: ['release', 'github-openai-sdk'],
      source_origin: {
        country_code: 'US',
        label: 'San Francisco, CA',
        lat: 37.7749,
        lng: -122.4194,
      },
      mentioned_countries: [],
    },
  ],
}

const MOCK_HEALTH = {
  schema_version: '1.0',
  generated_at: '2027-01-01T12:26:56Z',
  sources: {
    'openai-news': {
      source_id: 'openai-news',
      source_name: 'OpenAI News',
      ingestion_method: 'RSS',
      status: 'OK',
      fallback_level: 1,
      latency_ms: 95,
      items_count: 20,
      origin: { country_code: 'US', label: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
    },
    'cisa-kev': {
      source_id: 'cisa-kev',
      source_name: 'CISA Known Exploited Vulnerabilities',
      ingestion_method: 'API',
      status: 'OK',
      fallback_level: 1,
      latency_ms: 142,
      items_count: 25,
      origin: { country_code: 'US', label: 'Washington, D.C.', lat: 38.8816, lng: -77.091 },
    },
  },
}

const MOCK_INDEX = {
  schema_version: '1.0',
  generated_at: '2027-01-01T12:26:56Z',
  months: [{ month: '2027-01', count: 3, path: 'archive/2027-01.json' }],
}

beforeEach(() => {
  localStorage.clear()
  document.cookie = 'cd_lang=; Path=/; Max-Age=0'
  document.cookie = 'cd_theme=; Path=/; Max-Age=0'
  document.documentElement.classList.remove('dark')
  document.documentElement.lang = 'es'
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

function renderWithProviders(
  ui: React.ReactElement,
  initialEntries = ['/tech-news'],
  lang: 'es' | 'en' = 'es',
) {
  localStorage.setItem('lang', lang)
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

describe('Tech News Showcase, Drawer, Globe & 6-Language i18n', () => {
  it('rebrands completely away from Pulso/Pulse across all 6 languages and enforces native Polish plural declensions', () => {
    const expectedTitles: Record<string, { menu: string; header: string }> = {
      es: { menu: 'Novedades Tech', header: 'Lo último en tecnología, IA y ciberseguridad' },
      en: { menu: "What's New in Tech", header: 'Latest official updates in Tech, AI & Cybersecurity' },
      pl: { menu: 'Nowości Tech', header: 'Co nowego w świecie technologii, AI i cyberbezpieczeństwa' },
      de: { menu: 'Tech-Neuheiten', header: 'Neues aus IT, KI & Cybersicherheit' },
      fr: { menu: 'Nouveautés Tech', header: 'Quoi de neuf dans la Tech, l’IA et la Cyber' },
      it: { menu: 'Novità Tech', header: 'Le ultime novità su tecnologia, IA e cybersicurezza' },
    }

    expect(SUPPORTED_LANGUAGES.map((l) => l.code)).toEqual(['es', 'en', 'pl', 'de', 'fr', 'it'])

    for (const meta of SUPPORTED_LANGUAGES) {
      const copy = PULSE_COPY[meta.code]
      expect(copy.menuTitle).toBe(expectedTitles[meta.code].menu)
      expect(copy.heroTitle).toBe(expectedTitles[meta.code].header)
      expect(copy.heroTitle.toLowerCase()).not.toContain('pulso')
      expect(copy.appTitle.toLowerCase()).not.toContain('pulse')
    }

    // Native Polish Slavic plural declensions (1, 2-4, 5+/12-14)
    expect(PULSE_COPY.pl.globeSourcesLinked(1)).toBe('1 źródło')
    expect(PULSE_COPY.pl.globeSourcesLinked(3)).toBe('3 źródła')
    expect(PULSE_COPY.pl.globeSourcesLinked(5)).toBe('5 źródeł')
    expect(PULSE_COPY.pl.globeSourcesLinked(12)).toBe('12 źródeł')
    expect(PULSE_COPY.pl.globeAllCountriesCount(1, 2)).toBe(
      '1 punkt źródłowy · 2 wspomniane kraje',
    )
    expect(PULSE_COPY.pl.globeAllCountriesCount(5, 7)).toBe(
      '5 punktów źródłowych · 7 wspomnianych krajów',
    )
  })

  it('renders live telemetry and direct links to /tech-news and 3D network inside Projects card', async () => {
    renderWithProviders(<PulseProjectShowcase baseUrl="https://data.carlosdiaz.pro" />, ['/?lang=es'])

    expect(await screen.findByText(/2\/2/)).toBeInTheDocument()
    expect(
      screen.getByText(/CVE-2026-160777: CISA adds active RCE zero-day to KEV catalog/i),
    ).toBeInTheDocument()

    const links = screen.getAllByRole('link')
    const hrefs = links.map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('/tech-news')
    expect(hrefs).toContain('/tech-news?view=network')
  })

  it('opens the interactive extraction drawer when clicking a news story and switches to 3D globe without arcs', async () => {
    renderWithProviders(<PulsePage baseUrl="https://data.carlosdiaz.pro" />, ['/tech-news?lang=es'])

    const headlineButtons = await screen.findAllByRole('button', {
      name: /Piloting a speed limit on AI self-improvement/i,
    })

    // SEO title and <meta name="description"> updated dynamically without Pulso/Pulse
    expect(document.title).toContain('Novedades Tech')
    const metaDesc = document.querySelector('meta[name="description"]')
    expect(metaDesc?.getAttribute('content')).toBe(PULSE_COPY.es.seoDescription)

    fireEvent.click(headlineButtons[0])

    // Drawer opens with extended excerpt, highlights, extraction layer, and safe official link
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(
      screen.getByText(/Detailed excerpt explaining the safeguards/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Independent safety evaluation threshold before scaling/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Scraper HTML · Portada \+ Artículo completo/i)).toBeInTheDocument()

    const officialLink = screen.getByRole('link', {
      name: /Abrir comunicado oficial en Anthropic Newsroom/i,
    })
    expect(officialLink).toHaveAttribute(
      'href',
      'https://www.anthropic.com/news/piloting-a-speed-limit',
    )
    expect(officialLink).toHaveAttribute('target', '_blank')
    expect(officialLink).toHaveAttribute('rel', 'noopener noreferrer')

    // Close drawer via Escape
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    // Switch to 3D Global Map & Architecture tab
    const networkTab = screen.getByRole('tab', { name: /3D/i })
    fireEvent.click(networkTab)

    expect(await screen.findByText(/142 ms/i)).toBeInTheDocument()
    expect(screen.getByText(/Origen de la fuente/i)).toBeInTheDocument()
    expect(screen.getByText(/País mencionado en noticias/i)).toBeInTheDocument()
  })

  it('builds globe points for all source hubs and mentioned countries with zero hardcoded Spain/WEUR targets', () => {
    const feed = parseLatestFeed(MOCK_LATEST)!
    const health = parsePipelineHealth(MOCK_HEALTH)!
    const points = buildGlobePoints(feed.items, health)

    const codes = new Set(points.map((p) => p.countryCode))
    expect(codes.has('US')).toBe(true)
    expect(codes.has('GB')).toBe(true)
    expect(codes.has('DE')).toBe(true)
    // No fake Frankfurt/Spain hub unless actually present in data
    expect(points.some((p) => p.label.includes('WEUR'))).toBe(false)
  })

  it('supports keyboard navigation across all 6 languages in LanguageSwitcher', async () => {
    renderWithProviders(<LanguageSwitcher />, ['/tech-news?lang=es'])

    const trigger = screen.getByRole('button', { name: /Seleccionar idioma/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(6)

    // Move to Polish ('pl' is index 2, from 'es' index 0 -> ArrowDown x2 -> Enter)
    fireEvent.keyDown(trigger.parentElement!, { key: 'ArrowDown' })
    fireEvent.keyDown(trigger.parentElement!, { key: 'ArrowDown' })
    fireEvent.keyDown(trigger.parentElement!, { key: 'Enter' })

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('pl')
      expect(localStorage.getItem('lang')).toBe('pl')
    })
  })

  it('uses View Transitions API when supported and falls back cleanly otherwise', () => {
    const startViewTransitionMock = vi.fn((cb: () => void) => {
      cb()
      return {
        ready: Promise.resolve(),
        finished: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: vi.fn(),
      }
    })
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: startViewTransitionMock,
    })
    Element.prototype.animate = vi.fn() as unknown as typeof Element.prototype.animate

    renderWithProviders(<ThemeToggleButton />, ['/'])
    const toggleBtn = screen.getByRole('button', { name: /tema|theme/i })
    fireEvent.click(toggleBtn, { clientX: 320, clientY: 24 })

    expect(startViewTransitionMock).toHaveBeenCalledTimes(1)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    // Fallback when startViewTransition is removed
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: undefined,
    })
    fireEvent.click(toggleBtn)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('redirects legacy /pulse routes to /tech-news while preserving query params', () => {
    function LocationProbe() {
      const loc = useLocation()
      return <span data-testid="loc">{`${loc.pathname}${loc.search}`}</span>
    }

    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/pulse?view=network']}>
          <Routes>
            <Route path="/pulse" element={<LegacyTechNewsRedirect />} />
            <Route path="/tech-news" element={<LocationProbe />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )
    expect(screen.getByTestId('loc')).toHaveTextContent('/tech-news?view=network')
  })
})
