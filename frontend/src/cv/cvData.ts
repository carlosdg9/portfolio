import type { Language } from '../lib/language'

export type CvIconName =
  | 'cloud'
  | 'shield'
  | 'bolt'
  | 'database'
  | 'layers'
  | 'terminal'
  | 'cpu'
  | 'lock'
  | 'check'
  | 'briefcase'
  | 'graduation'
  | 'globe'
  | 'compass'
  | 'spark'

export type CvAccent = 'sky' | 'emerald' | 'amber' | 'violet'

export function accentTextClass(accent: CvAccent): string {
  switch (accent) {
    case 'sky':
      return 'text-sky-500 dark:text-sky-400'
    case 'emerald':
      return 'text-success'
    case 'amber':
      return 'text-amber-500 dark:text-amber-400'
    case 'violet':
      return 'text-violet-500 dark:text-violet-400'
  }
}

export interface CvStatWidget {
  icon: CvIconName
  accent: 'sky' | 'emerald' | 'amber' | 'violet'
  value: string
  label: string
}

export interface CvFocusModule {
  id: string
  icon: CvIconName
  accent: 'sky' | 'emerald' | 'amber' | 'violet'
  title: string
  short: string
  detail: string
  tags: string[]
}

export interface CvSheetDossier {
  eyebrow: string
  title: string
  subtitle: string
  period: string
  summary: string
  highlights: { label: string; text: string }[]
  tags: string[]
  links?: { label: string; href: string }[]
}

export interface CvPipelineStep {
  id: string
  step: string
  icon: CvIconName
  accent: 'emerald' | 'sky' | 'amber' | 'violet'
  label: string
  short: string
  detail: string
  tech: string[]
}

export interface CvStackTab {
  id: 'production' | 'dev' | 'security'
  icon: CvIconName
  label: string
  caption: string
  items: { name: string; context: string; level?: string }[]
}

export interface CvEarlierRole {
  role: string
  company: string
  period: string
  short: string
}

export interface CvCredential {
  title: string
  org: string
  period: string
  meta?: string
  active?: boolean
}

export interface CvInteractiveContent {
  backToPortfolio: string
  availableBadge: string
  roleHeadline: string
  location: string
  oneLiner: string
  copyEmail: string
  copiedEmail: string
  stats: CvStatWidget[]
  hints: {
    openDossier: string
    closeSheet: string
    earlierToggle: string
  }
  sections: {
    experience: string
    projects: string
    stack: string
    credentials: string
    languages: string
    nextStep: string
  }
  digitel: {
    role: string
    company: string
    subCompany: string
    period: string
    progression: string
    shortPitch: string
    modules: CvFocusModule[]
    dossier: CvSheetDossier
  }
  earlierRoles: CvEarlierRole[]
  sovereign: {
    title: string
    status: string
    period: string
    pitch: string
    steps: CvPipelineStep[]
    dossier: CvSheetDossier
  }
  ecosystem: {
    title: string
    status: string
    period: string
    pitch: string
    tags: string[]
    links: { label: string; href: string }[]
    dossier: CvSheetDossier
  }
  stackTabs: CvStackTab[]
  academic: CvCredential[]
  training: CvCredential[]
  languages: { name: string; level: string; percent: number }[]
  goal: {
    title: string
    text: string
    tags: string[]
  }
}

