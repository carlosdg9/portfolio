import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import IntelBanner from './IntelBanner'
import { LanguageProvider } from '../lib/i18n'
import { RADAR_FULL_VIEW_URL } from '../lib/radar'

const MOCK_PAYLOAD = {
  schema_version: '1.0',
  generated_at: '2026-12-22T20:30:52.232756Z',
  items: [
    {
      id: 'item-info',
      title: 'General AI model update',
      summary: '',
      url: 'https://www.anthropic.com/news/security',
      source: 'Anthropic Newsroom',
      category: 'AI_MODELS',
      severity: 'INFO',
      ingestion_method: 'SCRAPER',
      published_at: '2026-12-22T20:30:52.232756Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: [],
    },
    {
      id: 'item-critical',
      title: 'Vercel removes 9,100 malicious AI skills',
      summary: 'Critical advisory',
      url: 'https://www.bleepingcomputer.com/news/security/vercel-removes-9-100-malicious-ai-skills-stealing-windows-credentials',
      source: 'BleepingComputer Security News',
      category: 'CYBER_THREAT',
      severity: 'CRITICAL',
      ingestion_method: 'RSS',
      published_at: '2026-12-22T16:32:08Z',
      fetched_at: '2026-12-22T20:30:52.232756Z',
      tags: ['security'],
    },
    {
      id: 'item-high',
      title: 'Chromium CVE-2026-141906: Out of bounds read',
      summary: 'CVE published',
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
      id: 'item-malicious',
      title: 'Malicious XSS item',
      summary: '',
      url: 'javascript:alert(1)',
      source: 'Evil Source',
      category: 'CYBER_THREAT',
      severity: 'CRITICAL',
      ingestion_method: 'RSS',
      published_at: '2026-12-22T21:00:00Z',
      fetched_at: '2026-12-22T21:00:00Z',
      tags: [],
    },
  ],
}

function renderBanner(props: { rotateIntervalMs?: number } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <IntelBanner baseUrl="https://data.carlosdiaz.pro" {...props} />
      </LanguageProvider>
    </QueryClientProvider>,
  )
}

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('IntelBanner', () => {
  it('renders a loading skeleton while fetching and then displays prioritized safe items', async () => {
    mockMatchMedia(false)
    let resolveFetch!: (value: Response) => void
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    )

    renderBanner()
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')

    resolveFetch(
      new Response(JSON.stringify(MOCK_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const headlineLink = await screen.findByRole('link', {
      name: /Vercel removes 9,100 malicious AI skills/i,
    })
    expect(headlineLink).toHaveAttribute(
      'href',
      'https://www.bleepingcomputer.com/news/security/vercel-removes-9-100-malicious-ai-skills-stealing-windows-credentials',
    )
    expect(headlineLink).toHaveAttribute('target', '_blank')
    expect(headlineLink).toHaveAttribute('rel', 'noopener noreferrer')

    expect(screen.getByText('CYBER_THREAT')).toBeInTheDocument()
    expect(screen.getByText('BleepingComputer Security News')).toBeInTheDocument()
    expect(screen.getByText('1/3')).toBeInTheDocument()
    expect(screen.queryByText(/Malicious XSS item/i)).not.toBeInTheDocument()

    const fullRadarLink = screen.getByRole('link', { name: /learn\.carlosdiaz\.pro\/radar/i })
    expect(fullRadarLink).toHaveAttribute('href', RADAR_FULL_VIEW_URL)
    expect(fullRadarLink).toHaveAttribute('target', '_blank')
    expect(fullRadarLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('degrades silently and renders nothing when fetch fails', async () => {
    mockMatchMedia(false)
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network error'))

    const { container } = renderBanner()

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
    expect(container.firstChild).toBeNull()
  })

  it('supports manual button and keyboard navigation across items', async () => {
    mockMatchMedia(true)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(MOCK_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    renderBanner()
    await screen.findByText('1/3')

    const nextButton = screen.getByRole('button', { name: /siguiente|next/i })
    fireEvent.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('2/3')).toBeInTheDocument()
    })
    expect(screen.getByText(/Chromium CVE-2026-141906/i)).toBeInTheDocument()

    const banner = screen.getByRole('complementary')
    fireEvent.keyDown(banner, { key: 'ArrowLeft' })

    await waitFor(() => {
      expect(screen.getByText('1/3')).toBeInTheDocument()
    })
  })

  it('pauses auto-rotation while hovered and resumes on mouse leave', async () => {
    mockMatchMedia(false)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(MOCK_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    renderBanner({ rotateIntervalMs: 1000 })
    await screen.findByText('1/3')

    vi.useFakeTimers()
    const banner = screen.getByRole('complementary')

    fireEvent.mouseEnter(banner)
    await act(async () => {
      vi.advanceTimersByTime(2500)
    })
    expect(screen.getByText('1/3')).toBeInTheDocument()

    fireEvent.mouseLeave(banner)
    await act(async () => {
      vi.advanceTimersByTime(1100)
    })
    expect(screen.getByText('2/3')).toBeInTheDocument()
  })
})
