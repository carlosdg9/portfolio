import { getLanguageMeta, type Language } from '../lib/language'
import type {
  GeoPoint,
  RadarHealthStatus,
  RadarIngestionMethod,
  RadarItem,
  RadarPipelineHealth,
  RadarSeverity,
} from '../lib/radar'

function plPlural(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count)
  if (abs === 1) return one
  const mod10 = abs % 10
  const mod100 = abs % 100
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few
  }
  return many
}

export interface PulseGeoNode {
  sourceId: string
  shortLabel: string
  sourceName: string
  countryCode: string
  city: Record<Language, string>
  coordinates: [number, number] // [lat, lng]
  focusAngles: { phi: number; theta: number }
  category: 'VULNERABILITY' | 'CYBER_THREAT' | 'AI_MODELS' | 'DEV_TOOLS'
  defaultMethod: RadarIngestionMethod
  role: Record<Language, string>
}

export function focusAnglesForLocation([lat, lng]: [number, number]): {
  phi: number
  theta: number
} {
  const a = (lat * Math.PI) / 180
  const r = (lng * Math.PI) / 180 - Math.PI
  const c = Math.cos(a)
  const vx = -c * Math.cos(r)
  const vy = Math.sin(a)
  const vz = c * Math.sin(r)
  const phi = Math.atan2(-vx, vz)
  const theta = Math.max(-0.6, Math.min(0.7, Math.atan2(vy, Math.hypot(vx, vz))))
  return { phi, theta }
}

/**
 * Real geographic headquarters for all 9 configured sources in config/sources.yaml.
 * Slight Bay Area coordinate offsets keep distinct engineering hubs separable on the globe.
 */
export const PULSE_SOURCE_NODES: PulseGeoNode[] = [
  {
    sourceId: 'cisa-kev',
    shortLabel: 'CISA KEV',
    sourceName: 'CISA Known Exploited Vulnerabilities',
    countryCode: 'US',
    city: {
      es: 'Washington, D.C.',
      en: 'Washington, D.C.',
      pl: 'Waszyngton, D.C.',
      de: 'Washington, D.C.',
      fr: 'Washington, D.C.',
      it: 'Washington, D.C.',
    },
    coordinates: [38.8816, -77.091],
    focusAngles: focusAnglesForLocation([38.8816, -77.091]),
    category: 'VULNERABILITY',
    defaultMethod: 'API',
    role: {
      es: 'Catálogo federal oficial de vulnerabilidades explotadas activamente en el mundo real (0-days y CVEs críticos).',
      en: 'Official federal catalog of vulnerabilities actively exploited in the wild (0-days and critical CVEs).',
      pl: 'Oficjalny katalog federalny podatności aktywnie wykorzystywanych w atakach (0-day i krytyczne CVE).',
      de: 'Offizieller US-Bundeskatalog aktiv ausgenutzter Schwachstellen (0-Days und kritische CVEs).',
      fr: 'Catalogue fédéral officiel des vulnérabilités activement exploitées (0-days et CVE critiques).',
      it: 'Catalogo federale ufficiale delle vulnerabilità sfruttate attivamente (0-day e CVE critiche).',
    },
  },
  {
    sourceId: 'openai-news',
    shortLabel: 'OpenAI News',
    sourceName: 'OpenAI News',
    countryCode: 'US',
    city: {
      es: 'San Francisco, CA',
      en: 'San Francisco, CA',
      pl: 'San Francisco, CA',
      de: 'San Francisco, CA',
      fr: 'San Francisco, CA',
      it: 'San Francisco, CA',
    },
    coordinates: [37.7749, -122.4194],
    focusAngles: focusAnglesForLocation([37.7749, -122.4194]),
    category: 'AI_MODELS',
    defaultMethod: 'RSS',
    role: {
      es: 'Anuncios oficiales de nuevos modelos frontera, investigación de seguridad y lanzamientos de plataforma.',
      en: 'Official announcements of frontier models, safety research, and platform releases.',
      pl: 'Oficjalne ogłoszenia nowych modeli AI, badań nad bezpieczeństwem i aktualizacji platformy.',
      de: 'Offizielle Ankündigungen zu neuen KI-Modellen, Sicherheitsforschung und Plattform-Releases.',
      fr: 'Annonces officielles sur les modèles frontières, la sûreté de l’IA et la plateforme.',
      it: 'Annunci ufficiali su nuovi modelli di frontiera, ricerca sulla sicurezza e piattaforma.',
    },
  },
  {
    sourceId: 'anthropic-news',
    shortLabel: 'Anthropic',
    sourceName: 'Anthropic Newsroom',
    countryCode: 'US',
    city: {
      es: 'San Francisco, CA',
      en: 'San Francisco, CA',
      pl: 'San Francisco, CA',
      de: 'San Francisco, CA',
      fr: 'San Francisco, CA',
      it: 'San Francisco, CA',
    },
    coordinates: [37.7749, -122.4194],
    focusAngles: focusAnglesForLocation([37.7749, -122.4194]),
    category: 'AI_MODELS',
    defaultMethod: 'SCRAPER',
    role: {
      es: 'Sala de prensa oficial de Claude e investigación de alineamiento, extraída con scraper resiliente y enriquecimiento de artículo.',
      en: 'Official Claude newsroom and alignment research, extracted via resilient scraper and bounded article enrichment.',
      pl: 'Oficjalne biuro prasowe Claude i badania nad bezpieczeństwem AI, pobierane odpornym scraperem.',
      de: 'Offizieller Claude-Newsroom und Alignment-Forschung, erfasst per resilientem HTML-Scraper.',
      fr: 'Salle de presse officielle de Claude et recherche en alignement, extraite par scraper résilient.',
      it: 'Newsroom ufficiale di Claude e ricerca sull’allineamento, estratta con scraper resiliente.',
    },
  },
  {
    sourceId: 'google-ai-blog',
    shortLabel: 'Google AI & DeepMind',
    sourceName: 'Google AI & DeepMind Blog',
    countryCode: 'US',
    city: {
      es: 'Mountain View / Londres',
      en: 'Mountain View / London',
      pl: 'Mountain View / Londyn',
      de: 'Mountain View / London',
      fr: 'Mountain View / Londres',
      it: 'Mountain View / Londra',
    },
    coordinates: [37.3861, -122.0839],
    focusAngles: focusAnglesForLocation([37.3861, -122.0839]),
    category: 'AI_MODELS',
    defaultMethod: 'RSS',
    role: {
      es: 'Avances científicos e ingeniería de Gemini, DeepMind e infraestructura de IA a escala.',
      en: 'Scientific breakthroughs and engineering updates across Gemini, DeepMind, and AI infrastructure.',
      pl: 'Przełomy badawcze i nowości inżynieryjne wokół Gemini, DeepMind oraz infrastruktury AI.',
      de: 'Forschungsdurchbrüche und Engineering-Updates zu Gemini, DeepMind und KI-Infrastruktur.',
      fr: 'Avancées scientifiques et ingénierie autour de Gemini, DeepMind et de l’infrastructure IA.',
      it: 'Progressi scientifici e novità ingegneristiche su Gemini, DeepMind e infrastruttura IA.',
    },
  },
  {
    sourceId: 'github-claude-code',
    shortLabel: 'Claude Code CLI',
    sourceName: 'Claude Code Releases',
    countryCode: 'US',
    city: {
      es: 'San Francisco, CA (GitHub API)',
      en: 'San Francisco, CA (GitHub API)',
      pl: 'San Francisco, CA (GitHub API)',
      de: 'San Francisco, CA (GitHub API)',
      fr: 'San Francisco, CA (GitHub API)',
      it: 'San Francisco, CA (GitHub API)',
    },
    coordinates: [37.7749, -122.4194],
    focusAngles: focusAnglesForLocation([37.7749, -122.4194]),
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Releases verificadas vía API REST de GitHub para agentes de desarrollo en terminal y flujos MCP.',
      en: 'Verified GitHub REST API releases for agentic terminal tooling and MCP workflows.',
      pl: 'Zweryfikowane wydania przez GitHub REST API dla narzędzi terminalowych i przepływów MCP.',
      de: 'Verifizierte GitHub-REST-API-Releases für Terminal-Agenten und MCP-Workflows.',
      fr: 'Versions vérifiées via l’API REST GitHub pour les agents en terminal et workflows MCP.',
      it: 'Release verificate via API REST GitHub per agenti da terminale e flussi MCP.',
    },
  },
  {
    sourceId: 'github-anthropic-sdk',
    shortLabel: 'Anthropic SDK',
    sourceName: 'Anthropic Python SDK Releases',
    countryCode: 'US',
    city: {
      es: 'San Francisco, CA (GitHub API)',
      en: 'San Francisco, CA (GitHub API)',
      pl: 'San Francisco, CA (GitHub API)',
      de: 'San Francisco, CA (GitHub API)',
      fr: 'San Francisco, CA (GitHub API)',
      it: 'San Francisco, CA (GitHub API)',
    },
    coordinates: [37.7749, -122.4194],
    focusAngles: focusAnglesForLocation([37.7749, -122.4194]),
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Cambios de contrato, tipado y nuevas capacidades en el SDK oficial de Anthropic para Python.',
      en: 'Contract changes, typing updates, and new capabilities in the official Anthropic Python SDK.',
      pl: 'Zmiany w kontrakcie, typowaniu i nowe funkcje oficjalnego SDK Anthropic dla Pythona.',
      de: 'Vertragsänderungen, Typing-Updates und neue Features im offiziellen Anthropic Python SDK.',
      fr: 'Évolutions du SDK Python officiel d’Anthropic, typage strict et nouvelles capacités.',
      it: 'Aggiornamenti del contratto, tipizzazione e nuove funzionalità nell’SDK Python ufficiale di Anthropic.',
    },
  },
  {
    sourceId: 'github-openai-sdk',
    shortLabel: 'OpenAI SDK',
    sourceName: 'OpenAI Python SDK Releases',
    countryCode: 'US',
    city: {
      es: 'San Francisco, CA (GitHub API)',
      en: 'San Francisco, CA (GitHub API)',
      pl: 'San Francisco, CA (GitHub API)',
      de: 'San Francisco, CA (GitHub API)',
      fr: 'San Francisco, CA (GitHub API)',
      it: 'San Francisco, CA (GitHub API)',
    },
    coordinates: [37.7749, -122.4194],
    focusAngles: focusAnglesForLocation([37.7749, -122.4194]),
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Versiones oficiales del cliente Python de OpenAI (Structured Outputs, Responses API y streaming).',
      en: 'Official OpenAI Python SDK releases (Structured Outputs, Responses API, and streaming).',
      pl: 'Oficjalne wydania klienta Python OpenAI (Structured Outputs, Responses API i streaming).',
      de: 'Offizielle Releases des OpenAI Python SDK (Structured Outputs, Responses API, Streaming).',
      fr: 'Versions officielles du SDK Python OpenAI (Structured Outputs, Responses API et streaming).',
      it: 'Release ufficiali dell’SDK Python di OpenAI (Structured Outputs, Responses API e streaming).',
    },
  },
  {
    sourceId: 'msrc-blog',
    shortLabel: 'Microsoft MSRC',
    sourceName: 'Microsoft Security Response Center',
    countryCode: 'US',
    city: {
      es: 'Redmond, WA',
      en: 'Redmond, WA',
      pl: 'Redmond, WA',
      de: 'Redmond, WA',
      fr: 'Redmond, WA',
      it: 'Redmond, WA',
    },
    coordinates: [47.674, -122.1215],
    focusAngles: focusAnglesForLocation([47.674, -122.1215]),
    category: 'VULNERABILITY',
    defaultMethod: 'RSS',
    role: {
      es: 'Boletines oficiales de parches y CVEs de Microsoft/Azure, con filtro automático anti-ruido editorial.',
      en: 'Official Microsoft/Azure patch advisories and CVEs, with automated editorial noise filtering.',
      pl: 'Oficjalne biuletyny bezpieczeństwa i CVE firmy Microsoft/Azure z automatycznym filtrem szumu.',
      de: 'Offizielle Microsoft-/Azure-Sicherheitshinweise und CVEs mit automatischem Rauschfilter.',
      fr: 'Bulletins officiels de correctifs et CVE Microsoft/Azure avec filtrage automatique du bruit.',
      it: 'Bollettini ufficiali di patch e CVE Microsoft/Azure con filtro automatico anti-rumore.',
    },
  },
  {
    sourceId: 'bleepingcomputer',
    shortLabel: 'BleepingComputer',
    sourceName: 'BleepingComputer Security News',
    countryCode: 'US',
    city: {
      es: 'Nueva York, NY',
      en: 'New York, NY',
      pl: 'Nowy Jork, NY',
      de: 'New York, NY',
      fr: 'New York, NY',
      it: 'New York, NY',
    },
    coordinates: [40.7128, -74.006],
    focusAngles: focusAnglesForLocation([40.7128, -74.006]),
    category: 'CYBER_THREAT',
    defaultMethod: 'RSS',
    role: {
      es: 'Incidentes activos de ransomware, brechas corporativas y campañas 0-day confirmadas.',
      en: 'Active ransomware incidents, enterprise breaches, and confirmed 0-day campaigns.',
      pl: 'Aktywne incydenty ransomware, naruszenia danych oraz potwierdzone kampanie 0-day.',
      de: 'Aktive Ransomware-Vorfälle, Datenlecks und bestätigte 0-Day-Kampagnen.',
      fr: 'Incidents ransomware actifs, fuites de données et campagnes 0-day confirmées.',
      it: 'Incidenti ransomware attivi, violazioni aziendali e campagne 0-day confermate.',
    },
  },
]

