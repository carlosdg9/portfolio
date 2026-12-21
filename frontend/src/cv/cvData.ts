import type { Language } from '../lib/language'

export interface CvExperienceItem {
  role: string
  company: string
  meta: string
  period: string
  bullets: string[]
}

export interface CvEarlierExperienceItem {
  role: string
  company: string
  period: string
  summary: string
}

export interface CvProjectItem {
  name: string
  status: string
  urlLabel?: string
  href?: string
  period: string
  description: string
  stack: string[]
}

export interface CvStackGroup {
  label: string
  items: string[]
}

export interface CvEducationItem {
  title: string
  institution: string
  period: string
  badge?: string
}

export interface CvLocaleContent {
  backToPortfolio: string
  roleHeadline: string
  location: string
  sections: {
    summary: string
    experience: string
    earlierExperience: string
    projects: string
    stack: string
    academicEducation: string
    additionalTraining: string
    languages: string
  }
  summary: string
  experience: CvExperienceItem[]
  earlierExperience: CvEarlierExperienceItem[]
  projects: CvProjectItem[]
  stackGroups: CvStackGroup[]
  academicEducation: CvEducationItem[]
  additionalTraining: CvEducationItem[]
  languages: { name: string; level: string }[]
}

export const CV_CONTENT: Record<Language, CvLocaleContent> = {
  es: {
    backToPortfolio: 'carlosdiaz.pro',
    roleHeadline: 'Application Support Engineer · Cloud (AWS), Automatización & Desarrollo',
    location: 'Valladolid, España',
    sections: {
      summary: 'Perfil',
      experience: 'Experiencia Profesional',
      earlierExperience: 'Trayectoria Previa',
      projects: 'Proyectos de Ingeniería Propios',
      stack: 'Stack Técnico',
      academicEducation: 'Formación Académica',
      additionalTraining: 'Formación Complementaria y Certificaciones',
      languages: 'Idiomas',
    },
    summary:
      'Opero y monitorizo infraestructura AWS en producción (EC2, Lambda, ECS/Fargate, WAF) y desarrollo automatizaciones en Python y SQL para entornos B2B regulados bajo acuerdos SLA en DIGITELTS by Madison. Fuera del trabajo construyo proyectos propios full-stack y de orquestación IA con seguridad y privacidad por diseño (Sovereign AI y carlosdiaz.pro). Técnico Superior en DAM, con formación certificada en ciberseguridad (250 h) y CyberOps Associate en curso. Objetivo: crecer hacia desarrollo backend/full-stack y DevOps con administración, hardening y configuración segura de servidores Linux.',
    experience: [
      {
        role: 'Application Support Engineer',
        company: 'DIGITELTS by Madison (Digitel on Trusted Services)',
        meta: 'Valladolid · Prácticas → Contrato indefinido (11/2024)',
        period: '05/2024 — Actualidad',
        bullets: [
          'Administración y soporte en producción de servicios AWS (EC2, Lambda, ECS/Fargate, App Runner, API Gateway y S3) sobre arquitecturas de microservicios comunicadas vía APIs REST.',
          'Monitorización de logs HTTP/API y métricas de tráfico para detección de anomalías de seguridad; operación de WAF, ALB y Security Groups; trazabilidad REST con CloudWatch (Logs Insights, Metrics).',
          'Definición de alertas y automatización de monitorización con Grafana (umbrales de volumen e incidencias originadas en base de datos).',
          'Desarrollo de automatizaciones y casos de uso en Python (y soporte básico en PHP) para reducir tiempos de resolución de incidencias.',
          'Administración de bases de datos relacionales MySQL y PostgreSQL (nivel intermedio, DBeaver): trazabilidad, consultas complejas orientadas a eficiencia y procedimientos almacenados.',
          'Gestión de incidencias y evolutivos bajo SLA (N1–N2) en JIRA Scrum/Dev y JIRA Service Management; control de versiones con Git/Bitbucket y pruebas de endpoints con Postman.',
          'Verificación de procesos de vídeo-identificación conforme a normativa, elaboración de informes técnicos y administración de Microsoft 365 (SharePoint, Outlook y permisos).',
        ],
      },
    ],
    earlierExperience: [
      {
        role: 'Agente Telefónico — Reactivación Bancaria',
        company: 'Madison MK · Valladolid',
        period: '01/2021 — 12/2021',
        summary: 'Gestión de productos financieros (Cetelem, Xfera Consumer Finance y Cajamar Consumo).',
      },
      {
        role: 'Prácticas — Asistente de Calidad',
        company: 'Creditex · Trujillo, Perú',
        period: '2018',
        summary: 'Control estadístico de procesos (SPC), documentación de calidad y calibración de equipos de laboratorio.',
      },
    ],
    projects: [
      {
        name: 'Sovereign AI — Middleware Multi-Tenant de Orquestación IA (RGPD-by-design)',
        status: 'En desarrollo',
        period: '2026 — Actualidad',
        description:
          'Núcleo empresarial para automatización documental con IA separando extracción semántica de cálculo y privacidad determinista: escudo híbrido fail-closed de PII española (Microsoft Presidio ES + reglas DNI/IBAN en memoria), flujo LangGraph de 4 nodos con salidas estructuradas, servidor MCP en Python (Decimal para IVA/IRPF y validación NIF/CIF), cola transaccional de supervisión humana (HITL), aislamiento PostgreSQL 16 (Row-Level Security + pgvector), autenticación Zero-Trust (Argon2id, JWT Ed25519, cookies HttpOnly + CSRF, TOTP 2FA y auditoría inmutable), consola React 19 y conector local read-only en Rust.',
        stack: [
          'Python',
          'FastAPI',
          'LangGraph',
          'MCP',
          'Microsoft Presidio',
          'PostgreSQL (RLS + pgvector)',
          'React 19',
          'TypeScript',
          'Rust',
        ],
      },
      {
        name: 'carlosdiaz.pro & CD / learn — Portfolio Full-Stack y Documentación Abierta',
        status: 'Activo',
        urlLabel: 'carlosdiaz.pro',
        href: 'https://carlosdiaz.pro',
        period: '2025 — Actualidad',
        description:
          'Entorno práctico para ejercitar el ciclo completo de desarrollo y despliegue desde cero (frontend en React 19 + TypeScript, API REST en FastAPI + MySQL con Docker, administración Linux/Nginx/TLS y pruebas sobre AWS y Vercel), junto a una base pública bilingüe (learn.carlosdiaz.pro en Astro + Starlight) donde documento arquitectura, infraestructura y resolución real de problemas.',
        stack: ['React 19', 'TypeScript', 'FastAPI', 'MySQL', 'Docker', 'Linux / Nginx', 'AWS', 'Astro / Starlight'],
      },
    ],
    stackGroups: [
      {
        label: 'Cloud & Observabilidad (Producción)',
        items: [
          'AWS (EC2, Lambda, ECS/Fargate, App Runner, API Gateway, S3)',
          'WAF · ALB · Security Groups',
          'CloudWatch',
          'Grafana',
          'Linux',
        ],
      },
      {
        label: 'Lenguajes & Bases de Datos',
        items: [
          'Python',
          'SQL',
          'MySQL & PostgreSQL (intermedio · DBeaver)',
          'TypeScript',
          'PHP y Rust (nivel básico/aplicado)',
        ],
      },
      {
        label: 'Desarrollo, Arquitectura & IA',
        items: [
          'FastAPI',
          'REST APIs & Microservicios',
          'React',
          'Docker',
          'LangGraph & MCP',
          'PostgreSQL RLS / pgvector',
        ],
      },
      {
        label: 'Operación, Seguridad & Herramientas',
        items: [
          'Git / Bitbucket',
          'JIRA Scrum / JSM',
          'Postman',
          'Ciberseguridad & RGPD-by-design',
          'M365 / SharePoint',
          'Power BI',
        ],
      },
    ],
    academicEducation: [
      {
        title: 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)',
        institution: 'Universae · Valladolid',
        period: '2026',
      },
      {
        title: 'Ingeniería Industrial',
        institution: 'Universidad Privada del Norte · Perú',
        period: '2014 — 2018',
      },
    ],
    additionalTraining: [
      {
        title: 'CyberOps Associate (examen 200-201 CBROPS)',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'En curso',
      },
      {
        title: 'English for IT 1',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'En curso',
      },
      {
        title: 'Power BI (16 h · aula virtual)',
        institution: 'Gestión y Desarrollo del Conocimiento SLU',
        period: '06/2025',
      },
      {
        title: 'Introducción a la Ciberseguridad (250 h · 10 ECTS)',
        institution: 'Universidad de Nebrija',
        period: '05/2024 — 11/2024',
      },
      {
        title: 'Programación en Python (150 h)',
        institution: 'PUE DATA · Valladolid',
        period: '2023',
      },
    ],
    languages: [
      { name: 'Español', level: 'Nativo' },
      { name: 'Inglés', level: 'Intermedio (cursando English for IT — Cisco Networking Academy)' },
    ],
  },
  en: {
    backToPortfolio: 'carlosdiaz.pro',
    roleHeadline: 'Application Support Engineer · Cloud (AWS), Automation & Development',
    location: 'Valladolid, Spain',
    sections: {
      summary: 'Profile',
      experience: 'Professional Experience',
      earlierExperience: 'Earlier Experience',
      projects: 'Personal Engineering Projects',
      stack: 'Technical Stack',
      academicEducation: 'Academic Education',
      additionalTraining: 'Certifications & Additional Training',
      languages: 'Languages',
    },
    summary:
      'I operate and monitor production AWS infrastructure (EC2, Lambda, ECS/Fargate, WAF) and develop Python and SQL automations for regulated B2B environments under SLA at DIGITELTS by Madison. Outside of work, I build self-hosted full-stack systems and privacy-first AI orchestration middleware (Sovereign AI and carlosdiaz.pro). Higher Technical Degree in Multiplatform Application Development (DAM), with 250h of certified cybersecurity training and Cisco CyberOps Associate in progress. Goal: grow toward backend/full-stack development and DevOps roles focused on Linux server administration, hardening, and secure service configuration.',
    experience: [
      {
        role: 'Application Support Engineer',
        company: 'DIGITELTS by Madison (Digitel on Trusted Services)',
        meta: 'Valladolid · Intern → Permanent contract (11/2024)',
        period: '05/2024 — Present',
        bullets: [
          'Administration and production support of AWS services (EC2, Lambda, ECS/Fargate, App Runner, API Gateway, and S3) across microservices communicating via REST APIs.',
          'HTTP/API log and traffic metric monitoring for security anomaly detection; operation of WAF, ALB, and Security Groups; REST traceability with CloudWatch (Logs Insights, Metrics).',
          'Alert definition and monitoring automation with Grafana (volume thresholds and database-driven incidents).',
          'Automations and use-case development in Python (and basic-level PHP support) to reduce incident resolution times.',
          'Administration of relational databases MySQL and PostgreSQL (intermediate level, DBeaver): operational traceability, efficiency-oriented complex queries, and stored procedures.',
          'SLA-based incident and development management (N1–N2) in JIRA Scrum/Dev and JIRA Service Management; version control with Git/Bitbucket; endpoint testing with Postman.',
          'Verification of regulated video-identification workflows in compliance with standards, technical reporting/service documentation, and Microsoft 365 administration (SharePoint, Outlook, permissions).',
        ],
      },
    ],
    earlierExperience: [
      {
        role: 'Phone Agent — Banking Reactivation',
        company: 'Madison MK · Valladolid',
        period: '01/2021 — 12/2021',
        summary: 'Management of financial products: Cetelem, Xfera Consumer Finance, and Cajamar Consumo.',
      },
      {
        role: 'Internship — Quality Assistant',
        company: 'Creditex · Trujillo, Peru',
        period: '2018',
        summary: 'Statistical process control (SPC), quality documentation, and laboratory equipment calibration.',
      },
    ],
    projects: [
      {
        name: 'Sovereign AI — GDPR-by-Design Multi-Tenant AI Orchestration Middleware',
        status: 'In progress',
        period: '2026 — Present',
        description:
          'Enterprise middleware separating LLM semantic extraction from deterministic tax math and privacy protection: fail-closed hybrid Spanish PII shield (Microsoft Presidio ES + in-memory DNI/IBAN rules), 4-node LangGraph workflow with structured outputs, deterministic Python MCP server (Decimal VAT/withholding calculations and NIF/CIF validation), transactional Human-in-the-Loop (HITL) approval queue, PostgreSQL 16 isolation (Row-Level Security + pgvector), Zero-Trust auth (Argon2id, Ed25519 JWT, HttpOnly + CSRF cookies, TOTP 2FA, immutable append-only audit log), React 19 console, and a read-only Rust on-premise edge connector.',
        stack: [
          'Python',
          'FastAPI',
          'LangGraph',
          'MCP',
          'Microsoft Presidio',
          'PostgreSQL (RLS + pgvector)',
          'React 19',
          'TypeScript',
          'Rust',
        ],
      },
      {
        name: 'carlosdiaz.pro & CD / learn — Full-Stack Portfolio & Open Knowledge Base',
        status: 'Active',
        urlLabel: 'carlosdiaz.pro',
        href: 'https://carlosdiaz.pro',
        period: '2025 — Present',
        description:
          'Hands-on project practicing the full software lifecycle from scratch (React 19 + TypeScript frontend, Dockerized FastAPI + MySQL REST API, Linux/Nginx/TLS administration, and deployments across AWS and Vercel), paired with a bilingual public engineering hub (learn.carlosdiaz.pro built with Astro + Starlight) documenting architecture and real troubleshooting.',
        stack: ['React 19', 'TypeScript', 'FastAPI', 'MySQL', 'Docker', 'Linux / Nginx', 'AWS', 'Astro / Starlight'],
      },
    ],
    stackGroups: [
      {
        label: 'Cloud & Observability (Production)',
        items: [
          'AWS (EC2, Lambda, ECS/Fargate, App Runner, API Gateway, S3)',
          'WAF · ALB · Security Groups',
          'CloudWatch',
          'Grafana',
          'Linux',
        ],
      },
      {
        label: 'Languages & Databases',
        items: [
          'Python',
          'SQL',
          'MySQL & PostgreSQL (intermediate · DBeaver)',
          'TypeScript',
          'PHP & Rust (basic / applied)',
        ],
      },
      {
        label: 'Development, Architecture & AI',
        items: [
          'FastAPI',
          'REST APIs & Microservices',
          'React',
          'Docker',
          'LangGraph & MCP',
          'PostgreSQL RLS / pgvector',
        ],
      },
      {
        label: 'Operations, Security & Tooling',
        items: [
          'Git / Bitbucket',
          'JIRA Scrum / JSM',
          'Postman',
          'Cybersecurity & GDPR-by-design',
          'M365 / SharePoint',
          'Power BI',
        ],
      },
    ],
    academicEducation: [
      {
        title: 'Higher Technical Degree in Multiplatform Application Development (DAM)',
        institution: 'Universae · Valladolid',
        period: '2026',
      },
      {
        title: 'Industrial Engineering',
        institution: 'Universidad Privada del Norte · Peru',
        period: '2014 — 2018',
      },
    ],
    additionalTraining: [
      {
        title: 'CyberOps Associate (exam 200-201 CBROPS)',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'In progress',
      },
      {
        title: 'English for IT 1',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'In progress',
      },
      {
        title: 'Power BI (16h · virtual classroom)',
        institution: 'Gestión y Desarrollo del Conocimiento SLU',
        period: '06/2025',
      },
      {
        title: 'Introduction to Cybersecurity (250h · 10 ECTS)',
        institution: 'Universidad de Nebrija',
        period: '05/2024 — 11/2024',
      },
      {
        title: 'Python Programming (150h)',
        institution: 'PUE DATA · Valladolid',
        period: '2023',
      },
    ],
    languages: [
      { name: 'Spanish', level: 'Native' },
      { name: 'English', level: 'Intermediate (currently taking English for IT — Cisco Networking Academy)' },
    ],
  },
}