export const CV_INTERACTIVE: Record<'es' | 'en', CvInteractiveContent> = {
  es: {
    backToPortfolio: 'carlosdiaz.pro',
    availableBadge: 'Disponible',
    roleHeadline: 'Application Support · Cloud & Desarrollo',
    location: 'Valladolid, España',
    oneLiner: 'Trabajo operando servicios cloud en producción bajo SLA mientras desarrollo proyectos full-stack y aplico buenas prácticas de seguridad e IA.',
    copyEmail: 'Copiar',
    copiedEmail: 'Copiado',
    stats: [
      { icon: 'cloud', accent: 'sky', value: '2+ años', label: 'Cloud en producción (SLA)' },
      { icon: 'layers', accent: 'violet', value: 'Full-Stack & IA', label: 'Web · APIs · Sovereign AI' },
      { icon: 'shield', accent: 'emerald', value: 'Seguridad', label: '250 h Nebrija · CyberOps' },
    ],
    hints: {
      openDossier: 'Ver detalle',
      closeSheet: 'Cerrar',
      earlierToggle: 'Trayectoria previa (2018 - 2021)',
    },
    sections: {
      experience: 'Experiencia',
      projects: 'Proyectos en Construcción',
      stack: 'Stack Interactivo',
      credentials: 'Formación y Certificaciones',
      languages: 'Idiomas',
      nextStep: 'Enfoque actual',
    },
    digitel: {
      role: 'Application Support Engineer',
      company: 'DIGITELTS by Madison',
      subCompany: 'Digitel on Trusted Services · Valladolid',
      period: '05/2024 - Actualidad',
      progression: 'Prácticas → Indefinido (11/2024)',
      shortPitch: 'Operación cloud AWS, seguridad perimetral, automatización Python y soporte N1-N2 en entorno regulado.',
      modules: [
        {
          id: 'aws',
          icon: 'cloud',
          accent: 'sky',
          title: 'AWS & Microservicios',
          short: 'EC2, Lambda, ECS/Fargate, S3',
          detail:
            'Administración y soporte en producción de microservicios REST desplegados en EC2, Lambda, ECS/Fargate, App Runner, API Gateway y S3.',
          tags: ['EC2', 'Lambda', 'ECS/Fargate', 'App Runner', 'API Gateway', 'S3'],
        },
        {
          id: 'secobs',
          icon: 'shield',
          accent: 'emerald',
          title: 'Seguridad & Observabilidad',
          short: 'WAF, ALB, CloudWatch, Grafana',
          detail:
            'Operación de WAF, ALB y Security Groups; trazabilidad HTTP/REST en CloudWatch (Logs Insights) y alertas automatizadas en Grafana.',
          tags: ['WAF', 'ALB', 'Security Groups', 'CloudWatch', 'Grafana'],
        },
        {
          id: 'code',
          icon: 'bolt',
          accent: 'amber',
          title: 'Python & Bases de Datos',
          short: 'Automatización, MySQL, PostgreSQL',
          detail:
            'Scripts y casos de uso en Python (soporte básico PHP) para reducir tiempos de resolución; consultas complejas y stored procedures en MySQL y PostgreSQL.',
          tags: ['Python', 'MySQL', 'PostgreSQL', 'DBeaver', 'PHP (básico)'],
        },
        {
          id: 'ops',
          icon: 'check',
          accent: 'violet',
          title: 'SLA & Entorno Regulado',
          short: 'JIRA N1-N2, Vídeo-ID, M365',
          detail:
            'Gestión bajo SLA en JIRA Scrum/JSM, Git/Bitbucket y Postman; verificación normativa de vídeo-identificación, informes técnicos y M365.',
          tags: ['JIRA Scrum/JSM', 'Git/Bitbucket', 'Postman', 'Vídeo-ID', 'M365'],
        },
      ],
      dossier: {
        eyebrow: 'Experiencia en Producción',
        title: 'Application Support Engineer',
        subtitle: 'DIGITELTS by Madison (Digitel on Trusted Services) · Valladolid',
        period: '05/2024 - Actualidad · Prácticas → Indefinido (11/2024)',
        summary:
          'Soporte técnico avanzado, operación en nube AWS y fiabilidad de servicios B2B regulados de confianza digital bajo acuerdos SLA.',
        highlights: [
          {
            label: 'Infraestructura AWS',
            text: 'Administración y soporte de EC2, Lambda, ECS/Fargate, App Runner, API Gateway y S3 sobre microservicios REST.',
          },
          {
            label: 'Defensa y trazabilidad',
            text: 'Monitorización de anomalías HTTP/API, operación de WAF, ALB y Security Groups, y diagnóstico con CloudWatch (Logs Insights, Metrics).',
          },
          {
            label: 'Alertado en Grafana',
            text: 'Definición de alertas y automatización de monitorización por umbrales de volumen e incidencias de base de datos.',
          },
          {
            label: 'Python y SQL',
            text: 'Automatizaciones en Python (y soporte básico PHP) para bajar tiempos N1-N2; consultas optimizadas y stored procedures en MySQL/PostgreSQL (DBeaver).',
          },
          {
            label: 'Operación y normativa',
            text: 'JIRA Scrum/JSM, Git/Bitbucket, Postman, administración M365/SharePoint y verificación regulada de procesos de vídeo-identificación.',
          },
        ],
        tags: ['AWS', 'WAF/ALB', 'CloudWatch', 'Grafana', 'Python', 'MySQL', 'PostgreSQL', 'JIRA', 'Git'],
      },
    },
    earlierRoles: [
      {
        role: 'Agente Telefónico (Reactivación Bancaria)',
        company: 'Madison MK · Valladolid',
        period: '2021',
        short: 'Gestión de productos financieros (Cetelem, Xfera Consumer Finance, Cajamar Consumo).',
      },
      {
        role: 'Prácticas: Asistente de Calidad (SPC)',
        company: 'Creditex · Trujillo, Perú',
        period: '2018',
        short: 'Control estadístico de procesos, documentación de calidad y calibración de laboratorio.',
      },
    ],
    sovereign: {
      title: 'Sovereign AI',
      status: 'En desarrollo',
      period: '2026 - Actualidad',
      pitch: 'Middleware multi-tenant RGPD-by-design para automatizar documentos sin fugas de PII ni alucinaciones fiscales.',
      steps: [
        {
          id: 'shield',
          step: '01',
          icon: 'shield',
          accent: 'emerald',
          label: 'Escudo PII',
          short: 'Presidio ES + DNI/IBAN',
          detail:
            'Filtro híbrido fail-closed que enmascara DNI, NIE, IBAN y nombres en memoria antes de que el texto toque el LLM o la base de datos.',
          tech: ['Microsoft Presidio ES', 'Reglas deterministas', 'Round-trip en memoria'],
        },
        {
          id: 'graph',
          step: '02',
          icon: 'spark',
          accent: 'sky',
          label: 'LangGraph',
          short: 'Extracción JSON',
          detail:
            'Orquestación de 4 nodos con Structured Outputs en Pydantic, autorreparación y LLMs intercambiables (Ollama local o APIs UE con Zero Data Retention).',
          tech: ['LangGraph', 'FastAPI', 'Pydantic', 'Ollama / EU API'],
        },
        {
          id: 'mcp',
          step: '03',
          icon: 'cpu',
          accent: 'amber',
          label: 'MCP Fiscal',
          short: 'Cálculo determinista',
          detail:
            'La IA nunca calcula impuestos: herramientas MCP en Python puro (Decimal) validan NIF/CIF y calculan IVA e IRPF al céntimo.',
          tech: ['MCP Server', 'Python Decimal', 'Validador NIF/CIF'],
        },
        {
          id: 'trust',
          step: '04',
          icon: 'lock',
          accent: 'violet',
          label: 'HITL + RLS',
          short: 'Zero-Trust & Rust Edge',
          detail:
            'Cola humana (Art. 22 RGPD), aislamiento PostgreSQL 16 RLS + pgvector, auth Argon2id/Ed25519/TOTP, auditoría inmutable y agente on-premise read-only en Rust.',
          tech: ['PostgreSQL RLS', 'pgvector', 'Argon2id + Ed25519', 'React 19', 'Rust Edge'],
        },
      ],
      dossier: {
        eyebrow: 'Proyecto Principal de Ingeniería',
        title: 'Sovereign AI: Núcleo Multi-Tenant RGPD-by-design',
        subtitle: 'Arquitectura 80/20: Core Python/FastAPI · Consola React 19 · Edge Agent Rust',
        period: '2026 - En desarrollo activo',
        summary:
          'Sistema diseñado para que empresas y asesorías automaticen facturas y documentos con IA sin exponer datos personales, separando lectura semántica (LLM) de cálculo determinista y seguridad.',
        highlights: [
          {
            label: 'sovereign-ai-core (Backend)',
            text: 'FastAPI async, LangGraph, Microsoft Presidio ES (fail-closed), servidor MCP fiscal en Python Decimal y PostgreSQL 16 con Row-Level Security y pgvector.',
          },
          {
            label: 'Seguridad Zero-Trust',
            text: 'Argon2id, JWT Ed25519, cookies HttpOnly + CSRF, Refresh Token Rotation, MFA TOTP, RBAC con Segregación de Funciones (SoD), audit log append-only y Derecho al Olvido (Art. 17).',
          },
          {
            label: 'sovereign-console (Frontend)',
            text: 'Consola bilingüe ES/EN en React 19, TypeScript, TanStack Router/Query y shadcn/ui para orquestación, cola HITL, bóveda documental y auditoría.',
          },
          {
            label: 'sovereign-edge-agent (Rust)',
            text: 'Binario ligero on-premise con cortafuegos SQL read-only para consultar ERPs locales sin abrir puertos a Internet.',
          },
        ],
        tags: ['Python', 'FastAPI', 'LangGraph', 'MCP', 'Presidio', 'PostgreSQL RLS', 'React 19', 'Rust'],
      },
    },
    ecosystem: {
      title: 'carlosdiaz.pro & CD / learn',
      status: 'Activo',
      period: '2025 - Actualidad',
      pitch: 'Laboratorio práctico full-stack y base pública bilingüe donde documento arquitectura, despliegues y problemas reales.',
      tags: ['React 19', 'TypeScript', 'FastAPI', 'Docker', 'Nginx / TLS', 'Astro / Starlight'],
      links: [
        { label: 'carlosdiaz.pro', href: 'https://carlosdiaz.pro' },
        { label: 'learn.carlosdiaz.pro', href: 'https://learn.carlosdiaz.pro/' },
      ],
      dossier: {
        eyebrow: 'Ecosistema Propio',
        title: 'carlosdiaz.pro & CD / learn',
        subtitle: 'Full-Stack Lab · Learning in Public (ES/EN)',
        period: '2025 - Actualidad',
        summary:
          'Entorno vivo para practicar de principio a fin frontend, APIs REST, bases de datos, contenedores Docker, despliegue con Nginx/TLS y documentación técnica abierta.',
        highlights: [
          {
            label: 'Portfolio Full-Stack',
            text: 'SPA en React 19 + TypeScript + Tailwind CSS 4 + Framer Motion conectada a arquitectura backend desacoplada en FastAPI, MySQL y Docker.',
          },
          {
            label: 'CD / learn',
            text: 'Hub público bilingüe construido con Astro, Starlight y Pagefind donde documento redes, DNS/TLS, buenas prácticas de seguridad y resolución de incidencias reales.',
          },
        ],
        tags: ['React 19', 'TypeScript', 'FastAPI', 'MySQL', 'Docker', 'Nginx/TLS', 'Astro', 'Vercel'],
        links: [
          { label: 'Visitar learn.carlosdiaz.pro', href: 'https://learn.carlosdiaz.pro/' },
          { label: 'GitHub @carlosdg9', href: 'https://github.com/carlosdg9' },
        ],
      },
    },
    stackTabs: [
      {
        id: 'production',
        icon: 'cloud',
        label: 'Producción',
        caption: 'Herramientas que opero a diario en entornos reales bajo SLA',
        items: [
          { name: 'AWS', context: 'EC2 · Lambda · ECS/Fargate · S3 · App Runner · API GW', level: 'Diario' },
          { name: 'WAF · ALB · SG', context: 'Seguridad perimetral y tráfico', level: 'Diario' },
          { name: 'CloudWatch & Grafana', context: 'Logs Insights, métricas y alertas', level: 'Diario' },
          { name: 'Python & SQL', context: 'Automatización, consultas y procedimientos', level: 'Diario' },
          { name: 'MySQL & PostgreSQL', context: 'Trazabilidad y administración (DBeaver)', level: 'Intermedio' },
          { name: 'Git & Operación', context: 'Bitbucket, JIRA Scrum/JSM, Postman, despliegues', level: 'Diario' },
        ],
      },
      {
        id: 'dev',
        icon: 'terminal',
        label: 'Dev & IA',
        caption: 'Stack que aplico construyendo Sovereign AI y mi ecosistema web',
        items: [
          { name: 'FastAPI', context: 'APIs REST async, Pydantic, SQLAlchemy', level: 'Proyectos' },
          { name: 'React 19 & TypeScript', context: 'SPAs modernas, Tailwind, Framer Motion', level: 'Proyectos' },
          { name: 'LangGraph & MCP', context: 'Orquestación agéntica y herramientas deterministas', level: 'Proyectos' },
          { name: 'PostgreSQL RLS + pgvector', context: 'Aislamiento multi-tenant y vectores', level: 'Proyectos' },
          { name: 'Docker & Nginx', context: 'Contenerización, reverse proxy y TLS', level: 'Proyectos' },
          { name: 'Rust & PHP', context: 'Edge connector read-only / soporte puntual', level: 'Básico / Aplicado' },
        ],
      },
      {
        id: 'security',
        icon: 'shield',
        label: 'Seguridad & Datos',
        caption: 'Formación activa en buenas prácticas de seguridad, privacidad y reporting',
        items: [
          { name: 'Buenas prácticas de seguridad', context: 'Diseño defensivo, control de accesos y prevención en servicios web e IA', level: 'Enfoque' },
          { name: 'RGPD-by-design', context: 'Presidio PII, auditoría inmutable, Zero-Trust', level: 'Proyectos' },
          { name: 'CyberOps (Cisco)', context: 'Operaciones de seguridad · examen 200-201', level: 'En curso' },
          { name: 'Ciberseguridad Nebrija', context: '250 h · 10 ECTS certificados', level: 'Certificado' },
          { name: 'Microsoft 365 & Power BI', context: 'SharePoint, permisos y cuadros de mando', level: 'Aplicado' },
        ],
      },
    ],
    academic: [
      {
        title: 'Grado en Ingeniería Informática',
        org: 'Universitat Oberta de Catalunya (UOC)',
        period: '10/2026',
        meta: 'En curso',
        active: true,
      },
      { title: 'T.S. Desarrollo de Aplicaciones Multiplataforma (DAM)', org: 'Universae · Valladolid', period: '2026' },
      { title: 'Ingeniería Industrial', org: 'Universidad Privada del Norte · Perú', period: '2014 - 2018' },
    ],
    training: [
      { title: 'CyberOps Associate (200-201)', org: 'Cisco Networking Academy', period: '2026', meta: 'En curso', active: true },
      { title: 'English for IT 1', org: 'Cisco Networking Academy', period: '2026', meta: 'En curso', active: true },
      { title: 'Ciberseguridad', org: 'Universidad de Nebrija', period: '2024', meta: '250 h · 10 ECTS' },
      { title: 'Programación en Python', org: 'PUE DATA · Valladolid', period: '2023', meta: '150 h' },
      { title: 'Power BI', org: 'GDC SLU', period: '2025', meta: '16 h' },
    ],
    languages: [
      { name: 'Español', level: 'Nativo', percent: 100 },
      { name: 'Inglés', level: 'Intermedio · English for IT', percent: 68 },
    ],
    goal: {
      title: 'Siguiente paso',
      text: 'Seguir creciendo hacia desarrollo full-stack, cloud y soluciones seguras con IA, combinando experiencia en producción con proyectos demostrables.',
      tags: ['Full-Stack', 'Cloud & DevOps', 'Buenas prácticas en seguridad'],
    },
  },
  en: {
    backToPortfolio: 'carlosdiaz.pro',
    availableBadge: 'Available',
    roleHeadline: 'Application Support · Cloud & Development',
    location: 'Valladolid, Spain',
    oneLiner: 'I operate cloud services in production under SLA while building full-stack projects with practical AI and security best practices.',
    copyEmail: 'Copy',
    copiedEmail: 'Copied',
    stats: [
      { icon: 'cloud', accent: 'sky', value: '2+ yrs', label: 'Production Cloud (SLA)' },
      { icon: 'layers', accent: 'violet', value: 'Full-Stack & AI', label: 'Web · APIs · Sovereign AI' },
      { icon: 'shield', accent: 'emerald', value: 'Security', label: '250h Cert · CyberOps' },
    ],
    hints: {
      openDossier: 'Full details',
      closeSheet: 'Close',
      earlierToggle: 'Earlier experience (2018 - 2021)',
    },
    sections: {
      experience: 'Experience',
      projects: 'Active Engineering Projects',
      stack: 'Interactive Stack',
      credentials: 'Education & Certifications',
      languages: 'Languages',
      nextStep: 'Current Focus',
    },
    digitel: {
      role: 'Application Support Engineer',
      company: 'DIGITELTS by Madison',
      subCompany: 'Digitel on Trusted Services · Valladolid',
      period: '05/2024 - Present',
      progression: 'Intern → Permanent (11/2024)',
      shortPitch: 'Production AWS operations, edge security, Python automation, and N1-N2 support in a regulated B2B environment.',
      modules: [
        {
          id: 'aws',
          icon: 'cloud',
          accent: 'sky',
          title: 'AWS & Microservices',
          short: 'EC2, Lambda, ECS/Fargate, S3',
          detail:
            'Production administration and support of REST microservices running on EC2, Lambda, ECS/Fargate, App Runner, API Gateway, and S3.',
          tags: ['EC2', 'Lambda', 'ECS/Fargate', 'App Runner', 'API Gateway', 'S3'],
        },
        {
          id: 'secobs',
          icon: 'shield',
          accent: 'emerald',
          title: 'Security & Observability',
          short: 'WAF, ALB, CloudWatch, Grafana',
          detail:
            'Operation of WAF, ALB, and Security Groups; HTTP/REST anomaly detection in CloudWatch (Logs Insights) and automated Grafana alerts.',
          tags: ['WAF', 'ALB', 'Security Groups', 'CloudWatch', 'Grafana'],
        },
        {
          id: 'code',
          icon: 'bolt',
          accent: 'amber',
          title: 'Python & Databases',
          short: 'Automation, MySQL, PostgreSQL',
          detail:
            'Python automations (plus basic PHP support) cutting resolution times; complex queries and stored procedures across MySQL and PostgreSQL.',
          tags: ['Python', 'MySQL', 'PostgreSQL', 'DBeaver', 'PHP (basic)'],
        },
        {
          id: 'ops',
          icon: 'check',
          accent: 'violet',
          title: 'SLA & Regulated Ops',
          short: 'JIRA N1-N2, Video-ID, M365',
          detail:
            'SLA incident & release workflows in JIRA Scrum/JSM, Git/Bitbucket, and Postman; regulated video-identification verification and M365 admin.',
          tags: ['JIRA Scrum/JSM', 'Git/Bitbucket', 'Postman', 'Video-ID', 'M365'],
        },
      ],
      dossier: {
        eyebrow: 'Production Experience',
        title: 'Application Support Engineer',
        subtitle: 'DIGITELTS by Madison (Digitel on Trusted Services) · Valladolid',
        period: '05/2024 - Present · Intern → Permanent (11/2024)',
        summary:
          'Advanced technical support, AWS cloud operations, and reliability for regulated B2B digital trust services under strict SLAs.',
        highlights: [
          {
            label: 'AWS Infrastructure',
            text: 'Administration and production support of EC2, Lambda, ECS/Fargate, App Runner, API Gateway, and S3 across REST microservices.',
          },
          {
            label: 'Edge defense & tracing',
            text: 'HTTP/API anomaly monitoring, WAF/ALB/Security Groups operation, and REST traceability via CloudWatch (Logs Insights, Metrics).',
          },
          {
            label: 'Grafana alerting',
            text: 'Alert definition and monitoring automation for traffic volume thresholds and database-driven incidents.',
          },
          {
            label: 'Python & SQL',
            text: 'Python automations (and basic PHP support) to reduce N1-N2 resolution times; optimized queries and stored procedures in MySQL/PostgreSQL (DBeaver).',
          },
          {
            label: 'Operations & compliance',
            text: 'JIRA Scrum/JSM, Git/Bitbucket, Postman, M365/SharePoint administration, and regulated video-identification compliance verification.',
          },
        ],
        tags: ['AWS', 'WAF/ALB', 'CloudWatch', 'Grafana', 'Python', 'MySQL', 'PostgreSQL', 'JIRA', 'Git'],
      },
    },
    earlierRoles: [
      {
        role: 'Phone Agent (Banking Reactivation)',
        company: 'Madison MK · Valladolid',
        period: '2021',
        short: 'Financial products management (Cetelem, Xfera Consumer Finance, Cajamar Consumo).',
      },
      {
        role: 'Internship: Quality Assistant (SPC)',
        company: 'Creditex · Trujillo, Peru',
        period: '2018',
        short: 'Statistical process control (SPC), quality documentation, and lab equipment calibration.',
      },
    ],
    sovereign: {
      title: 'Sovereign AI',
      status: 'In progress',
      period: '2026 - Present',
      pitch: 'GDPR-by-design multi-tenant AI middleware for document automation with zero PII leaks and deterministic tax math.',
      steps: [
        {
          id: 'shield',
          step: '01',
          icon: 'shield',
          accent: 'emerald',
          label: 'PII Shield',
          short: 'Presidio ES + DNI/IBAN',
          detail:
            'Fail-closed hybrid filter masking Spanish DNI, NIE, IBAN, and personal names in memory before any text reaches the LLM or database.',
          tech: ['Microsoft Presidio ES', 'Deterministic rules', 'In-memory round-trip'],
        },
        {
          id: 'graph',
          step: '02',
          icon: 'spark',
          accent: 'sky',
          label: 'LangGraph',
          short: 'JSON Extraction',
          detail:
            '4-node orchestration with Pydantic Structured Outputs, auto-repair retries, and pluggable LLMs (local Ollama or Zero-Retention EU APIs).',
          tech: ['LangGraph', 'FastAPI', 'Pydantic', 'Ollama / EU API'],
        },
        {
          id: 'mcp',
          step: '03',
          icon: 'cpu',
          accent: 'amber',
          label: 'Tax MCP',
          short: 'Deterministic Math',
          detail:
            'The LLM never calculates taxes: deterministic Python MCP tools (Decimal) validate Spanish NIF/CIF and compute exact VAT/withholding.',
          tech: ['MCP Server', 'Python Decimal', 'NIF/CIF Validator'],
        },
        {
          id: 'trust',
          step: '04',
          icon: 'lock',
          accent: 'violet',
          label: 'HITL + RLS',
          short: 'Zero-Trust & Rust Edge',
          detail:
            'Human approval queue (GDPR Art. 22), PostgreSQL 16 RLS + pgvector isolation, Argon2id/Ed25519/TOTP auth, append-only audit, and a read-only Rust edge agent.',
          tech: ['PostgreSQL RLS', 'pgvector', 'Argon2id + Ed25519', 'React 19', 'Rust Edge'],
        },
      ],
      dossier: {
        eyebrow: 'Flagship Engineering Project',
        title: 'Sovereign AI: GDPR-by-Design Multi-Tenant Core',
        subtitle: '80/20 Architecture: Python/FastAPI Core · React 19 Console · Rust Edge Agent',
        period: '2026 - Active development',
        summary:
          'Enterprise middleware enabling companies to automate invoices and documents with AI without leaking personal data, cleanly separating LLM extraction from deterministic tax math and security.',
        highlights: [
          {
            label: 'sovereign-ai-core (Backend)',
            text: 'Async FastAPI, LangGraph, fail-closed Microsoft Presidio ES, deterministic Python Decimal MCP tax server, and PostgreSQL 16 with Row-Level Security + pgvector.',
          },
          {
            label: 'Zero-Trust Security',
            text: 'Argon2id, Ed25519 JWT, HttpOnly + CSRF cookies, Refresh Token Rotation, TOTP 2FA, RBAC with Segregation of Duties (SoD), append-only audit log, and Right to Erasure (Art. 17).',
          },
          {
            label: 'sovereign-console (Frontend)',
            text: 'Bilingual ES/EN console in React 19, TypeScript, TanStack Router/Query, and shadcn/ui covering orchestration, HITL approvals, document vault, and audit logs.',
          },
          {
            label: 'sovereign-edge-agent (Rust)',
            text: 'Ultralight on-premise Rust binary with a read-only SQL firewall for legacy ERPs without exposing inbound ports.',
          },
        ],
        tags: ['Python', 'FastAPI', 'LangGraph', 'MCP', 'Presidio', 'PostgreSQL RLS', 'React 19', 'Rust'],
      },
    },
    ecosystem: {
      title: 'carlosdiaz.pro & CD / learn',
      status: 'Active',
      period: '2025 - Present',
      pitch: 'Hands-on full-stack lab and open bilingual hub documenting architecture, deployments, and real production fixes.',
      tags: ['React 19', 'TypeScript', 'FastAPI', 'Docker', 'Nginx / TLS', 'Astro / Starlight'],
      links: [
        { label: 'carlosdiaz.pro', href: 'https://carlosdiaz.pro' },
        { label: 'learn.carlosdiaz.pro', href: 'https://learn.carlosdiaz.pro/en/' },
      ],
      dossier: {
        eyebrow: 'Personal Ecosystem',
        title: 'carlosdiaz.pro & CD / learn',
        subtitle: 'Full-Stack Lab · Learning in Public (ES/EN)',
        period: '2025 - Present',
        summary:
          'Live hands-on environment covering frontend engineering, REST APIs, databases, Docker containers, Nginx/TLS deployments, and open technical writing.',
        highlights: [
          {
            label: 'Full-Stack Portfolio',
            text: 'React 19 + TypeScript + Tailwind CSS 4 + Framer Motion SPA built alongside a decoupled FastAPI, MySQL, and Docker backend architecture.',
          },
          {
            label: 'CD / learn',
            text: 'Bilingual public knowledge base built with Astro, Starlight, and Pagefind documenting networking, DNS/TLS, security best practices, and real troubleshooting.',
          },
        ],
        tags: ['React 19', 'TypeScript', 'FastAPI', 'MySQL', 'Docker', 'Nginx/TLS', 'Astro', 'Vercel'],
        links: [
          { label: 'Open learn.carlosdiaz.pro', href: 'https://learn.carlosdiaz.pro/en/' },
          { label: 'GitHub @carlosdg9', href: 'https://github.com/carlosdg9' },
        ],
      },
    },
    stackTabs: [
      {
        id: 'production',
        icon: 'cloud',
        label: 'Production',
        caption: 'Technologies I operate daily in real SLA environments',
        items: [
          { name: 'AWS', context: 'EC2 · Lambda · ECS/Fargate · S3 · App Runner · API GW', level: 'Daily' },
          { name: 'WAF · ALB · SG', context: 'Perimeter security & traffic routing', level: 'Daily' },
          { name: 'CloudWatch & Grafana', context: 'Logs Insights, metrics & alerting', level: 'Daily' },
          { name: 'Python & SQL', context: 'Automations, complex queries & procedures', level: 'Daily' },
          { name: 'MySQL & PostgreSQL', context: 'Traceability & administration (DBeaver)', level: 'Intermediate' },
          { name: 'Git & Operations', context: 'Bitbucket, JIRA Scrum/JSM, Postman, deployments', level: 'Daily' },
        ],
      },
      {
        id: 'dev',
        icon: 'terminal',
        label: 'Dev & AI',
        caption: 'Stack I build with across Sovereign AI and my web ecosystem',
        items: [
          { name: 'FastAPI', context: 'Async REST APIs, Pydantic, SQLAlchemy', level: 'Projects' },
          { name: 'React 19 & TypeScript', context: 'Modern SPAs, Tailwind, Framer Motion', level: 'Projects' },
          { name: 'LangGraph & MCP', context: 'Agentic workflows & deterministic tools', level: 'Projects' },
          { name: 'PostgreSQL RLS + pgvector', context: 'Multi-tenant isolation & vectors', level: 'Projects' },
          { name: 'Docker & Nginx', context: 'Containerization, reverse proxy & TLS', level: 'Projects' },
          { name: 'Rust & PHP', context: 'Read-only edge connector / support tasks', level: 'Basic / Applied' },
        ],
      },
      {
        id: 'security',
        icon: 'shield',
        label: 'Security & Data',
        caption: 'Active training in security best practices, privacy, and reporting',
        items: [
          { name: 'Security Best Practices', context: 'Defensive design, access control, and preventive security for web & AI services', level: 'Focus' },
          { name: 'GDPR-by-design', context: 'Presidio PII, append-only audit, Zero-Trust', level: 'Projects' },
          { name: 'CyberOps (Cisco)', context: 'Security operations · 200-201 track', level: 'In progress' },
          { name: 'Nebrija Cybersecurity', context: '250h · 10 ECTS certified', level: 'Certified' },
          { name: 'Microsoft 365 & Power BI', context: 'SharePoint, permissions & reporting', level: 'Applied' },
        ],
      },
    ],
    academic: [
      {
        title: 'B.Sc. in Computer Engineering',
        org: 'Universitat Oberta de Catalunya (UOC)',
        period: '10/2026',
        meta: 'In progress',
        active: true,
      },
      { title: 'Higher Technical Degree in Multiplatform App Dev (DAM)', org: 'Universae · Valladolid', period: '2026' },
      { title: 'Industrial Engineering', org: 'Universidad Privada del Norte · Peru', period: '2014 - 2018' },
    ],
    training: [
      { title: 'CyberOps Associate (200-201)', org: 'Cisco Networking Academy', period: '2026', meta: 'In progress', active: true },
      { title: 'English for IT 1', org: 'Cisco Networking Academy', period: '2026', meta: 'In progress', active: true },
      { title: 'Cybersecurity Fundamentals', org: 'Universidad de Nebrija', period: '2024', meta: '250h · 10 ECTS' },
      { title: 'Python Programming', org: 'PUE DATA · Valladolid', period: '2023', meta: '150h' },
      { title: 'Power BI', org: 'GDC SLU', period: '2025', meta: '16h' },
    ],
    languages: [
      { name: 'Spanish', level: 'Native', percent: 100 },
      { name: 'English', level: 'Intermediate · English for IT', percent: 68 },
    ],
    goal: {
      title: 'Next Chapter',
      text: 'Growing into full-stack development, cloud, and secure AI solutions, combining production experience with demonstrable projects.',
      tags: ['Full-Stack', 'Cloud & DevOps', 'Security Best Practices'],
    },
  },
}

export function getCvInteractive(lang: Language): CvInteractiveContent {
  return lang === 'es' ? CV_INTERACTIVE.es : CV_INTERACTIVE.en
}
