import type { Language } from '../lib/language'
import type {
  RadarHealthStatus,
  RadarIngestionMethod,
  RadarItem,
  RadarSeverity,
} from '../lib/radar'

export interface PulseGeoNode {
  sourceId: string
  shortLabel: string
  sourceName: string
  city: { es: string; en: string }
  coordinates: [number, number] // [lat, lng]
  focusAngles: { phi: number; theta: number }
  category: 'VULNERABILITY' | 'CYBER_THREAT' | 'AI_MODELS' | 'DEV_TOOLS'
  defaultMethod: RadarIngestionMethod
  role: { es: string; en: string }
}

export const PULSE_EDGE_HUB = {
  id: 'weur-r2-edge',
  label: 'Cloudflare R2 · WEUR Edge',
  domain: 'data.carlosdiaz.pro',
  city: { es: 'Europa Occidental (Edge CDN)', en: 'Western Europe (Edge CDN)' },
  coordinates: [50.1109, 8.6821] as [number, number],
  focusAngles: { phi: -0.22, theta: 0.34 },
}

/**
 * Real geographic hubs for all 9 configured sources in config/sources.yaml.
 * Slight coordinate offsets in San Francisco prevent marker overlap on the globe.
 */
export const PULSE_SOURCE_NODES: PulseGeoNode[] = [
  {
    sourceId: 'cisa-kev',
    shortLabel: 'CISA KEV',
    sourceName: 'CISA Known Exploited Vulnerabilities',
    city: { es: 'Arlington / Washington D.C.', en: 'Arlington / Washington D.C.' },
    coordinates: [38.8816, -77.091],
    focusAngles: { phi: 1.24, theta: 0.28 },
    category: 'VULNERABILITY',
    defaultMethod: 'API',
    role: {
      es: 'Catálogo federal oficial de vulnerabilidades explotadas activamente en el mundo real (0-days y CVEs críticos).',
      en: 'Official US federal catalog of vulnerabilities actively exploited in the wild (0-days and critical CVEs).',
    },
  },
  {
    sourceId: 'openai-news',
    shortLabel: 'OpenAI News',
    sourceName: 'OpenAI News',
    city: { es: 'San Francisco, CA', en: 'San Francisco, CA' },
    coordinates: [37.7749, -122.4194],
    focusAngles: { phi: 2.02, theta: 0.28 },
    category: 'AI_MODELS',
    defaultMethod: 'RSS',
    role: {
      es: 'Anuncios oficiales de nuevos modelos frontera, investigación de seguridad y lanzamientos de plataforma.',
      en: 'Official announcements of frontier models, safety research, and platform releases.',
    },
  },
  {
    sourceId: 'anthropic-news',
    shortLabel: 'Anthropic',
    sourceName: 'Anthropic Newsroom',
    city: { es: 'San Francisco, CA', en: 'San Francisco, CA' },
    coordinates: [37.789, -122.401],
    focusAngles: { phi: 2.01, theta: 0.28 },
    category: 'AI_MODELS',
    defaultMethod: 'SCRAPER',
    role: {
      es: 'Sala de prensa oficial de Claude e investigación de alineamiento, extraída con scraper resiliente de 3 niveles.',
      en: 'Official Claude newsroom and alignment research, extracted via a 3-tier resilient HTML scraper.',
    },
  },
  {
    sourceId: 'google-ai-blog',
    shortLabel: 'Google AI & DeepMind',
    sourceName: 'Google AI & DeepMind Blog',
    city: { es: 'Mountain View / Londres', en: 'Mountain View / London' },
    coordinates: [37.3861, -122.0839],
    focusAngles: { phi: 2.01, theta: 0.26 },
    category: 'AI_MODELS',
    defaultMethod: 'RSS',
    role: {
      es: 'Avances científicos e ingeniería de Gemini, DeepMind e infraestructura de IA a escala.',
      en: 'Scientific breakthroughs and engineering updates across Gemini, DeepMind, and AI infrastructure.',
    },
  },
  {
    sourceId: 'github-claude-code',
    shortLabel: 'Claude Code CLI',
    sourceName: 'Claude Code Releases',
    city: { es: 'GitHub API · US West', en: 'GitHub API · US West' },
    coordinates: [37.55, -122.27],
    focusAngles: { phi: 2.0, theta: 0.27 },
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Releases verificadas vía API REST de GitHub para agentes de desarrollo en terminal y flujos MCP.',
      en: 'Verified GitHub REST API releases for agentic terminal tooling and MCP workflows.',
    },
  },
  {
    sourceId: 'github-anthropic-sdk',
    shortLabel: 'Anthropic SDK',
    sourceName: 'Anthropic Python SDK Releases',
    city: { es: 'GitHub API · US West', en: 'GitHub API · US West' },
    coordinates: [37.3, -121.89],
    focusAngles: { phi: 1.99, theta: 0.27 },
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Cambios de contrato, tipado y nuevas capacidades en el SDK oficial de Anthropic para Python.',
      en: 'Contract changes, typing updates, and new capabilities in the official Anthropic Python SDK.',
    },
  },
  {
    sourceId: 'github-openai-sdk',
    shortLabel: 'OpenAI SDK',
    sourceName: 'OpenAI Python SDK Releases',
    city: { es: 'GitHub API · US West', en: 'GitHub API · US West' },
    coordinates: [37.95, -122.35],
    focusAngles: { phi: 2.02, theta: 0.29 },
    category: 'DEV_TOOLS',
    defaultMethod: 'API',
    role: {
      es: 'Versiones oficiales del cliente Python de OpenAI (Structured Outputs, Responses API y streaming).',
      en: 'Official OpenAI Python SDK releases (Structured Outputs, Responses API, and streaming).',
    },
  },
  {
    sourceId: 'msrc-blog',
    shortLabel: 'Microsoft MSRC',
    sourceName: 'Microsoft Security Response Center',
    city: { es: 'Redmond, WA', en: 'Redmond, WA' },
    coordinates: [47.674, -122.1215],
    focusAngles: { phi: 2.01, theta: 0.42 },
    category: 'VULNERABILITY',
    defaultMethod: 'RSS',
    role: {
      es: 'Boletines oficiales de parches y CVEs de Microsoft/Azure, con filtro automático anti-ruido editorial.',
      en: 'Official Microsoft/Azure patch advisories and CVEs, with automated editorial noise filtering.',
    },
  },
  {
    sourceId: 'bleepingcomputer',
    shortLabel: 'BleepingComputer',
    sourceName: 'BleepingComputer Security News',
    city: { es: 'Nueva York, NY', en: 'New York, NY' },
    coordinates: [40.7128, -74.006],
    focusAngles: { phi: 1.18, theta: 0.31 },
    category: 'CYBER_THREAT',
    defaultMethod: 'RSS',
    role: {
      es: 'Incidentes activos de ransomware, brechas corporativas y campañas 0-day confirmadas.',
      en: 'Active ransomware incidents, enterprise breaches, and confirmed 0-day campaigns.',
    },
  },
]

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
        'Arquitectura desacoplada en 3 capas (APIs REST, RSS tolerante a XML corrupto y Scraper HTML con cascada de 3 niveles).',
      recruiterAngle:
        'Si cambia el DOM de una web, degrada de selectores CSS → JSON-LD/OpenGraph → caché previa válida (Stale-While-Revalidate) y abre circuito 12h tras 3 fallos.',
      controls: ['3-Tier Scraper Fallback', 'Fault Isolation', '12h Circuit Breaker', 'Transition Webhooks'],
    },
    {
      id: 'sanitization-curation',
      step: '03',
      title: 'Sanitización Zero-Trust y Curación',
      badge: 'Data · Anti-XSS',
      summary:
        'Limpieza total de HTML con motor Rust (`nh3`), deduplicación determinista SHA-256 y balanceo de diversidad entre fuentes.',
      recruiterAngle:
        'Todo payload externo se trata como hostil: elimina 100 % de etiquetas HTML, degrada ruido editorial repetitivo de CVEs y valida round-trip con Pydantic v2 antes de publicar.',
      controls: ['Rust nh3 HTML Strip', 'SHA-256 Canonical ID', 'Anti-Noise Quota', 'Pydantic v2 Contracts'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Bucket privado en Cloudflare R2 servido desde el Edge con WAF allowlist, caché agresiva y validación Zod en cliente.',
      recruiterAngle:
        'Absorbe picos de tráfico o floods con CF-Cache-Status: HIT e ignorando query-strings aleatorios, sin exponer base de datos ni gastar cómputo serverless.',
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
        'Decoupled 3-layer ingestion engine (structured REST APIs, fault-tolerant RSS, and 3-tier fallback HTML scraper).',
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
        '100% HTML stripping via Rust `nh3`, deterministic SHA-256 URL deduplication, and multi-source signal balancing.',
      recruiterAngle:
        'Treats every upstream feed as untrusted input: strips all HTML tags, demotes repetitive CVE editorial noise, and enforces round-trip Pydantic v2 validation.',
      controls: ['Rust nh3 HTML Strip', 'SHA-256 Canonical ID', 'Anti-Noise Quota', 'Pydantic v2 Contracts'],
    },
    {
      id: 'edge-lakehouse',
      step: '04',
      title: 'Static Edge Lakehouse ($0 / Anti-DDoS)',
      badge: 'Cloudflare R2 · UI',
      summary:
        'Private Cloudflare R2 bucket fronted by WAF route allowlists, Edge caching, and client-side Zod schema parsing.',
      recruiterAngle:
        'Absorbs traffic spikes and floods at the Edge (`CF-Cache-Status: HIT` with query-string stripping), exposing zero database or serverless attack surface.',
      controls: ['Cloudflare R2 + WAF', 'Anti-Cache-Busting', 'Strict CSP (No eval)', 'Runtime Zod Parsing'],
    },
  ],
}