export interface GlobeCountryPoint {
  id: string
  countryCode: string
  label: string
  coordinates: [number, number]
  kind: 'origin' | 'mentioned' | 'both'
  sourceIds: string[]
  sourceNames: string[]
  newsCount: number
  mentionedCount: number
  worstStatus: RadarHealthStatus
}

export function buildGlobePoints(
  items: RadarItem[],
  health: RadarPipelineHealth | null,
  lang: Language = 'en',
): GlobeCountryPoint[] {
  const healthMap = new Map(health?.sources.map((s) => [s.source_id, s]) ?? [])

  const itemsBySourceId = new Map<string, Set<string>>()
  const itemsBySourceName = new Map<string, Set<string>>()
  const mentionedItemIds = new Map<string, Set<string>>()
  const mentionedMeta = new Map<string, GeoPoint>()

  for (const item of items) {
    if (item.source_id) {
      const bucket = itemsBySourceId.get(item.source_id) ?? new Set<string>()
      bucket.add(item.id)
      itemsBySourceId.set(item.source_id, bucket)
    }
    const lowerName = item.source.toLowerCase()
    const nameBucket = itemsBySourceName.get(lowerName) ?? new Set<string>()
    nameBucket.add(item.id)
    itemsBySourceName.set(lowerName, nameBucket)

    for (const country of item.mentioned_countries ?? []) {
      const mBucket = mentionedItemIds.get(country.country_code) ?? new Set<string>()
      mBucket.add(item.id)
      mentionedItemIds.set(country.country_code, mBucket)
      if (!mentionedMeta.has(country.country_code)) {
        mentionedMeta.set(country.country_code, country)
      }
    }
  }

  // Group source hubs by canonical city hub coordinates so markers never jump or stack
  const originMap = new Map<string, { point: GlobeCountryPoint; linkedItemIds: Set<string> }>()
  for (const node of PULSE_SOURCE_NODES) {
    const h = healthMap.get(node.sourceId)
    const origin = h?.origin ?? {
      country_code: node.countryCode,
      label: node.city[lang],
      lat: node.coordinates[0],
      lng: node.coordinates[1],
    }
    const localizedCity = node.city[lang].replace(/\s*\(GitHub API\)$/, '')
    const bucketKey = `${origin.country_code}:${origin.lat.toFixed(1)}:${origin.lng.toFixed(1)}`
    const status: RadarHealthStatus = h?.status ?? 'OK'

    const matchedIds = new Set<string>([
      ...(itemsBySourceId.get(node.sourceId) ?? []),
      ...(itemsBySourceName.get(node.sourceName.toLowerCase()) ?? []),
    ])

    const existing = originMap.get(bucketKey)
    if (existing) {
      existing.point.sourceIds.push(node.sourceId)
      existing.point.sourceNames.push(node.shortLabel)
      for (const id of matchedIds) existing.linkedItemIds.add(id)
      existing.point.newsCount = existing.linkedItemIds.size
      if (status === 'FAILED' || (status === 'DEGRADED' && existing.point.worstStatus === 'OK')) {
        existing.point.worstStatus = status
      }
    } else {
      const mSet = mentionedItemIds.get(origin.country_code)
      const mCount = mSet?.size ?? 0
      originMap.set(bucketKey, {
        linkedItemIds: matchedIds,
        point: {
          id: `origin-${bucketKey}`,
          countryCode: origin.country_code,
          label: localizedCity,
          coordinates: [origin.lat, origin.lng],
          kind: mCount > 0 ? 'both' : 'origin',
          sourceIds: [node.sourceId],
          sourceNames: [node.shortLabel],
          newsCount: matchedIds.size,
          mentionedCount: mCount,
          worstStatus: status,
        },
      })
    }
  }

  const points: GlobeCountryPoint[] = Array.from(originMap.values(), (entry) => entry.point)
  const originCountryCodes = new Set(points.map((p) => p.countryCode))

  // Add all mentioned/impacted countries that aren't already represented as a source origin
  for (const [countryCode, geo] of mentionedMeta.entries()) {
    const mCount = mentionedItemIds.get(countryCode)?.size ?? 0
    if (mCount <= 0 || originCountryCodes.has(countryCode)) {
      continue
    }
    points.push({
      id: `mentioned-${countryCode}`,
      countryCode,
      label: formatCountryDisplayName(countryCode, lang, geo.label),
      coordinates: [geo.lat, geo.lng],
      kind: 'mentioned',
      sourceIds: [],
      sourceNames: [],
      newsCount: mCount,
      mentionedCount: mCount,
      worstStatus: 'OK',
    })
  }

  return points
}

export interface PulseArchitectureStage {
  id: string
  step: string
  title: string
  badge: string
  summary: string
  recruiterAngle: string
  controls: string[]
}