export const CATEGORY_META: Record<
  string,
  {
    label: { es: string; en: string }
    explainer: { es: string; en: string }
    badgeClass: string
    dotClass: string
  }
> = {
  AI_MODELS: {
    label: { es: 'Modelos IA', en: 'AI Models' },
    explainer: {
      es: 'Lanzamientos oficiales e investigación de modelos frontera (OpenAI, Anthropic, Google DeepMind).',
      en: 'Official releases and research from frontier AI labs (OpenAI, Anthropic, Google DeepMind).',
    },
    badgeClass:
      'border-violet-500/30 bg-violet-500/10 text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
    dotClass: 'bg-violet-500 dark:bg-violet-400',
  },
  DEV_TOOLS: {
    label: { es: 'Herramientas Dev', en: 'Dev Tools' },
    explainer: {
      es: 'Nuevas versiones de SDKs y agentes de ingeniería (Claude Code, Anthropic SDK, OpenAI SDK) vía API oficial.',
      en: 'New SDK and AI engineering tool releases (Claude Code, Anthropic SDK, OpenAI SDK) via official APIs.',
    },
    badgeClass:
      'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
  },
  CYBER_THREAT: {
    label: { es: 'Ciberamenazas', en: 'Cyber Threats' },
    explainer: {
      es: 'Brechas de seguridad reales, campañas activas de ransomware e incidentes en infraestructura crítica.',
      en: 'Real-world security breaches, active ransomware campaigns, and critical infrastructure incidents.',
    },
    badgeClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  VULNERABILITY: {
    label: { es: 'Vulnerabilidades', en: 'Vulnerabilities' },
    explainer: {
      es: 'CVEs explotados activamente confirmados por CISA KEV y parches oficiales de seguridad (Microsoft MSRC).',
      en: 'Actively exploited CVEs confirmed by CISA KEV and official vendor advisories (Microsoft MSRC).',
    },
    badgeClass:
      'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300',
    dotClass: 'bg-rose-500 dark:bg-rose-400',
  },
  SPACE_TECH: {
    label: { es: 'Aeroespacial', en: 'Space Tech' },
    explainer: {
      es: 'Hitos técnicos de sistemas espaciales, telemetría orbital y computación embarcada.',
      en: 'Technical milestones in space systems, orbital telemetry, and flight software.',
    },
    badgeClass:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
}

export const METHOD_META: Record<
  RadarIngestionMethod,
  {
    label: { es: string; en: string }
    explainer: { es: string; en: string }
  }
> = {
  API: {
    label: { es: 'API REST', en: 'REST API' },
    explainer: {
      es: 'Ingesta estructurada directa desde endpoints JSON oficiales (CISA KEV y GitHub Releases).',
      en: 'Direct structured ingestion from official JSON endpoints (CISA KEV and GitHub Releases).',
    },
  },
  RSS: {
    label: { es: 'Feed RSS/Atom', en: 'RSS/Atom Feed' },
    explainer: {
      es: 'Sindicación XML tolerante a fallos con filtro automático de ruido editorial y sanitización HTML.',
      en: 'Fault-tolerant XML syndication with automated editorial noise filtering and HTML sanitization.',
    },
  },
  SCRAPER: {
    label: { es: 'Scraper Resiliente', en: 'Resilient Scraper' },
    explainer: {
      es: 'Extracción HTML controlada con cascada de 3 niveles (CSS → JSON-LD/OpenGraph → caché previa válida).',
      en: 'Controlled HTML extraction with 3-tier fallback cascade (CSS → JSON-LD/OpenGraph → valid stale cache).',
    },
  },
}

export const SEVERITY_META: Record<
  RadarSeverity,
  {
    label: { es: string; en: string }
    explainer: { es: string; en: string }
    badgeClass: string
    dotClass: string
  }
> = {
  CRITICAL: {
    label: { es: 'Crítica', en: 'Critical' },
    explainer: {
      es: 'Explotación activa confirmada (0-day / CISA KEV) o ejecución remota de código que requiere acción inmediata.',
      en: 'Confirmed active exploitation (0-day / CISA KEV) or remote code execution requiring immediate action.',
    },
    badgeClass:
      'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:border-rose-400/40 dark:bg-rose-400/15 dark:text-rose-300',
    dotClass: 'bg-rose-500 dark:bg-rose-400',
  },
  HIGH: {
    label: { es: 'Alta', en: 'High' },
    explainer: {
      es: 'Brechas de seguridad relevantes, ransomware confirmado o vulnerabilidades de alto impacto.',
      en: 'Significant security breaches, confirmed ransomware incidents, or high-impact vulnerabilities.',
    },
    badgeClass:
      'border-amber-500/40 bg-amber-500/12 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  MEDIUM: {
    label: { es: 'Media', en: 'Medium' },
    explainer: {
      es: 'Avisos técnicos moderados o actualizaciones preventivas de seguridad.',
      en: 'Moderate technical advisories or preventive security updates.',
    },
    badgeClass:
      'border-sky-500/35 bg-sky-500/10 text-sky-800 dark:border-sky-400/35 dark:bg-sky-400/10 dark:text-sky-300',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
  },
  LOW: {
    label: { es: 'Baja', en: 'Low' },
    explainer: {
      es: 'Cambios menores de impacto limitado.',
      en: 'Minor advisories with limited operational impact.',
    },
    badgeClass: 'border-line bg-surface text-muted-foreground',
    dotClass: 'bg-muted-foreground',
  },
  INFO: {
    label: { es: 'Novedad / Info', en: 'Release / Info' },
    explainer: {
      es: 'Lanzamientos de modelos de IA, nuevas versiones de SDKs, artículos de ingeniería y notas informativas.',
      en: 'AI model launches, new SDK versions, engineering articles, and informational updates.',
    },
    badgeClass: 'border-line bg-surface text-muted-foreground',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
}

export const PULSE_COPY = {
  es: {
    backToPortfolio: 'Portfolio',
    appTitle: 'pulse',
    heroBadge: 'Telemetría y señales verificadas · Cada 6h',
    heroTitle: 'Pulso técnico de IA, Dev Tools y Ciberseguridad',
    heroSubtitle:
      'Monitor automatizado sin ruido: recopila lanzamientos oficiales de laboratorios de IA, SDKs de ingeniería y alertas reales de explotación (CISA KEV) mediante un pipeline seguro en Python + Cloudflare R2.',
    tabSignals: 'Señales en vivo',
    tabNetwork: 'Red Global 3D & Arquitectura',
    statsSourcesOk: (ok: number, total: number) => `${ok}/${total} fuentes activas`,
    statsLastSync: 'Última ingesta',
    statsEdge: 'Cloudflare R2 Edge · $0 SSR',
    highlightsTitle: 'Lo relevante ahora',
    highlightsSubtitle: 'Selección balanceada por impacto y diversidad de fuentes',
    explorerTitle: 'Explorador de señales',
    searchPlaceholder: 'Filtrar por modelo, CVE, herramienta o fuente (ej. Claude, CISA, OpenAI)...',
    searchAria: 'Buscar señales técnicas',
    filterCategory: 'Tema',
    filterSeverity: 'Impacto',
    filterMethod: 'Extracción',
    allFem: 'Todas',
    allMasc: 'Todos',
    clearFilters: 'Restablecer filtros',
    defaultExplainer:
      'Selecciona cualquier tema, nivel de impacto o método de extracción para entender qué captura y filtrar la línea temporal al instante.',
    showingCount: (visible: number, total: number) =>
      `Mostrando ${visible} de ${total} ${total === 1 ? 'señal' : 'señales'}`,
    dayCount: (count: number) => `${count} ${count === 1 ? 'señal' : 'señales'}`,
    readSource: 'Leer fuente oficial',
    loadingFeed: 'Sincronizando señales verificadas desde el Edge...',
    errorFeed: 'No se pudo conectar con data.carlosdiaz.pro en este momento.',
    retry: 'Reintentar',
    emptyFiltered: 'Ninguna señal coincide con tu búsqueda o filtros actuales.',
    archiveSectionTitle: 'Histórico mensual en Cloudflare R2',
    archiveSectionHint: 'Particionado por mes y cargado bajo demanda sin penalizar la carga inicial.',
    loadMonth: (label: string, count: number) => `Cargar ${label} (${count})`,
    monthLoaded: (label: string) => `${label} cargado`,
    loadingMonth: 'Cargando histórico...',
    // Network & Globe view
    globeTitle: 'Topología global de fuentes → Edge europeo',
    globeSubtitle:
      'Arrastra el planeta o toca cualquier nodo para inspeccionar su latencia real, método de extracción y últimas señales ingeridas hacia data.carlosdiaz.pro.',
    view3d: 'Globo 3D',
    view2d: 'Mapa 2D',
    edgeHubBadge: 'Destino Edge · WEUR',
    edgeHubRole:
      'Almacenamiento privado S3-compatible en Cloudflare R2 protegido con WAF allowlist, anti-cache-busting y caché en el Edge.',
    selectNodePrompt: 'Nodos de ingesta activos',
    latencyLabel: 'Latencia HTTP',
    statusLabel: 'Estado actual',
    methodLabel: 'Capa de ingesta',
    itemsCapturedLabel: 'Señales en ventana',
    fallbackLabel: 'Nivel cascada',
    latestFromNode: 'Últimas señales capturadas desde este nodo',
    noRecentFromNode: 'Sin señales recientes de esta fuente en la ventana actual.',
    archTitle: 'Ingeniería por dentro: Seguridad y Resiliencia',
    archSubtitle:
      'Cómo está construido el worker en Python 3.12 y el perímetro Edge para operar a coste $0 resistiendo fallos de red, cambios de HTML, XSS, SSRF y DDoS.',
    archWhyItMatters: 'Clave de ingeniería',
    repoLinkLabel: 'Ver código de intel-radar-worker',
    // Project card on Home (/)
    projectCardTitle: 'CD / pulse · Monitor en vivo de IA, Dev y Ciberseguridad',
    projectCardBadge: 'En vivo · R2 Edge',
    projectCardPitch:
      'Pipeline seguro en Python 3.12 + Cloudflare R2 que ingiere, sanitiza y cura señales de laboratorios de IA, SDKs y alertas 0-day de CISA, con visualización interactiva de red 3D.',
    projectCardOpenFeed: 'Abrir monitor en vivo',
    projectCardOpenGlobe: 'Ver red global 3D',
    projectCardLiveSignal: 'Última señal verificada',
    statusNames: {
      OK: 'Operativo',
      DEGRADED: 'Degradado (caché)',
      FAILED: 'Circuito abierto',
    } as Record<RadarHealthStatus, string>,
  },
  en: {
    backToPortfolio: 'Portfolio',
    appTitle: 'pulse',
    heroBadge: 'Verified telemetry & signals · Every 6h',
    heroTitle: 'Live AI, Dev Tools & Cybersecurity Pulse',
    heroSubtitle:
      'Noise-free automated monitor: curates official AI lab releases, engineering SDK updates, and confirmed active-exploitation alerts (CISA KEV) via a hardened Python + Cloudflare R2 pipeline.',
    tabSignals: 'Live Signals',
    tabNetwork: '3D Global Network & Architecture',
    statsSourcesOk: (ok: number, total: number) => `${ok}/${total} sources healthy`,
    statsLastSync: 'Last sync',
    statsEdge: 'Cloudflare R2 Edge · $0 SSR',
    highlightsTitle: 'What matters right now',
    highlightsSubtitle: 'Balanced selection ranked by severity and source diversity',
    explorerTitle: 'Signal explorer',
    searchPlaceholder: 'Filter by model, CVE, tool, or source (e.g. Claude, CISA, OpenAI)...',
    searchAria: 'Search technical signals',
    filterCategory: 'Topic',
    filterSeverity: 'Impact',
    filterMethod: 'Ingestion',
    allFem: 'All',
    allMasc: 'All',
    clearFilters: 'Reset filters',
    defaultExplainer:
      'Select any topic, impact level, or ingestion method to see what it captures and filter the timeline instantly.',
    showingCount: (visible: number, total: number) =>
      `Showing ${visible} of ${total} ${total === 1 ? 'signal' : 'signals'}`,
    dayCount: (count: number) => `${count} ${count === 1 ? 'signal' : 'signals'}`,
    readSource: 'Read official source',
    loadingFeed: 'Syncing verified signals from the Edge...',
    errorFeed: 'Unable to reach data.carlosdiaz.pro right now.',
    retry: 'Retry',
    emptyFiltered: 'No signals match your current search or active filters.',
    archiveSectionTitle: 'Monthly archives on Cloudflare R2',
    archiveSectionHint: 'Partitioned by month and lazy-loaded on demand with zero initial payload penalty.',
    loadMonth: (label: string, count: number) => `Load ${label} (${count})`,
    monthLoaded: (label: string) => `${label} loaded`,
    loadingMonth: 'Loading archive...',
    // Network & Globe view
    globeTitle: 'Global source topology → European Edge',
    globeSubtitle:
      'Drag the planet or tap any node to inspect its live HTTP latency, extraction tier, and latest signals streaming into data.carlosdiaz.pro.',
    view3d: '3D Globe',
    view2d: '2D Map',
    edgeHubBadge: 'Edge Destination · WEUR',
    edgeHubRole:
      'Private S3-compatible Cloudflare R2 bucket fronted by WAF route allowlists, query-string stripping, and Edge caching.',
    selectNodePrompt: 'Active ingestion nodes',
    latencyLabel: 'HTTP Latency',
    statusLabel: 'Current health',
    methodLabel: 'Ingestion tier',
    itemsCapturedLabel: 'Signals in window',
    fallbackLabel: 'Fallback tier',
    latestFromNode: 'Latest signals captured from this node',
    noRecentFromNode: 'No recent signals from this source in the current window.',
    archTitle: 'Under the Hood: Security & Resilience Engineering',
    archSubtitle:
      'How the Python 3.12 worker and Edge perimeter are engineered to run at $0 cost while resisting network failures, DOM drift, XSS, SSRF, and DDoS floods.',
    archWhyItMatters: 'Engineering takeaway',
    repoLinkLabel: 'View intel-radar-worker source',
    // Project card on Home (/)
    projectCardTitle: 'CD / pulse · Live AI, Dev & Cybersecurity Monitor',
    projectCardBadge: 'Live · R2 Edge',
    projectCardPitch:
      'Hardened Python 3.12 + Cloudflare R2 pipeline ingesting, sanitizing, and curating frontier AI releases, SDK updates, and CISA 0-day alerts with interactive 3D network telemetry.',
    projectCardOpenFeed: 'Open live monitor',
    projectCardOpenGlobe: 'Explore 3D network',
    projectCardLiveSignal: 'Latest verified signal',
    statusNames: {
      OK: 'Healthy',
      DEGRADED: 'Degraded (cached)',
      FAILED: 'Circuit open',
    } as Record<RadarHealthStatus, string>,
  },
}

export function getCategoryLabel(category: string, lang: Language): string {
  return CATEGORY_META[category]?.label[lang] ?? category.replace(/_/g, ' ')
}

export function getCategoryBadgeClass(category: string): string {
  return CATEGORY_META[category]?.badgeClass ?? 'border-line bg-surface text-muted-foreground'
}

export function formatPulseSync(iso: string, lang: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatPulseTime(iso: string, lang: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatPulseDay(dayKey: string, lang: Language): string {
  const date = new Date(`${dayKey}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return dayKey
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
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
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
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