export const PULSE_ARCHITECTURE_STAGES: Record<Language, PulseArchitectureStage[]> = {
  es: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Guardián HTTP Anti-SSRF',
      badge: 'Security · Network',
      summary:
        'Cliente HTTP blindado en Python 3.12 (`http_guard.py`) que impide redirecciones maliciosas, DNS rebinding y lecturas fuera de cuota.',
      recruiterAngle:
        'Resuelve DNS antes del socket y bloquea rangos privados RFC1918, loopback, link-local y metadata cloud (169.254.169.254), revalidando cada salto HTTP.',
      controls: ['HTTPS-only + Host Allowlist', 'Pre-flight DNS Pinning', 'Max 2 Redirects', '5 MB Stream Cap'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Extracción Resiliente + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Arquitectura desacoplada en 3 capas (APIs REST, RSS tolerante a XML corrupto y Scraper HTML con cascada de 3 niveles + enriquecimiento acotado).',
      recruiterAngle:
        'Si cambia el DOM de una web, degrada de selectores CSS → JSON-LD/OpenGraph → caché previa válida y abre circuito 12h tras 3 fallos.',
      controls: ['3-Tier Scraper Fallback', 'Fault Isolation', '12h Circuit Breaker', 'Transition Webhooks'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Sanitización Zero-Trust y Curación',
      badge: 'Data · Anti-XSS',
      summary:
        'Limpieza total de HTML con motor Rust (`nh3`) + decodificación segura de entidades, deduplicación SHA-256 y detección geográfica determinista.',
      recruiterAngle:
        'Todo payload externo se trata como hostil: elimina 100 % de etiquetas HTML, extrae puntos clave estructurados y valida round-trip con Pydantic v2.',
      controls: ['Rust nh3 + Unescape', 'SHA-256 Canonical ID', 'Geo ISO-3166 Parser', 'Pydantic v2 Contracts'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Bucket privado en Cloudflare R2 servido desde el Edge con WAF allowlist, caché agresiva y validación Zod en cliente.',
      recruiterAngle:
        'Absorbe picos de tráfico con CF-Cache-Status: HIT sin exponer base de datos ni gastar cómputo serverless.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'Strict CSP (No eval)', 'Runtime Zod Parsing'],
    },
  ],
  en: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Anti-SSRF HTTP Guard',
      badge: 'Security · Network',
      summary:
        'Hardened Python 3.12 HTTP client (`http_guard.py`) preventing malicious redirects, DNS rebinding, and memory exhaustion.',
      recruiterAngle:
        'Resolves DNS pre-flight and blocks RFC1918 private ranges, loopback, link-local, and cloud metadata (169.254.169.254), revalidating every redirect hop.',
      controls: ['HTTPS-only + Host Allowlist', 'Pre-flight DNS Pinning', 'Max 2 Redirects', '5 MB Stream Cap'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Resilient Extraction + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Decoupled 3-layer ingestion engine (structured REST APIs, fault-tolerant RSS, and 3-tier fallback HTML scraper with bounded article enrichment).',
      recruiterAngle:
        'When a target DOM changes, degrades gracefully from CSS selectors → JSON-LD/OpenGraph → Stale-While-Revalidate cache, opening a 12h circuit after 3 failures.',
      controls: ['3-Tier Scraper Fallback', 'Fault Isolation', '12h Circuit Breaker', 'Transition Webhooks'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Zero-Trust Sanitization & Curation',
      badge: 'Data · Anti-XSS',
      summary:
        '100% HTML stripping via Rust `nh3` + safe entity unescaping, deterministic SHA-256 deduplication, and deterministic geographic detection.',
      recruiterAngle:
        'Treats every upstream feed as untrusted input: strips all HTML tags, extracts structured highlights, and enforces round-trip Pydantic v2 validation.',
      controls: ['Rust nh3 + Unescape', 'SHA-256 Canonical ID', 'Geo ISO-3166 Parser', 'Pydantic v2 Contracts'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Private Cloudflare R2 bucket fronted by WAF route allowlists, Edge caching, and client-side Zod schema parsing.',
      recruiterAngle:
        'Absorbs traffic spikes at the Edge (`CF-Cache-Status: HIT`), exposing zero database or serverless attack surface.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'Strict CSP (No eval)', 'Runtime Zod Parsing'],
    },
  ],
  pl: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Ochrona HTTP Anti-SSRF',
      badge: 'Security · Network',
      summary:
        'Utwardzony klient HTTP w Pythonie 3.12 (`http_guard.py`) blokujący złośliwe przekierowania, DNS rebinding i wyczerpanie pamięci.',
      recruiterAngle:
        'Weryfikuje DNS przed połączeniem i blokuje sieci prywatne RFC1918, loopback oraz metadane chmury (169.254.169.254) na każdym kroku przekierowania.',
      controls: ['HTTPS-only + Allowlista', 'Pre-flight DNS Pinning', 'Maks. 2 przekierowania', 'Limit 5 MB'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Odporna Ekstrakcja + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Trójwarstwowy silnik pobierania (API REST, RSS odporne na błędy XML oraz scraper HTML z 3-poziomowym fallbackiem i bezpiecznym wzbogacaniem treści).',
      recruiterAngle:
        'Gdy zmieni się DOM strony, automatycznie przechodzi od selektorów CSS → JSON-LD/OpenGraph → bufora SWR i otwiera obwód na 12h po 3 błędach.',
      controls: ['3-poziomowy Scraper', 'Izolacja błędów', 'Circuit Breaker 12h', 'Alerty przejść'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Sanityzacja Zero-Trust i Kuracja',
      badge: 'Data · Anti-XSS',
      summary:
        'Pełne czyszczenie HTML silnikiem Rust (`nh3`), bezpieczne dekodowanie encji, deduplikacja SHA-256 i deterministyczne wykrywanie krajów.',
      recruiterAngle:
        'Każdy zewnętrzny kanał traktuje jako niezaufany: usuwa 100% znaczników HTML, wydobywa kluczowe punkty i waliduje kontrakty Pydantic v2.',
      controls: ['Rust nh3 + Unescape', 'SHA-256 ID', 'Parser Geo ISO-3166', 'Kontrakty Pydantic v2'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Prywatny bucket Cloudflare R2 za regułami WAF, agresywnym cache na Edge i walidacją Zod po stronie przeglądarki.',
      recruiterAngle:
        'Pochłania skoki ruchu na brzegu sieci (`CF-Cache-Status: HIT`) bez utrzymywania bazy danych czy funkcji serverless.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'Ścisłe CSP', 'Walidacja Zod'],
    },
  ],
  de: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Anti-SSRF HTTP-Schutz',
      badge: 'Security · Network',
      summary:
        'Gehärteter Python-3.12-HTTP-Client (`http_guard.py`) gegen bösartige Weiterleitungen, DNS-Rebinding und Speichererschöpfung.',
      recruiterAngle:
        'Löst DNS vorab auf und blockiert RFC1918-Netze, Loopback sowie Cloud-Metadaten (169.254.169.254) bei jedem Redirect-Hop.',
      controls: ['HTTPS-only + Allowlist', 'Pre-flight DNS Pinning', 'Max. 2 Redirects', '5-MB-Limit'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Resiliente Extraktion + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Entkoppelte 3-Schicht-Ingestion (REST-APIs, fehlertolerantes RSS und 3-stufiger HTML-Scraper mit begrenzter Artikelanreicherung).',
      recruiterAngle:
        'Bei DOM-Änderungen fällt der Scraper sauber von CSS → JSON-LD/OpenGraph → Stale-Cache zurück und öffnet nach 3 Fehlern für 12h.',
      controls: ['3-Tier-Scraper', 'Fehlerisolation', '12h Circuit Breaker', 'Status-Webhooks'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Zero-Trust-Bereinigung & Kuration',
      badge: 'Data · Anti-XSS',
      summary:
        'Vollständiges HTML-Stripping via Rust `nh3`, sichere Entity-Dekodierung, SHA-256-Deduplizierung und deterministische Ländererkennung.',
      recruiterAngle:
        'Jede externe Quelle gilt als nicht vertrauenswürdig: 100 % Tag-Entfernung, strukturierte Highlights und Pydantic-v2-Validierung.',
      controls: ['Rust nh3 + Unescape', 'SHA-256-ID', 'Geo ISO-3166', 'Pydantic v2'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Privater Cloudflare-R2-Bucket hinter WAF-Allowlists, Edge-Caching und clientseitiger Zod-Schema-Prüfung.',
      recruiterAngle:
        'Fängt Lastspitzen am Edge ab (`CF-Cache-Status: HIT`), ohne Datenbank- oder Serverless-Angriffsfläche.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'Striktes CSP', 'Runtime-Zod'],
    },
  ],
  fr: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Garde HTTP Anti-SSRF',
      badge: 'Security · Network',
      summary:
        'Client HTTP durci en Python 3.12 (`http_guard.py`) bloquant redirections malveillantes, DNS rebinding et saturation mémoire.',
      recruiterAngle:
        'Résout le DNS en amont et bloque les plages privées RFC1918, loopback et métadonnées cloud (169.254.169.254) à chaque saut.',
      controls: ['HTTPS + Allowlist', 'DNS Pinning amont', 'Max 2 redirections', 'Plafond 5 Mo'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Extraction Résiliente + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Moteur d’ingestion en 3 couches (API REST, RSS tolérant et scraper HTML à 3 niveaux avec enrichissement borné des articles).',
      recruiterAngle:
        'En cas de refonte HTML, bascule de CSS → JSON-LD/OpenGraph → cache SWR valide et ouvre le circuit 12h après 3 échecs.',
      controls: ['Scraper 3 niveaux', 'Isolation pannes', 'Circuit Breaker 12h', 'Webhooks d’état'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Assainissement Zero-Trust & Curation',
      badge: 'Data · Anti-XSS',
      summary:
        'Nettoyage HTML intégral via Rust `nh3`, décodage sûr des entités, déduplication SHA-256 et détection géographique déterministe.',
      recruiterAngle:
        'Toute donnée externe est considérée hostile : suppression totale du HTML, points clés structurés et validation Pydantic v2.',
      controls: ['Rust nh3 + Unescape', 'ID SHA-256', 'Géo ISO-3166', 'Contrats Pydantic v2'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse (0 $ / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Bucket privé Cloudflare R2 protégé par WAF allowlist, cache Edge agressif et validation Zod côté client.',
      recruiterAngle:
        'Absorbe les pics de trafic en périphérie (`CF-Cache-Status: HIT`) sans exposer ni base de données ni serveur.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'CSP strict', 'Parsing Zod'],
    },
  ],
  it: [
    {
      id: 'ssrf-guard',
      step: '01',
      title: 'Guardiano HTTP Anti-SSRF',
      badge: 'Security · Network',
      summary:
        'Client HTTP blindato in Python 3.12 (`http_guard.py`) contro redirect malevoli, DNS rebinding ed esaurimento memoria.',
      recruiterAngle:
        'Risolve il DNS in anticipo e blocca reti private RFC1918, loopback e metadati cloud (169.254.169.254) a ogni salto HTTP.',
      controls: ['Solo HTTPS + Allowlist', 'Pre-flight DNS Pinning', 'Max 2 redirect', 'Limite 5 MB'],
    },
    {
      id: 'resilient-connectors',
      step: '02',
      title: 'Estrazione Resiliente + Circuit Breaker',
      badge: 'Backend · Reliability',
      summary:
        'Motore di ingestione a 3 livelli (API REST, RSS tollerante e scraper HTML a cascata con arricchimento limitato degli articoli).',
      recruiterAngle:
        'Se il DOM cambia, degrada da selettori CSS → JSON-LD/OpenGraph → cache SWR valida e apre il circuito per 12h dopo 3 errori.',
      controls: ['Scraper a 3 livelli', 'Isolamento guasti', 'Circuit Breaker 12h', 'Webhook di stato'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Sanitizzazione Zero-Trust e Curazione',
      badge: 'Data · Anti-XSS',
      summary:
        'Rimozione totale dell’HTML con motore Rust (`nh3`), decodifica sicura delle entità, deduplica SHA-256 e rilevamento geografico.',
      recruiterAngle:
        'Ogni feed esterno è trattato come non attendibile: zero tag HTML, punti chiave strutturati e validazione Pydantic v2.',
      controls: ['Rust nh3 + Unescape', 'ID SHA-256', 'Geo ISO-3166', 'Contratti Pydantic v2'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Bucket privato Cloudflare R2 protetto da WAF allowlist, cache sull’Edge e validazione Zod lato client.',
      recruiterAngle:
        'Assorbe i picchi di traffico sull’Edge (`CF-Cache-Status: HIT`) senza esporre database né server.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'CSP rigida', 'Parsing Zod'],
    },
  ],
}

export const CATEGORY_META: Record<
  string,
  {
    label: Record<Language, string>
    explainer: Record<Language, string>
    badgeClass: string
    dotClass: string
  }
> = {
  AI_MODELS: {
    label: {
      es: 'Modelos IA',
      en: 'AI Models',
      pl: 'Modele AI',
      de: 'KI-Modelle',
      fr: 'Modèles IA',
      it: 'Modelli IA',
    },
    explainer: {
      es: 'Lanzamientos oficiales e investigación de laboratorios de IA (OpenAI, Anthropic, Google DeepMind).',
      en: 'Official releases and research from frontier AI labs (OpenAI, Anthropic, Google DeepMind).',
      pl: 'Oficjalne premiery i badania czołowych laboratoriów AI (OpenAI, Anthropic, Google DeepMind).',
      de: 'Offizielle Releases und Forschung führender KI-Labore (OpenAI, Anthropic, Google DeepMind).',
      fr: 'Annonces officielles et recherche des laboratoires d’IA (OpenAI, Anthropic, Google DeepMind).',
      it: 'Rilasci ufficiali e ricerca dei principali laboratori IA (OpenAI, Anthropic, Google DeepMind).',
    },
    badgeClass:
      'border-violet-500/30 bg-violet-500/10 text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
    dotClass: 'bg-violet-500 dark:bg-violet-400',
  },
  DEV_TOOLS: {
    label: {
      es: 'Herramientas Dev',
      en: 'Dev Tools',
      pl: 'Narzędzia Dev',
      de: 'Dev-Tools',
      fr: 'Outils Dev',
      it: 'Strumenti Dev',
    },
    explainer: {
      es: 'Nuevas versiones de SDKs y asistentes de ingeniería (Claude Code, Anthropic SDK, OpenAI SDK) vía API oficial.',
      en: 'New SDK and AI engineering tool releases (Claude Code, Anthropic SDK, OpenAI SDK) via official APIs.',
      pl: 'Nowe wersje SDK i narzędzi deweloperskich AI (Claude Code, Anthropic SDK, OpenAI SDK) prosto z API.',
      de: 'Neue Versionen von SDKs und KI-Entwicklertools (Claude Code, Anthropic SDK, OpenAI SDK) per API.',
      fr: 'Nouvelles versions de SDK et d’outils d’ingénierie IA (Claude Code, Anthropic SDK, OpenAI SDK).',
      it: 'Nuove versioni di SDK e strumenti per sviluppatori IA (Claude Code, Anthropic SDK, OpenAI SDK).',
    },
    badgeClass:
      'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
  },
  CYBER_THREAT: {
    label: {
      es: 'Ciberamenazas',
      en: 'Cyber Threats',
      pl: 'Cyberzagrożenia',
      de: 'Cyberbedrohungen',
      fr: 'Cybermenaces',
      it: 'Minacce Cyber',
    },
    explainer: {
      es: 'Brechas de seguridad reales, campañas activas de ransomware e incidentes en infraestructura crítica.',
      en: 'Real-world security breaches, active ransomware campaigns, and critical infrastructure incidents.',
      pl: 'Rzeczywiste naruszenia bezpieczeństwa, kampanie ransomware i incydenty w infrastrukturze krytycznej.',
      de: 'Reale Sicherheitsvorfälle, aktive Ransomware-Kampagnen und Angriffe auf kritische Infrastruktur.',
      fr: 'Fuites de données avérées, campagnes de ransomware actives et incidents sur infrastructures critiques.',
      it: 'Violazioni reali di sicurezza, campagne ransomware attive e incidenti su infrastrutture critiche.',
    },
    badgeClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  VULNERABILITY: {
    label: {
      es: 'Vulnerabilidades',
      en: 'Vulnerabilities',
      pl: 'Podatności',
      de: 'Schwachstellen',
      fr: 'Vulnérabilités',
      it: 'Vulnerabilità',
    },
    explainer: {
      es: 'CVEs explotados activamente confirmados por CISA KEV y boletines oficiales de parches (Microsoft MSRC).',
      en: 'Actively exploited CVEs confirmed by CISA KEV and official vendor advisories (Microsoft MSRC).',
      pl: 'Aktywnie wykorzystywane podatności CVE potwierdzone przez CISA KEV i biuletyny Microsoft MSRC.',
      de: 'Aktiv ausgenutzte CVEs laut CISA KEV sowie offizielle Sicherheitshinweise von Microsoft MSRC.',
      fr: 'CVE activement exploitées confirmées par le catalogue CISA KEV et les avis officiels Microsoft MSRC.',
      it: 'CVE sfruttate attivamente confermate da CISA KEV e bollettini ufficiali di Microsoft MSRC.',
    },
    badgeClass:
      'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300',
    dotClass: 'bg-rose-500 dark:bg-rose-400',
  },
  SPACE_TECH: {
    label: {
      es: 'Aeroespacial',
      en: 'Space Tech',
      pl: 'Technologie Kosmiczne',
      de: 'Raumfahrttechnik',
      fr: 'Aérospatial',
      it: 'Tecnologia Spaziale',
    },
    explainer: {
      es: 'Hitos técnicos de sistemas espaciales, telemetría orbital y software embarcado.',
      en: 'Technical milestones in space systems, orbital telemetry, and flight software.',
      pl: 'Kamienie milowe w systemach kosmicznych, telemetrii orbitalnej i oprogramowaniu pokładowym.',
      de: 'Technische Meilensteine in Raumfahrtsystemen, Orbitaltelemetrie und Flugsoftware.',
      fr: 'Avancées techniques dans les systèmes spatiaux, la télémétrie orbitale et le logiciel embarqué.',
      it: 'Traguardi tecnici nei sistemi spaziali, telemetria orbitale e software di bordo.',
    },
    badgeClass:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
}

export const METHOD_META: Record<
  RadarIngestionMethod,
  {
    label: Record<Language, string>
    explainer: Record<Language, string>
  }
> = {
  API: {
    label: {
      es: 'API REST',
      en: 'REST API',
      pl: 'API REST',
      de: 'REST-API',
      fr: 'API REST',
      it: 'API REST',
    },
    explainer: {
      es: 'Ingesta estructurada directa desde endpoints JSON oficiales (CISA KEV y GitHub Releases).',
      en: 'Direct structured ingestion from official JSON endpoints (CISA KEV and GitHub Releases).',
      pl: 'Bezpośredni, ustrukturyzowany pobór z oficjalnych endpointów JSON (CISA KEV i GitHub Releases).',
      de: 'Direkte strukturierte Erfassung aus offiziellen JSON-Endpunkten (CISA KEV & GitHub Releases).',
      fr: 'Ingestion structurée directe depuis les endpoints JSON officiels (CISA KEV et GitHub Releases).',
      it: 'Acquisizione strutturata diretta da endpoint JSON ufficiali (CISA KEV e GitHub Releases).',
    },
  },
  RSS: {
    label: {
      es: 'Feed RSS/Atom',
      en: 'RSS/Atom Feed',
      pl: 'Kanał RSS/Atom',
      de: 'RSS/Atom-Feed',
      fr: 'Flux RSS/Atom',
      it: 'Feed RSS/Atom',
    },
    explainer: {
      es: 'Sindicación XML tolerante a fallos con extracción de puntos clave y sanitización HTML.',
      en: 'Fault-tolerant XML syndication with key-point extraction and strict HTML sanitization.',
      pl: 'Odporna na błędy syndykacja XML z ekstrakcją kluczowych punktów i czyszczeniem HTML.',
      de: 'Fehlertolerantes XML-Syndication-Parsing mit Highlight-Extraktion und HTML-Bereinigung.',
      fr: 'Syndication XML tolérante aux pannes avec extraction des points clés et assainissement HTML.',
      it: 'Syndication XML tollerante ai guasti con estrazione dei punti chiave e sanitizzazione HTML.',
    },
  },
  SCRAPER: {
    label: {
      es: 'Scraper Resiliente',
      en: 'Resilient Scraper',
      pl: 'Odporny Scraper',
      de: 'Resilienter Scraper',
      fr: 'Scraper Résilient',
      it: 'Scraper Resiliente',
    },
    explainer: {
      es: 'Extracción HTML controlada con cascada de 3 niveles (CSS → JSON-LD/OpenGraph → caché) y lectura de artículo.',
      en: 'Controlled HTML extraction with 3-tier fallback (CSS → JSON-LD/OpenGraph → stale cache) and bounded article enrichment.',
      pl: 'Kontrolowana ekstrakcja HTML z 3-poziomowym fallbackiem (CSS → JSON-LD/OpenGraph → cache) i wzbogacaniem treści.',
      de: 'Kontrollierte HTML-Extraktion mit 3-Stufen-Fallback (CSS → JSON-LD/OpenGraph → Cache) und Artikelanreicherung.',
      fr: 'Extraction HTML contrôlée à 3 niveaux (CSS → JSON-LD/OpenGraph → cache) et enrichissement borné des articles.',
      it: 'Estrazione HTML controllata a 3 livelli (CSS → JSON-LD/OpenGraph → cache) con arricchimento dell’articolo.',
    },
  },
}

export const SEVERITY_META: Record<
  RadarSeverity,
  {
    label: Record<Language, string>
    explainer: Record<Language, string>
    badgeClass: string
    dotClass: string
  }
> = {
  CRITICAL: {
    label: {
      es: 'Crítica',
      en: 'Critical',
      pl: 'Krytyczna',
      de: 'Kritisch',
      fr: 'Critique',
      it: 'Critica',
    },
    explainer: {
      es: 'Explotación activa confirmada (0-day / CISA KEV) o ejecución remota que requiere atención inmediata.',
      en: 'Confirmed active exploitation (0-day / CISA KEV) or remote code execution requiring immediate action.',
      pl: 'Potwierdzone aktywne wykorzystanie luki (0-day / CISA KEV) lub zdalne wykonanie kodu wymagające pilnej reakcji.',
      de: 'Bestätigte aktive Ausnutzung (0-Day / CISA KEV) oder RCE, die sofortiges Handeln erfordert.',
      fr: 'Exploitation active confirmée (0-day / CISA KEV) ou exécution à distance nécessitant une action immédiate.',
      it: 'Sfruttamento attivo confermato (0-day / CISA KEV) o RCE che richiede intervento immediato.',
    },
    badgeClass:
      'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:border-rose-400/40 dark:bg-rose-400/15 dark:text-rose-300',
    dotClass: 'bg-rose-500 dark:bg-rose-400',
  },
  HIGH: {
    label: {
      es: 'Alta',
      en: 'High',
      pl: 'Wysoka',
      de: 'Hoch',
      fr: 'Élevée',
      it: 'Alta',
    },
    explainer: {
      es: 'Brechas de seguridad relevantes, ransomware confirmado o vulnerabilidades de alto impacto.',
      en: 'Significant security breaches, confirmed ransomware incidents, or high-impact vulnerabilities.',
      pl: 'Poważne naruszenia bezpieczeństwa, potwierdzone ataki ransomware lub luki wysokiego ryzyka.',
      de: 'Erhebliche Sicherheitsvorfälle, bestätigte Ransomware-Kampagnen oder hochkritische Schwachstellen.',
      fr: 'Incidents de sécurité majeurs, ransomwares confirmés ou vulnérabilités à fort impact.',
      it: 'Violazioni rilevanti, attacchi ransomware confermati o vulnerabilità ad alto impatto.',
    },
    badgeClass:
      'border-amber-500/40 bg-amber-500/12 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  MEDIUM: {
    label: {
      es: 'Media',
      en: 'Medium',
      pl: 'Średnia',
      de: 'Mittel',
      fr: 'Moyenne',
      it: 'Media',
    },
    explainer: {
      es: 'Avisos técnicos moderados o actualizaciones preventivas de seguridad.',
      en: 'Moderate technical advisories or preventive security updates.',
      pl: 'Umiarkowane komunikaty techniczne i aktualizacje prewencyjne.',
      de: 'Moderate Sicherheitshinweise oder präventive Updates.',
      fr: 'Avis techniques modérés ou mises à jour de sécurité préventives.',
      it: 'Avvisi tecnici moderati o aggiornamenti preventivi di sicurezza.',
    },
    badgeClass:
      'border-sky-500/35 bg-sky-500/10 text-sky-800 dark:border-sky-400/35 dark:bg-sky-400/10 dark:text-sky-300',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
  },
  LOW: {
    label: {
      es: 'Baja',
      en: 'Low',
      pl: 'Niska',
      de: 'Niedrig',
      fr: 'Faible',
      it: 'Bassa',
    },
    explainer: {
      es: 'Cambios menores de impacto operativo limitado.',
      en: 'Minor advisories with limited operational impact.',
      pl: 'Drobne zmiany o ograniczonym wpływie operacyjnym.',
      de: 'Kleinere Hinweise mit begrenzter Auswirkung.',
      fr: 'Avis mineurs à impact opérationnel limité.',
      it: 'Avvisi minori con impatto operativo limitato.',
    },
    badgeClass: 'border-line bg-surface text-muted-foreground',
    dotClass: 'bg-muted-foreground',
  },
  INFO: {
    label: {
      es: 'Novedad / Info',
      en: 'Release / Info',
      pl: 'Nowość / Info',
      de: 'Neuheit / Info',
      fr: 'Nouveauté / Info',
      it: 'Novità / Info',
    },
    explainer: {
      es: 'Lanzamientos de modelos de IA, nuevas versiones de SDKs, artículos técnicos y notas oficiales.',
      en: 'AI model launches, new SDK versions, engineering articles, and official updates.',
      pl: 'Premiery modeli AI, nowe wersje SDK, artykuły inżynieryjne i oficjalne komunikaty.',
      de: 'KI-Modell-Launches, neue SDK-Versionen, Fachartikel und offizielle Mitteilungen.',
      fr: 'Sorties de modèles d’IA, nouvelles versions de SDK, articles techniques et notes officielles.',
      it: 'Lanci di modelli IA, nuove versioni SDK, articoli tecnici e comunicati ufficiali.',
    },
    badgeClass: 'border-line bg-surface text-muted-foreground',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
}

const EXTRACTION_LAYER_LABELS: Record<string, Record<Language, string>> = {
  'api:cisa_kev': {
    es: 'API JSON · Catálogo CISA KEV',
    en: 'JSON API · CISA KEV Catalog',
    pl: 'API JSON · Katalog CISA KEV',
    de: 'JSON-API · CISA-KEV-Katalog',
    fr: 'API JSON · Catalogue CISA KEV',
    it: 'API JSON · Catalogo CISA KEV',
  },
  'api:github_releases': {
    es: 'API REST · GitHub Releases',
    en: 'REST API · GitHub Releases',
    pl: 'REST API · Wydania GitHub',
    de: 'REST-API · GitHub Releases',
    fr: 'API REST · GitHub Releases',
    it: 'API REST · GitHub Releases',
  },
  'rss:feed': {
    es: 'Feed XML · Extractor de contenido',
    en: 'XML Feed · Rich Content Parser',
    pl: 'Kanał XML · Parser treści',
    de: 'XML-Feed · Inhalts-Parser',
    fr: 'Flux XML · Extracteur de contenu',
    it: 'Feed XML · Parser contenuti',
  },
  'rss:feed+article': {
    es: 'Feed XML · Enriquecido con artículo completo',
    en: 'XML Feed · Full Article Enrichment',
    pl: 'Kanał XML · Wzbogacony pełnym artykułem',
    de: 'XML-Feed · Vollständige Artikelanreicherung',
    fr: 'Flux XML · Enrichi avec l’article complet',
    it: 'Feed XML · Arricchito con articolo completo',
  },
  'scraper:css+article': {
    es: 'Scraper HTML · Portada + Artículo completo',
    en: 'HTML Scraper · Listing + Article Enrichment',
    pl: 'Scraper HTML · Lista + Pełny artykuł',
    de: 'HTML-Scraper · Übersicht + Artikelanreicherung',
    fr: 'Scraper HTML · Index + Enrichissement article',
    it: 'Scraper HTML · Indice + Arricchimento articolo',
  },
  'scraper:css': {
    es: 'Scraper HTML · Selectores CSS',
    en: 'HTML Scraper · CSS Selectors',
    pl: 'Scraper HTML · Selektory CSS',
    de: 'HTML-Scraper · CSS-Selektoren',
    fr: 'Scraper HTML · Sélecteurs CSS',
    it: 'Scraper HTML · Selettori CSS',
  },
  'scraper:json_ld': {
    es: 'Scraper Semántico · JSON-LD',
    en: 'Semantic Scraper · JSON-LD',
    pl: 'Scraper Semantyczny · JSON-LD',
    de: 'Semantischer Scraper · JSON-LD',
    fr: 'Scraper Sémantique · JSON-LD',
    it: 'Scraper Semantico · JSON-LD',
  },
  'scraper:opengraph': {
    es: 'Scraper Semántico · OpenGraph',
    en: 'Semantic Scraper · OpenGraph',
    pl: 'Scraper Semantyczny · OpenGraph',
    de: 'Semantischer Scraper · OpenGraph',
    fr: 'Scraper Sémantique · OpenGraph',
    it: 'Scraper Semantico · OpenGraph',
  },
}

export function getExtractionLayerLabel(
  layer: string | null | undefined,
  method: RadarIngestionMethod,
  lang: Language,
): string {
  if (layer && EXTRACTION_LAYER_LABELS[layer]) {
    return EXTRACTION_LAYER_LABELS[layer][lang]
  }
  return METHOD_META[method].label[lang]
}

export interface PulseCopySet {
  backToPortfolio: string
  menuTitle: string
  appTitle: string
  seoTitle: string
  seoDescription: string
  heroBadge: string
  heroTitle: string
  heroSubtitle: string
  tabSignals: string
  tabNetwork: string
  statsSourcesOk: (ok: number, total: number) => string
  statsLastSync: string
  statsEdge: string
  highlightsTitle: string
  highlightsSubtitle: string
  explorerTitle: string
  searchPlaceholder: string
  searchAria: string
  filterCategory: string
  filterSeverity: string
  filterMethod: string
  filterCountry: string
  allFem: string
  allMasc: string
  clearFilters: string
  clearCountryFilter: string
  defaultExplainer: string
  showingCount: (visible: number, total: number) => string
  dayCount: (count: number) => string
  quickViewHint: string
  readSource: string
  loadingFeed: string
  errorFeed: string
  retry: string
  emptyFiltered: string
  archiveSectionTitle: string
  archiveSectionHint: string
  loadMonth: (label: string, count: number) => string
  monthLoaded: (label: string) => string
  loadingMonth: string
  // Detail drawer
  drawerEyebrow: string
  drawerClose: string
  drawerSummaryLabel: string
  drawerNoSummary: string
  drawerHighlightsLabel: string
  drawerMethodLabel: string
  drawerOriginLabel: string
  drawerMentionedLabel: string
  drawerTagsLabel: string
  drawerOpenOfficial: (source: string) => string
  // Network & Globe view
  globeTitle: string
  globeSubtitle: string
  projectionModeAria: string
  view3d: string
  view2d: string
  globeLegendOrigin: string
  globeLegendMentioned: string
  globeLegendBoth: string
  globeSelectPointPrompt: string
  globeAllCountriesCount: (origins: number, mentioned: number) => string
  globeFilterByCountry: (country: string) => string
  globeFilterActive: (country: string) => string
  globeSourcesLinked: (count: number) => string
  globeNewsLinked: (count: number) => string
  globeMentionedBadge: string
  globeOriginBadge: string
  globeBothBadge: string
  globeDragHint: string
  latencyLabel: string
  statusLabel: string
  methodLabel: string
  itemsCapturedLabel: string
  fallbackLabel: string
  latestFromNode: string
  noRecentFromNode: string
  archTitle: string
  archSubtitle: string
  archWhyItMatters: string
  repoLinkLabel: string
  // Project card on Home (/)
  projectCardTitle: string
  projectCardBadge: string
  projectCardPitch: string
  projectCardOpenFeed: string
  projectCardOpenGlobe: string
  projectCardLiveSignal: string
  statusNames: Record<RadarHealthStatus, string>
}

export const PULSE_COPY: Record<Language, PulseCopySet> = {
  es: {
    backToPortfolio: 'Portfolio',
    menuTitle: 'Novedades Tech',
    appTitle: 'Novedades Tech',
    seoTitle: 'Novedades Tech — Lo último en tecnología, IA y ciberseguridad | Carlos Díaz',
    seoDescription:
      'Espacio actualizado con las últimas noticias oficiales de tecnología, modelos de IA, herramientas para desarrolladores y alertas de ciberseguridad.',
    heroBadge: 'Fuentes oficiales verificadas · Cada 6h',
    heroTitle: 'Lo último en tecnología, IA y ciberseguridad',
    heroSubtitle:
      'Un espacio cercano y sin ruido con los anuncios oficiales más importantes de laboratorios de IA, lanzamientos de SDKs y alertas reales de ciberseguridad, extraído y verificado automáticamente.',
    tabSignals: 'Noticias y novedades',
    tabNetwork: 'Mapa global 3D y arquitectura',
    statsSourcesOk: (ok, total) => `${ok}/${total} fuentes activas`,
    statsLastSync: 'Actualizado',
    statsEdge: 'Cloudflare R2 Edge · Cero ruido',
    highlightsTitle: 'Lo más destacado ahora',
    highlightsSubtitle: 'Selección equilibrada por relevancia y diversidad de fuentes',
    explorerTitle: 'Explorador de noticias',
    searchPlaceholder: 'Buscar por tema, modelo, CVE, país o fuente (ej. Claude, CISA, OpenAI)...',
    searchAria: 'Buscar novedades tecnológicas',
    filterCategory: 'Categoría',
    filterSeverity: 'Prioridad',
    filterMethod: 'Método',
    filterCountry: 'País',
    allFem: 'Todas',
    allMasc: 'Todos',
    clearFilters: 'Limpiar filtros',
    clearCountryFilter: 'Quitar filtro de país',
    defaultExplainer:
      'Haz clic en cualquier noticia para abrir su ficha completa de extracción (resumen ampliado, puntos clave y países detectados) o usa los filtros.',
    showingCount: (visible, total) =>
      `Mostrando ${visible} de ${total} ${total === 1 ? 'noticia' : 'noticias'}`,
    dayCount: (count) => `${count} ${count === 1 ? 'noticia' : 'noticias'}`,
    quickViewHint: 'Ver ficha rápida',
    readSource: 'Abrir comunicado oficial',
    loadingFeed: 'Sincronizando novedades oficiales desde el Edge...',
    errorFeed: 'No se pudo conectar con data.carlosdiaz.pro en este momento.',
    retry: 'Reintentar',
    emptyFiltered: 'Ninguna noticia coincide con tu búsqueda o filtros actuales.',
    archiveSectionTitle: 'Histórico mensual en Cloudflare R2',
    archiveSectionHint: 'Archivado por mes y cargado bajo demanda para mantener la web ultraligera.',
    loadMonth: (label, count) => `Cargar ${label} (${count})`,
    monthLoaded: (label) => `${label} cargado`,
    loadingMonth: 'Cargando histórico...',
    drawerEyebrow: 'Ficha de extracción · Vista rápida',
    drawerClose: 'Cerrar ficha',
    drawerSummaryLabel: 'Resumen ampliado',
    drawerNoSummary:
      'La fuente oficial publicó únicamente el titular para esta entrada; puedes consultar el comunicado completo en el enlace inferior.',
    drawerHighlightsLabel: 'Puntos clave extraídos',
    drawerMethodLabel: 'Capa de extracción',
    drawerOriginLabel: 'Origen de la fuente',
    drawerMentionedLabel: 'Países mencionados / impactados',
    drawerTagsLabel: 'Etiquetas',
    drawerOpenOfficial: (source) => `Abrir comunicado oficial en ${source}`,
    globeTitle: 'Mapa global 3D: origen de fuentes e impacto geográfico',
    globeSubtitle:
      'Explora todos los puntos reales de extracción y los países mencionados en las noticias activas. Pasa el cursor o pulsa un punto para ver sus fuentes vinculadas y filtrar las noticias.',
    projectionModeAria: 'Modo de proyección del mapa',
    view3d: 'Globo 3D',
    view2d: 'Mapa 2D',
    globeLegendOrigin: 'Origen de la fuente',
    globeLegendMentioned: 'País mencionado en noticias',
    globeLegendBoth: 'Origen y mencionado',
    globeSelectPointPrompt: 'Puntos geográficos activos en el planeta',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} puntos de origen · ${mentioned} países mencionados`,
    globeFilterByCountry: (country) => `Ver noticias de ${country}`,
    globeFilterActive: (country) => `Filtrando por ${country}`,
    globeSourcesLinked: (count) => `${count} ${count === 1 ? 'fuente' : 'fuentes'}`,
    globeNewsLinked: (count) => `${count} ${count === 1 ? 'noticia' : 'noticias'}`,
    globeMentionedBadge: 'País mencionado',
    globeOriginBadge: 'Origen de fuente',
    globeBothBadge: 'Origen + mencionado',
    globeDragHint: 'Arrastra el planeta o selecciona un marcador para inspeccionar',
    latencyLabel: 'Latencia HTTP',
    statusLabel: 'Estado actual',
    methodLabel: 'Método de extracción',
    itemsCapturedLabel: 'Noticias vinculadas',
    fallbackLabel: 'Nivel cascada',
    latestFromNode: 'Últimas noticias de este punto',
    noRecentFromNode: 'No hay noticias recientes para este punto en la selección actual.',
    archTitle: 'Ingeniería por dentro: Seguridad y Resiliencia',
    archSubtitle:
      'Cómo funciona el motor de ingesta en Python 3.12 y el perímetro Edge para operar a coste $0 resistiendo fallos de red, cambios de HTML, XSS, SSRF y DDoS.',
    archWhyItMatters: 'Clave de ingeniería',
    repoLinkLabel: 'Ver código de intel-radar-worker',
    projectCardTitle: 'Novedades Tech · Monitor en vivo de Tecnología, IA y Ciberseguridad',
    projectCardBadge: 'En vivo · R2 Edge',
    projectCardPitch:
      'Pipeline seguro en Python 3.12 + Cloudflare R2 que ingiere, sanitiza y enriquece noticias oficiales de IA, herramientas dev y alertas 0-day de CISA, con mapa global 3D interactivo.',
    projectCardOpenFeed: 'Explorar Novedades Tech',
    projectCardOpenGlobe: 'Ver mapa global 3D',
    projectCardLiveSignal: 'Última noticia verificada',
    statusNames: {
      OK: 'Operativo',
      DEGRADED: 'Degradado (caché)',
      FAILED: 'Circuito abierto',
    },
  },
  en: {
    backToPortfolio: 'Portfolio',
    menuTitle: "What's New in Tech",
    appTitle: "What's New in Tech",
    seoTitle: "What's New in Tech — Latest official updates in Tech, AI & Cybersecurity | Carlos Díaz",
    seoDescription:
      'A friendly, curated feed with the latest official updates in technology, AI models, developer SDKs, and real-world cybersecurity advisories.',
    heroBadge: 'Verified official sources · Every 6h',
    heroTitle: 'Latest official updates in Tech, AI & Cybersecurity',
    heroSubtitle:
      'A clean, friendly space bringing together official announcements from frontier AI labs, developer SDK releases, and real cybersecurity advisories—extracted and verified automatically.',
    tabSignals: 'Latest Updates',
    tabNetwork: '3D Global Map & Architecture',
    statsSourcesOk: (ok, total) => `${ok}/${total} sources active`,
    statsLastSync: 'Updated',
    statsEdge: 'Cloudflare R2 Edge · Zero noise',
    highlightsTitle: 'Highlights right now',
    highlightsSubtitle: 'Balanced picks ranked by impact and source diversity',
    explorerTitle: 'News explorer',
    searchPlaceholder: 'Search by topic, model, CVE, country, or source (e.g. Claude, CISA, OpenAI)...',
    searchAria: 'Search tech news updates',
    filterCategory: 'Topic',
    filterSeverity: 'Priority',
    filterMethod: 'Extraction',
    filterCountry: 'Country',
    allFem: 'All',
    allMasc: 'All',
    clearFilters: 'Clear filters',
    clearCountryFilter: 'Clear country filter',
    defaultExplainer:
      'Click any story to open its full extraction sheet (extended summary, key highlights, and detected countries) or refine with the filters below.',
    showingCount: (visible, total) =>
      `Showing ${visible} of ${total} ${total === 1 ? 'update' : 'updates'}`,
    dayCount: (count) => `${count} ${count === 1 ? 'update' : 'updates'}`,
    quickViewHint: 'Quick view',
    readSource: 'Open official announcement',
    loadingFeed: 'Syncing verified updates from the Edge...',
    errorFeed: 'Unable to reach data.carlosdiaz.pro right now.',
    retry: 'Retry',
    emptyFiltered: 'No updates match your search or active filters.',
    archiveSectionTitle: 'Monthly archives on Cloudflare R2',
    archiveSectionHint: 'Partitioned by month and loaded on demand to keep initial page load fast.',
    loadMonth: (label, count) => `Load ${label} (${count})`,
    monthLoaded: (label) => `${label} loaded`,
    loadingMonth: 'Loading archive...',
    drawerEyebrow: 'Extraction Sheet · Quick View',
    drawerClose: 'Close panel',
    drawerSummaryLabel: 'Extended summary',
    drawerNoSummary:
      'The official source only published a headline for this entry; open the original announcement below to read more.',
    drawerHighlightsLabel: 'Extracted key points',
    drawerMethodLabel: 'Extraction layer',
    drawerOriginLabel: 'Source origin',
    drawerMentionedLabel: 'Countries mentioned / impacted',
    drawerTagsLabel: 'Tags',
    drawerOpenOfficial: (source) => `Open official post at ${source}`,
    globeTitle: '3D Global Map: source origins & geographic impact',
    globeSubtitle:
      'Inspect every real extraction hub alongside countries mentioned in active stories. Hover or click any marker to see linked sources and filter the feed by country.',
    projectionModeAria: 'Map projection mode',
    view3d: '3D Globe',
    view2d: '2D Map',
    globeLegendOrigin: 'Source origin',
    globeLegendMentioned: 'Country mentioned in news',
    globeLegendBoth: 'Origin & mentioned',
    globeSelectPointPrompt: 'Active geographic points on the globe',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} origin hubs · ${mentioned} mentioned countries`,
    globeFilterByCountry: (country) => `Filter news for ${country}`,
    globeFilterActive: (country) => `Filtered by ${country}`,
    globeSourcesLinked: (count) => `${count} ${count === 1 ? 'source' : 'sources'}`,
    globeNewsLinked: (count) => `${count} ${count === 1 ? 'story' : 'stories'}`,
    globeMentionedBadge: 'Mentioned in news',
    globeOriginBadge: 'Source origin',
    globeBothBadge: 'Origin + mentioned',
    globeDragHint: 'Drag the globe or pick any marker to inspect',
    latencyLabel: 'HTTP Latency',
    statusLabel: 'Current health',
    methodLabel: 'Extraction layer',
    itemsCapturedLabel: 'Stories in window',
    fallbackLabel: 'Fallback tier',
    latestFromNode: 'Latest stories linked to this point',
    noRecentFromNode: 'No recent stories for this point in the current window.',
    archTitle: 'Under the Hood: Security & Resilience Engineering',
    archSubtitle:
      'How the Python 3.12 ingestion worker and Edge perimeter run at $0 cost while resisting network failures, DOM drift, XSS, SSRF, and DDoS floods.',
    archWhyItMatters: 'Engineering takeaway',
    repoLinkLabel: 'View intel-radar-worker source',
    projectCardTitle: "What's New in Tech · Live Tech, AI & Cybersecurity Monitor",
    projectCardBadge: 'Live · R2 Edge',
    projectCardPitch:
      'Hardened Python 3.12 + Cloudflare R2 pipeline ingesting, sanitizing, and enriching official AI updates, SDK releases, and CISA 0-day alerts with an interactive 3D global map.',
    projectCardOpenFeed: "Open What's New in Tech",
    projectCardOpenGlobe: 'Explore 3D global map',
    projectCardLiveSignal: 'Latest verified update',
    statusNames: {
      OK: 'Healthy',
      DEGRADED: 'Degraded (cached)',
      FAILED: 'Circuit open',
    },
  },
  pl: {
    backToPortfolio: 'Portfolio',
    menuTitle: 'Nowości Tech',
    appTitle: 'Nowości Tech',
    seoTitle: 'Nowości Tech — Co nowego w świecie technologii, AI i cyberbezpieczeństwa | Carlos Díaz',
    seoDescription:
      'Przyjazny przegląd najnowszych oficjalnych informacji ze świata technologii, modeli AI, narzędzi dla programistów i cyberbezpieczeństwa.',
    heroBadge: 'Zweryfikowane oficjalne źródła · Co 6h',
    heroTitle: 'Co nowego w świecie technologii, AI i cyberbezpieczeństwa',
    heroSubtitle:
      'Przejrzyste miejsce bez informacyjnego szumu: oficjalne premiery laboratoriów AI, aktualizacje SDK dla programistów i potwierdzone alerty bezpieczeństwa, pobierane i weryfikowane automatycznie.',
    tabSignals: 'Najnowsze wiadomości',
    tabNetwork: 'Mapa 3D i architektura',
    statsSourcesOk: (ok, total) => `${ok}/${total} aktywnych źródeł`,
    statsLastSync: 'Zaktualizowano',
    statsEdge: 'Cloudflare R2 Edge · Zero szumu',
    highlightsTitle: 'Najważniejsze teraz',
    highlightsSubtitle: 'Wyważony wybór według znaczenia i różnorodności źródeł',
    explorerTitle: 'Przeglądarka wiadomości',
    searchPlaceholder: 'Szukaj po temacie, modelu, CVE, kraju lub źródle (np. Claude, CISA, OpenAI)...',
    searchAria: 'Szukaj nowości technologicznych',
    filterCategory: 'Kategoria',
    filterSeverity: 'Priorytet',
    filterMethod: 'Metoda',
    filterCountry: 'Kraj',
    allFem: 'Wszystkie',
    allMasc: 'Wszystkie',
    clearFilters: 'Wyczyść filtry',
    clearCountryFilter: 'Usuń filtr kraju',
    defaultExplainer:
      'Kliknij dowolną wiadomość, aby otworzyć jej kartę ekstrakcji (pełniejszy skrót, kluczowe punkty i wykryte kraje) lub użyj filtrów.',
    showingCount: (visible, total) =>
      `Pokazano ${visible} z ${total} wiadomości`,
    dayCount: (count) => `${count} ${plPlural(count, 'wiadomość', 'wiadomości', 'wiadomości')}`,
    quickViewHint: 'Szybki podgląd',
    readSource: 'Otwórz oficjalny komunikat',
    loadingFeed: 'Synchronizacja zweryfikowanych wiadomości z Edge...',
    errorFeed: 'Nie można teraz połączyć się z data.carlosdiaz.pro.',
    retry: 'Spróbuj ponownie',
    emptyFiltered: 'Żadna wiadomość nie pasuje do Twoich filtrów.',
    archiveSectionTitle: 'Archiwum miesięczne w Cloudflare R2',
    archiveSectionHint: 'Podzielone na miesiące i wczytywane na żądanie bez obciążania startu strony.',
    loadMonth: (label, count) => `Wczytaj ${label} (${count})`,
    monthLoaded: (label) => `Wczytano ${label}`,
    loadingMonth: 'Wczytywanie archiwum...',
    drawerEyebrow: 'Szczegóły ekstrakcji · Szybki podgląd',
    drawerClose: 'Zamknij panel',
    drawerSummaryLabel: 'Rozszerzony opis',
    drawerNoSummary:
      'Oficjalne źródło opublikowało jedynie nagłówek; użyj przycisku poniżej, aby przeczytać pełny komunikat.',
    drawerHighlightsLabel: 'Najważniejsze punkty',
    drawerMethodLabel: 'Warstwa ekstrakcji',
    drawerOriginLabel: 'Pochodzenie źródła',
    drawerMentionedLabel: 'Wspomniane kraje',
    drawerTagsLabel: 'Tagi',
    drawerOpenOfficial: (source) => `Otwórz oficjalny komunikat w ${source}`,
    globeTitle: 'Globalna mapa 3D: pochodzenie źródeł i zasięg geograficzny',
    globeSubtitle:
      'Zobacz wszystkie realne punkty pozyskiwania danych oraz kraje wspomniane w aktywnych wiadomościach. Najedź lub kliknij punkt, aby filtrować wiadomości.',
    projectionModeAria: 'Tryb projekcji mapy',
    view3d: 'Globus 3D',
    view2d: 'Mapa 2D',
    globeLegendOrigin: 'Pochodzenie źródła',
    globeLegendMentioned: 'Kraj wspomniany w wiadomościach',
    globeLegendBoth: 'Źródło i wzmianka',
    globeSelectPointPrompt: 'Aktywne punkty geograficzne na planecie',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} ${plPlural(origins, 'punkt źródłowy', 'punkty źródłowe', 'punktów źródłowych')} · ${mentioned} ${plPlural(mentioned, 'wspomniany kraj', 'wspomniane kraje', 'wspomnianych krajów')}`,
    globeFilterByCountry: (country) => `Pokaż wiadomości dla: ${country}`,
    globeFilterActive: (country) => `Filtrowanie: ${country}`,
    globeSourcesLinked: (count) => `${count} ${plPlural(count, 'źródło', 'źródła', 'źródeł')}`,
    globeNewsLinked: (count) => `${count} ${plPlural(count, 'wiadomość', 'wiadomości', 'wiadomości')}`,
    globeMentionedBadge: 'Wspomniany kraj',
    globeOriginBadge: 'Pochodzenie źródła',
    globeBothBadge: 'Źródło + wzmianka',
    globeDragHint: 'Obracaj planetę lub wybierz punkt, aby sprawdzić szczegóły',
    latencyLabel: 'Opóźnienie HTTP',
    statusLabel: 'Aktualny stan',
    methodLabel: 'Metoda ekstrakcji',
    itemsCapturedLabel: 'Powiązane wiadomości',
    fallbackLabel: 'Poziom fallbacku',
    latestFromNode: 'Najnowsze wiadomości powiązane z tym punktem',
    noRecentFromNode: 'Brak najnowszych wiadomości dla tego punktu w aktualnym zestawieniu.',
    archTitle: 'Inżynieria od środka: Bezpieczeństwo i Odporność',
    archSubtitle:
      'Jak działa worker w Pythonie 3.12 oraz warstwa Edge za 0 $, chroniąc przed błędami sieci, zmianami HTML, XSS, SSRF i DDoS.',
    archWhyItMatters: 'Klucz inżynieryjny',
    repoLinkLabel: 'Zobacz kod intel-radar-worker',
    projectCardTitle: 'Nowości Tech · Monitor Technologii, AI i Cyberbezpieczeństwa',
    projectCardBadge: 'Na żywo · R2 Edge',
    projectCardPitch:
      'Bezpieczny pipeline Python 3.12 + Cloudflare R2 pobierający i wzbogacający oficjalne wiadomości ze świata AI, narzędzi dev i alertów CISA z mapą 3D.',
    projectCardOpenFeed: 'Otwórz Nowości Tech',
    projectCardOpenGlobe: 'Zobacz mapę 3D',
    projectCardLiveSignal: 'Ostatnia zweryfikowana wiadomość',
    statusNames: {
      OK: 'Sprawne',
      DEGRADED: 'Tryb zapasowy',
      FAILED: 'Obwód otwarty',
    },
  },
  de: {
    backToPortfolio: 'Portfolio',
    menuTitle: 'Tech-Neuheiten',
    appTitle: 'Tech-Neuheiten',
    seoTitle: 'Tech-Neuheiten — Neues aus IT, KI & Cybersicherheit | Carlos Díaz',
    seoDescription:
      'Kuratierter Überblick über die wichtigsten offiziellen Meldungen aus IT, KI-Modellen, Entwickler-SDKs und Cybersicherheit.',
    heroBadge: 'Verifizierte offizielle Quellen · Alle 6h',
    heroTitle: 'Neues aus IT, KI & Cybersicherheit',
    heroSubtitle:
      'Ein klarer, zugänglicher Feed ohne Informationsrauschen: offizielle Ankündigungen führender KI-Labore, SDK-Releases und echte Sicherheitswarnungen, automatisch extrahiert und geprüft.',
    tabSignals: 'Aktuelle Meldungen',
    tabNetwork: '3D-Weltkarte & Architektur',
    statsSourcesOk: (ok, total) => `${ok}/${total} aktive Quellen`,
    statsLastSync: 'Aktualisiert',
    statsEdge: 'Cloudflare R2 Edge · Ohne Rauschen',
    highlightsTitle: 'Aktuelle Highlights',
    highlightsSubtitle: 'Ausgewogene Auswahl nach Relevanz und Quellenvielfalt',
    explorerTitle: 'Nachrichten-Explorer',
    searchPlaceholder: 'Nach Thema, Modell, CVE, Land oder Quelle suchen (z. B. Claude, CISA, OpenAI)...',
    searchAria: 'Tech-Neuheiten durchsuchen',
    filterCategory: 'Thema',
    filterSeverity: 'Priorität',
    filterMethod: 'Methode',
    filterCountry: 'Land',
    allFem: 'Alle',
    allMasc: 'Alle',
    clearFilters: 'Filter zurücksetzen',
    clearCountryFilter: 'Länderfilter aufheben',
    defaultExplainer:
      'Klicke auf eine Meldung für die vollständige Detailansicht (erweiterte Zusammenfassung, Kernpunkte und erkannte Länder) oder nutze die Filter.',
    showingCount: (visible, total) =>
      `${visible} von ${total} ${total === 1 ? 'Meldung' : 'Meldungen'}`,
    dayCount: (count) => `${count} ${count === 1 ? 'Meldung' : 'Meldungen'}`,
    quickViewHint: 'Kurzansicht',
    readSource: 'Offizielle Mitteilung öffnen',
    loadingFeed: 'Synchronisiere verifizierte Meldungen vom Edge...',
    errorFeed: 'Verbindung zu data.carlosdiaz.pro derzeit nicht möglich.',
    retry: 'Erneut versuchen',
    emptyFiltered: 'Keine Meldung entspricht deiner Suche oder den Filtern.',
    archiveSectionTitle: 'Monatsarchive auf Cloudflare R2',
    archiveSectionHint: 'Nach Monaten partitioniert und erst bei Bedarf geladen.',
    loadMonth: (label, count) => `${label} laden (${count})`,
    monthLoaded: (label) => `${label} geladen`,
    loadingMonth: 'Archiv wird geladen...',
    drawerEyebrow: 'Detailansicht · Extraktionsanalyse',
    drawerClose: 'Ansicht schließen',
    drawerSummaryLabel: 'Ausführliche Zusammenfassung',
    drawerNoSummary:
      'Für diesen Eintrag hat die offizielle Quelle nur eine Überschrift veröffentlicht; über den Link unten gelangst du zum Originalbeitrag.',
    drawerHighlightsLabel: 'Extrahierte Kernpunkte',
    drawerMethodLabel: 'Extraktionsschicht',
    drawerOriginLabel: 'Quellenherkunft',
    drawerMentionedLabel: 'Erwähnte / betroffene Länder',
    drawerTagsLabel: 'Schlagwörter',
    drawerOpenOfficial: (source) => `Offiziellen Beitrag bei ${source} öffnen`,
    globeTitle: '3D-Weltkarte: Quellenherkunft & geografische Relevanz',
    globeSubtitle:
      'Sieh alle realen Extraktionspunkte sowie die in aktuellen Meldungen genannten Länder. Fahre über einen Punkt oder klicke ihn an, um nach diesem Land zu filtern.',
    projectionModeAria: 'Kartenprojektion',
    view3d: '3D-Globus',
    view2d: '2D-Karte',
    globeLegendOrigin: 'Quellenherkunft',
    globeLegendMentioned: 'Erwähntes Land',
    globeLegendBoth: 'Quelle & erwähnt',
    globeSelectPointPrompt: 'Aktive geografische Punkte auf dem Globus',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} Quellenstandorte · ${mentioned} erwähnte Länder`,
    globeFilterByCountry: (country) => `Meldungen für ${country} filtern`,
    globeFilterActive: (country) => `Gefiltert nach ${country}`,
    globeSourcesLinked: (count) => `${count} ${count === 1 ? 'Quelle' : 'Quellen'}`,
    globeNewsLinked: (count) => `${count} ${count === 1 ? 'Meldung' : 'Meldungen'}`,
    globeMentionedBadge: 'In Meldungen erwähnt',
    globeOriginBadge: 'Quellenherkunft',
    globeBothBadge: 'Quelle + erwähnt',
    globeDragHint: 'Globus drehen oder Marker auswählen',
    latencyLabel: 'HTTP-Latenz',
    statusLabel: 'Aktueller Status',
    methodLabel: 'Extraktionsschicht',
    itemsCapturedLabel: 'Verknüpfte Meldungen',
    fallbackLabel: 'Fallback-Stufe',
    latestFromNode: 'Neueste Meldungen zu diesem Punkt',
    noRecentFromNode: 'Keine aktuellen Meldungen für diesen Punkt in der aktuellen Auswahl.',
    archTitle: 'Technik im Detail: Sicherheit & Ausfallsicherheit',
    archSubtitle:
      'Wie der Python-3.12-Worker und der Edge-Perimeter für 0 € laufen und gegen Netzwerkfehler, DOM-Änderungen, XSS, SSRF und DDoS schützen.',
    archWhyItMatters: 'Engineering-Kern',
    repoLinkLabel: 'intel-radar-worker Code ansehen',
    projectCardTitle: 'Tech-Neuheiten · Live-Monitor für IT, KI & Cybersicherheit',
    projectCardBadge: 'Live · R2 Edge',
    projectCardPitch:
      'Gehärtete Python-3.12- & Cloudflare-R2-Pipeline zur Erfassung, Bereinigung und Anreicherung offizieller KI-, Dev- und CISA-Sicherheitsmeldungen mit interaktiver 3D-Weltkarte.',
    projectCardOpenFeed: 'Tech-Neuheiten öffnen',
    projectCardOpenGlobe: '3D-Weltkarte ansehen',
    projectCardLiveSignal: 'Neueste verifizierte Meldung',
    statusNames: {
      OK: 'Aktiv',
      DEGRADED: 'Fallback-Cache',
      FAILED: 'Schutzschalter offen',
    },
  },
  fr: {
    backToPortfolio: 'Portfolio',
    menuTitle: 'Nouveautés Tech',
    appTitle: 'Nouveautés Tech',
    seoTitle: 'Nouveautés Tech — Quoi de neuf dans la Tech, l’IA et la Cyber | Carlos Díaz',
    seoDescription:
      'Espace clair et vérifié regroupant les dernières annonces officielles en technologie, modèles d’IA, outils dev et cybersécurité.',
    heroBadge: 'Sources officielles vérifiées · Toutes les 6h',
    heroTitle: 'Quoi de neuf dans la Tech, l’IA et la Cyber',
    heroSubtitle:
      'Un espace accessible et sans bruit réunissant les annonces officielles des laboratoires d’IA, les sorties de SDK et les alertes de cybersécurité confirmées, extraites et vérifiées automatiquement.',
    tabSignals: 'Actualités en direct',
    tabNetwork: 'Carte 3D & architecture',
    statsSourcesOk: (ok, total) => `${ok}/${total} sources actives`,
    statsLastSync: 'Mis à jour',
    statsEdge: 'Cloudflare R2 Edge · Zéro bruit',
    highlightsTitle: 'À la une maintenant',
    highlightsSubtitle: 'Sélection équilibrée selon l’impact et la diversité des sources',
    explorerTitle: 'Explorateur d’actualités',
    searchPlaceholder: 'Filtrer par sujet, modèle, CVE, pays ou source (ex. Claude, CISA, OpenAI)...',
    searchAria: 'Rechercher dans les Nouveautés Tech',
    filterCategory: 'Thème',
    filterSeverity: 'Priorité',
    filterMethod: 'Méthode',
    filterCountry: 'Pays',
    allFem: 'Toutes',
    allMasc: 'Tous',
    clearFilters: 'Réinitialiser les filtres',
    clearCountryFilter: 'Retirer le filtre pays',
    defaultExplainer:
      'Cliquez sur n’importe quelle actualité pour ouvrir sa fiche complète (résumé enrichi, points clés et pays détectés) ou affinez avec les filtres.',
    showingCount: (visible, total) =>
      `Affichage de ${visible} sur ${total} ${total === 1 ? 'actualité' : 'actualités'}`,
    dayCount: (count) => `${count} ${count === 1 ? 'actualité' : 'actualités'}`,
    quickViewHint: 'Aperçu rapide',
    readSource: 'Ouvrir le communiqué officiel',
    loadingFeed: 'Synchronisation des actualités vérifiées depuis l’Edge...',
    errorFeed: 'Impossible de joindre data.carlosdiaz.pro pour le moment.',
    retry: 'Réessayer',
    emptyFiltered: 'Aucune actualité ne correspond à votre recherche ou aux filtres.',
    archiveSectionTitle: 'Archives mensuelles sur Cloudflare R2',
    archiveSectionHint: 'Partitionnées par mois et chargées à la demande pour préserver la rapidité.',
    loadMonth: (label, count) => `Charger ${label} (${count})`,
    monthLoaded: (label) => `${label} chargé`,
    loadingMonth: 'Chargement de l’archive...',
    drawerEyebrow: 'Fiche d’extraction · Aperçu rapide',
    drawerClose: 'Fermer la fiche',
    drawerSummaryLabel: 'Résumé détaillé',
    drawerNoSummary:
      'La source officielle n’a publié qu’un titre pour cette entrée ; utilisez le bouton ci-dessous pour consulter l’article original.',
    drawerHighlightsLabel: 'Points clés extraits',
    drawerMethodLabel: 'Couche d’extraction',
    drawerOriginLabel: 'Origine de la source',
    drawerMentionedLabel: 'Pays mentionnés / impactés',
    drawerTagsLabel: 'Étiquettes',
    drawerOpenOfficial: (source) => `Ouvrir le communiqué officiel sur ${source}`,
    globeTitle: 'Carte globale 3D : origine des sources et portée géographique',
    globeSubtitle:
      'Visualisez tous les points réels d’extraction et les pays cités dans les actualités actives. Survolez ou cliquez un point pour voir ses sources et filtrer le flux.',
    projectionModeAria: 'Mode de projection de la carte',
    view3d: 'Globe 3D',
    view2d: 'Carte 2D',
    globeLegendOrigin: 'Origine de la source',
    globeLegendMentioned: 'Pays cité dans l’actualité',
    globeLegendBoth: 'Source & pays cité',
    globeSelectPointPrompt: 'Points géographiques actifs sur la planète',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} points d’origine · ${mentioned} pays mentionnés`,
    globeFilterByCountry: (country) => `Filtrer pour ${country}`,
    globeFilterActive: (country) => `Filtré par ${country}`,
    globeSourcesLinked: (count) => `${count} ${count === 1 ? 'source' : 'sources'}`,
    globeNewsLinked: (count) => `${count} ${count === 1 ? 'article' : 'articles'}`,
    globeMentionedBadge: 'Pays mentionné',
    globeOriginBadge: 'Origine de source',
    globeBothBadge: 'Origine + mentionné',
    globeDragHint: 'Faites pivoter le globe ou sélectionnez un repère',
    latencyLabel: 'Latence HTTP',
    statusLabel: 'État actuel',
    methodLabel: 'Couche d’extraction',
    itemsCapturedLabel: 'Articles récents',
    fallbackLabel: 'Niveau de repli',
    latestFromNode: 'Dernières actualités liées à ce point',
    noRecentFromNode: 'Aucune actualité récente pour ce point dans la sélection actuelle.',
    archTitle: 'Ingénierie interne : Sécurité & Résilience',
    archSubtitle:
      'Comment le worker Python 3.12 et le périmètre Edge fonctionnent à 0 € tout en résistant aux pannes réseau, changements HTML, XSS, SSRF et DDoS.',
    archWhyItMatters: 'Point clé d’ingénierie',
    repoLinkLabel: 'Voir le code de intel-radar-worker',
    projectCardTitle: 'Nouveautés Tech · Moniteur en direct Tech, IA & Cyber',
    projectCardBadge: 'En direct · R2 Edge',
    projectCardPitch:
      'Pipeline sécurisé Python 3.12 + Cloudflare R2 collectant, assainissant et enrichissant les annonces officielles IA, SDK et alertes CISA avec carte globale 3D.',
    projectCardOpenFeed: 'Ouvrir Nouveautés Tech',
    projectCardOpenGlobe: 'Explorer la carte 3D',
    projectCardLiveSignal: 'Dernière actualité vérifiée',
    statusNames: {
      OK: 'Opérationnel',
      DEGRADED: 'Dégradé (cache)',
      FAILED: 'Circuit ouvert',
    },
  },
  it: {
    backToPortfolio: 'Portfolio',
    menuTitle: 'Novità Tech',
    appTitle: 'Novità Tech',
    seoTitle: 'Novità Tech — Le ultime novità su tecnologia, IA e cybersicurezza | Carlos Díaz',
    seoDescription:
      'Spazio aggiornato e curato con le notizie ufficiali più rilevanti su tecnologia, modelli IA, SDK per sviluppatori e cybersicurezza.',
    heroBadge: 'Fonti ufficiali verificate · Ogni 6h',
    heroTitle: 'Le ultime novità su tecnologia, IA e cybersicurezza',
    heroSubtitle:
      'Uno spazio chiaro e senza rumore con gli annunci ufficiali più importanti dai laboratori di IA, rilasci SDK e bollettini reali di cybersicurezza, estratti e verificati automaticamente.',
    tabSignals: 'Notizie in diretta',
    tabNetwork: 'Mappa 3D e architettura',
    statsSourcesOk: (ok, total) => `${ok}/${total} fonti attive`,
    statsLastSync: 'Aggiornato',
    statsEdge: 'Cloudflare R2 Edge · Zero rumore',
    highlightsTitle: 'In evidenza ora',
    highlightsSubtitle: 'Selezione bilanciata per rilevanza e varietà delle fonti',
    explorerTitle: 'Esplora notizie',
    searchPlaceholder: 'Cerca per tema, modello, CVE, paese o fonte (es. Claude, CISA, OpenAI)...',
    searchAria: 'Cerca novità tecnologiche',
    filterCategory: 'Categoria',
    filterSeverity: 'Priorità',
    filterMethod: 'Metodo',
    filterCountry: 'Paese',
    allFem: 'Tutte',
    allMasc: 'Tutti',
    clearFilters: 'Reimposta filtri',
    clearCountryFilter: 'Rimuovi filtro paese',
    defaultExplainer:
      'Fai clic su qualsiasi notizia per aprire la scheda di estrazione completa (riassunto esteso, punti chiave e paesi rilevati) oppure usa i filtri.',
    showingCount: (visible, total) =>
      `Visualizzate ${visible} di ${total} ${total === 1 ? 'notizia' : 'notizie'}`,
    dayCount: (count) => `${count} ${count === 1 ? 'notizia' : 'notizie'}`,
    quickViewHint: 'Vista rapida',
    readSource: 'Apri comunicato ufficiale',
    loadingFeed: 'Sincronizzazione delle notizie verificate dall’Edge...',
    errorFeed: 'Impossibile raggiungere data.carlosdiaz.pro in questo momento.',
    retry: 'Riprova',
    emptyFiltered: 'Nessuna notizia corrisponde alla ricerca o ai filtri attuali.',
    archiveSectionTitle: 'Archivio mensile su Cloudflare R2',
    archiveSectionHint: 'Partizionato per mese e caricato su richiesta per mantenere il sito veloce.',
    loadMonth: (label, count) => `Carica ${label} (${count})`,
    monthLoaded: (label) => `${label} caricato`,
    loadingMonth: 'Caricamento archivio...',
    drawerEyebrow: 'Scheda di estrazione · Vista rapida',
    drawerClose: 'Chiudi scheda',
    drawerSummaryLabel: 'Sintesi estesa',
    drawerNoSummary:
      'La fonte ufficiale ha pubblicato solo il titolo per questa voce; apri il comunicato completo tramite il pulsante qui sotto.',
    drawerHighlightsLabel: 'Punti chiave estratti',
    drawerMethodLabel: 'Livello di estrazione',
    drawerOriginLabel: 'Origine della fonte',
    drawerMentionedLabel: 'Paesi menzionati / coinvolti',
    drawerTagsLabel: 'Tag',
    drawerOpenOfficial: (source) => `Apri comunicato ufficiale su ${source}`,
    globeTitle: 'Mappa globale 3D: origine delle fonti e impatto geografico',
    globeSubtitle:
      'Esplora tutti i punti reali di estrazione e i paesi citati nelle notizie attive. Passa il cursore o clicca su un punto per vedere le fonti collegate e filtrare le notizie.',
    projectionModeAria: 'Modalità di proiezione della mappa',
    view3d: 'Globo 3D',
    view2d: 'Mappa 2D',
    globeLegendOrigin: 'Origine della fonte',
    globeLegendMentioned: 'Paese menzionato',
    globeLegendBoth: 'Origine e menzionato',
    globeSelectPointPrompt: 'Punti geografici attivi sul pianeta',
    globeAllCountriesCount: (origins, mentioned) =>
      `${origins} sedi di origine · ${mentioned} paesi menzionati`,
    globeFilterByCountry: (country) => `Filtra notizie per ${country}`,
    globeFilterActive: (country) => `Filtrato per ${country}`,
    globeSourcesLinked: (count) => `${count} ${count === 1 ? 'fonte' : 'fonti'}`,
    globeNewsLinked: (count) => `${count} ${count === 1 ? 'notizia' : 'notizie'}`,
    globeMentionedBadge: 'Paese menzionato',
    globeOriginBadge: 'Origine fonte',
    globeBothBadge: 'Origine + menzionato',
    globeDragHint: 'Trascina il globo o seleziona un punto da ispezionare',
    latencyLabel: 'Latenza HTTP',
    statusLabel: 'Stato attuale',
    methodLabel: 'Livello di estrazione',
    itemsCapturedLabel: 'Notizie collegate',
    fallbackLabel: 'Livello di fallback',
    latestFromNode: 'Ultime notizie collegate a questo punto',
    noRecentFromNode: 'Nessuna notizia recente per questo punto nella selezione attuale.',
    archTitle: 'Ingegneria interna: Sicurezza e Resilienza',
    archSubtitle:
      'Come operano il worker Python 3.12 e il perimetro Edge a costo 0 € resistendo a guasti di rete, cambi HTML, XSS, SSRF e DDoS.',
    archWhyItMatters: 'Punto chiave tecnico',
    repoLinkLabel: 'Vedi codice di intel-radar-worker',
    projectCardTitle: 'Novità Tech · Monitor in diretta di Tecnologia, IA e Cybersicurezza',
    projectCardBadge: 'In diretta · R2 Edge',
    projectCardPitch:
      'Pipeline sicura Python 3.12 + Cloudflare R2 che raccoglie, sanitizza e arricchisce annunci ufficiali IA, SDK e avvisi CISA 0-day con mappa globale 3D interattiva.',
    projectCardOpenFeed: 'Apri Novità Tech',
    projectCardOpenGlobe: 'Esplora mappa 3D',
    projectCardLiveSignal: 'Ultima notizia verificata',
    statusNames: {
      OK: 'Operativo',
      DEGRADED: 'Degradato (cache)',
      FAILED: 'Circuito aperto',
    },
  },
}

export function getCategoryLabel(category: string, lang: Language): string {
  return CATEGORY_META[category]?.label[lang] ?? category.replace(/_/g, ' ')
}

export function getCategoryBadgeClass(category: string): string {
  return CATEGORY_META[category]?.badgeClass ?? 'border-line bg-surface text-muted-foreground'
}

export function formatCountryDisplayName(
  countryCode: string,
  lang: Language,
  fallback?: string,
): string {
  const locale = getLanguageMeta(lang).intlLocale
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const displayNames = new Intl.DisplayNames([locale], { type: 'region' })
      return displayNames.of(countryCode.toUpperCase()) ?? fallback ?? countryCode
    }
  } catch {
    // Fallback below
  }
  return fallback ?? countryCode
}

export function formatPulseRelativeTime(iso: string, lang: Language): string {
  const targetMs = Date.parse(iso)
  if (Number.isNaN(targetMs)) return ''
  const locale = getLanguageMeta(lang).intlLocale
  const diffSeconds = Math.round((targetMs - Date.now()) / 1000)
  const absSeconds = Math.abs(diffSeconds)

  if (typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function') {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    if (absSeconds < 60) return rtf.format(diffSeconds, 'second')
    const diffMinutes = Math.round(diffSeconds / 60)
    if (Math.abs(diffMinutes) < 60) return rtf.format(diffMinutes, 'minute')
    const diffHours = Math.round(diffMinutes / 60)
    if (Math.abs(diffHours) < 24) return rtf.format(diffHours, 'hour')
    const diffDays = Math.round(diffHours / 24)
    if (Math.abs(diffDays) < 30) return rtf.format(diffDays, 'day')
    const diffMonths = Math.round(diffDays / 30)
    return rtf.format(diffMonths, 'month')
  }
  return formatPulseTime(iso, lang)
}

export function formatPulseSync(iso: string, lang: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(getLanguageMeta(lang).intlLocale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatPulseTime(iso: string, lang: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(getLanguageMeta(lang).intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatPulseDay(dayKey: string, lang: Language): string {
  const date = new Date(`${dayKey}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return dayKey
  return new Intl.DateTimeFormat(getLanguageMeta(lang).intlLocale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatPulseMonth(monthKey: string, lang: Language): string {
  const date = new Date(`${monthKey}-15T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return monthKey
  return new Intl.DateTimeFormat(getLanguageMeta(lang).intlLocale, {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
}

export interface PulseDayGroup {
  dayKey: string
  items: RadarItem[]
}

export function groupPulseItemsByDay(items: RadarItem[]): PulseDayGroup[] {
  const sorted = [...items].sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
  const groups = new Map<string, RadarItem[]>()

  for (const item of sorted) {
    const parsed = new Date(item.published_at)
    if (Number.isNaN(parsed.getTime())) continue
    const key = parsed.toISOString().slice(0, 10)
    const bucket = groups.get(key)
    if (bucket) {
      bucket.push(item)
    } else {
      groups.set(key, [item])
    }
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([dayKey, grouped]) => ({ dayKey, items: grouped }))
}
