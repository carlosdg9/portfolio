import type { Language } from '../lib/language'

export interface CvExperienceItem {
  role: string
  company: string
  meta: string
  period: string
  bullets: string[]
}

export interface CvProjectItem {
  name: string
  urlLabel: string
  href: string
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
  gate: {
    title: string
    subtitle: string
    linkedinCta: string
    verifying: string
    fallbackLabel: string
    fallbackEmailSubject: string
    privacyNote: string
    pendingSetupNote: string
    directLinkedinCta: string
    directEmailCta: string
    unlockedBadge: string
    unlockedSubtitle: string
    downloadPdfCta: string
    errorAuth: string
  }
  sections: {
    summary: string
    experience: string
    projects: string
    stack: string
    education: string
    languages: string
  }
  summary: string
  experience: CvExperienceItem[]
  projects: CvProjectItem[]
  stackGroups: CvStackGroup[]
  education: CvEducationItem[]
  languages: { name: string; level: string }[]
}

export const CV_CONTENT: Record<Language, CvLocaleContent> = {
  es: {
    backToPortfolio: 'carlosdiaz.pro',
    roleHeadline: 'Application Support Engineer · Cloud, DevOps & Full-Stack',
    location: 'Valladolid, España',
    gate: {
      title: 'Versión PDF completa (1 pág. A4 · ATS-friendly)',
      subtitle:
        'Esta vista web es pública y sin ruido. Verifica tu perfil con LinkedIn en un clic para incluir mis datos de contacto directo y descargar el PDF listo para ATS.',
      linkedinCta: 'Desbloquear PDF con LinkedIn',
      verifying: 'Verificando perfil con LinkedIn...',
      fallbackLabel: 'Pedir por correo',
      fallbackEmailSubject: 'Solicitud de CV completo — Carlos Díaz',
      privacyNote:
        'Verificación efímera vía LinkedIn OpenID Connect · Cero cookies de rastreo y sin almacenar tu correo en base de datos.',
      pendingSetupNote:
        'La validación OAuth de LinkedIn está pendiente de activar credenciales en el entorno actual. Puedes solicitar el PDF directo por LinkedIn o correo:',
      directLinkedinCta: 'Escribir por LinkedIn',
      directEmailCta: 'Solicitar por email',
      unlockedBadge: 'Acceso verificado',
      unlockedSubtitle:
        'Datos de contacto directo añadidos a la cabecera del documento. Pulsa para guardar o exportar el PDF A4 de 1 página.',
      downloadPdfCta: 'Descargar / Guardar PDF (A4)',
      errorAuth: 'No se pudo completar la verificación con LinkedIn. Inténtalo de nuevo o solicítalo por correo.',
    },
    sections: {
      summary: 'Perfil',
      experience: 'Experiencia Profesional',
      projects: 'Arquitectura y Proyectos Propios',
      stack: 'Stack Técnico',
      education: 'Formación y Certificaciones',
      languages: 'Idiomas',
    },
    summary:
      'Ingeniero de Soporte de Aplicaciones y Desarrollador con más de 2 años operando infraestructura AWS en producción (EC2, Lambda, ECS/Fargate, WAF, ALB) y desarrollando automatizaciones en Python y SQL para entornos B2B bajo SLA. Constructor de arquitecturas full-stack propias sobre Linux con integración de agentes de IA. Enfocado en ingeniería Cloud/DevOps, administración y hardening de servidores Linux y seguridad operativa.',
    experience: [
      {
        role: 'Application Support Engineer',
        company: 'DIGITELTS by Madison',
        meta: 'Valladolid · Prácticas → Contrato indefinido (11/2024)',
        period: '05/2024 — Actualidad',
        bullets: [
          'Operación y soporte en producción sobre AWS (EC2, Lambda, ECS/Fargate, App Runner, API Gateway y S3) en arquitecturas de microservicios comunicadas vía APIs REST.',
          'Seguridad perimetral y observabilidad: gestión de WAF, ALB y Security Groups, trazabilidad HTTP/REST en CloudWatch (Logs Insights) y alertas automatizadas en Grafana.',
          'Desarrollo de automatizaciones y herramientas internas en Python para diagnóstico operativo y reducción de tiempos de resolución bajo acuerdos SLA (N1/N2).',
          'Administración de bases de datos MySQL y PostgreSQL en producción: consultas optimizadas, trazabilidad transaccional y procedimientos almacenados.',
          'Gestión ágil de incidencias y entregas (JIRA Scrum / JSM, Git/Bitbucket, Postman), administración Microsoft 365 y verificación técnica de flujos regulados.',
        ],
      },
    ],
    projects: [
      {
        name: 'carlosdiaz.pro — Plataforma Full-Stack & Cloud',
        urlLabel: 'carlosdiaz.pro',
        href: 'https://carlosdiaz.pro',
        period: '2025 — Actualidad',
        description:
          'Arquitectura desacoplada configurada desde cero: SPA en React 19 + TypeScript y API REST en FastAPI + SQLAlchemy + MySQL 8.4 contenerizada con Docker en AWS EC2 detrás de Nginx/TLS, almacenamiento en S3 e integración de flujos con LLMs orientados a SaaS.',
        stack: ['FastAPI', 'Python', 'React', 'TypeScript', 'Docker', 'AWS EC2/S3', 'Nginx', 'MySQL'],
      },
      {
        name: 'CD / learn — Documentación Técnica Abierta',
        urlLabel: 'learn.carlosdiaz.pro',
        href: 'https://learn.carlosdiaz.pro/',
        period: '2026 — Actualidad',
        description:
          'Base de conocimiento pública bilingüe (ES/EN) sobre arquitectura de software, despliegues en nube, hardening Linux y resolución real de incidencias en producción.',
        stack: ['Astro', 'Starlight', 'TypeScript', 'Pagefind', 'Docs-as-Code'],
      },
    ],
    stackGroups: [
      {
        label: 'Cloud & Infra',
        items: ['AWS (EC2, ECS/Fargate, Lambda, S3, App Runner, API Gateway)', 'WAF · ALB · Security Groups', 'Linux', 'Docker', 'Nginx'],
      },
      {
        label: 'Backend & Datos',
        items: ['Python', 'FastAPI', 'SQL', 'MySQL', 'PostgreSQL', 'REST APIs'],
      },
      {
        label: 'Observabilidad & SecOps',
        items: ['Grafana', 'CloudWatch', 'Linux Hardening', 'CyberOps', 'Git / Bitbucket', 'JIRA / JSM'],
      },
      {
        label: 'Frontend & IA',
        items: ['TypeScript', 'React', 'Tailwind CSS', 'LLM APIs', 'Agentic Workflows'],
      },
    ],
    education: [
      {
        title: 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)',
        institution: 'Universae · Valladolid',
        period: '2026',
      },
      {
        title: 'CyberOps Associate (200-201 CBROPS)',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'En curso',
      },
      {
        title: 'Introducción a la Ciberseguridad (250 h · 10 ECTS)',
        institution: 'Universidad de Nebrija',
        period: '2024',
      },
      {
        title: 'Programación en Python (150 h)',
        institution: 'PUE DATA · Valladolid',
        period: '2023',
      },
      {
        title: 'Ingeniería Industrial (estudios universitarios)',
        institution: 'Universidad Privada del Norte',
        period: '2014 — 2018',
      },
    ],
    languages: [
      { name: 'Español', level: 'Nativo' },
      { name: 'Inglés', level: 'Intermedio técnico (Cisco English for IT)' },
    ],
  },
  en: {
    backToPortfolio: 'carlosdiaz.pro',
    roleHeadline: 'Application Support Engineer · Cloud, DevOps & Full-Stack',
    location: 'Valladolid, Spain',
    gate: {
      title: 'Full PDF Resume (1-page A4 · ATS-friendly)',
      subtitle:
        'This web view is public and noise-free. Verify your profile with LinkedIn in one click to include direct contact details and download the ATS-ready A4 PDF.',
      linkedinCta: 'Unlock PDF with LinkedIn',
      verifying: 'Verifying LinkedIn profile...',
      fallbackLabel: 'Request via email',
      fallbackEmailSubject: 'Full CV Request — Carlos Díaz',
      privacyNote:
        'Ephemeral verification via LinkedIn OpenID Connect · Zero tracking cookies and no email stored in any database.',
      pendingSetupNote:
        'LinkedIn OAuth credentials are not yet active in this environment. You can request the direct PDF via LinkedIn or email:',
      directLinkedinCta: 'Message on LinkedIn',
      directEmailCta: 'Request via email',
      unlockedBadge: 'Verified access',
      unlockedSubtitle:
        'Direct contact details have been added to the resume header. Click to save or export the 1-page A4 PDF.',
      downloadPdfCta: 'Download / Save PDF (A4)',
      errorAuth: 'Could not complete LinkedIn verification. Please try again or request it via email.',
    },
    sections: {
      summary: 'Summary',
      experience: 'Professional Experience',
      projects: 'Engineering & Self-Hosted Projects',
      stack: 'Technical Stack',
      education: 'Education & Certifications',
      languages: 'Languages',
    },
    summary:
      'Application Support Engineer and Developer with 2+ years operating production AWS infrastructure (EC2, Lambda, ECS/Fargate, WAF, ALB) and building Python and SQL automations for B2B environments under strict SLAs. Creator of self-hosted Linux full-stack architectures integrating AI agents. Focused on Cloud/DevOps engineering, Linux server hardening, and operational security.',
    experience: [
      {
        role: 'Application Support Engineer',
        company: 'DIGITELTS by Madison',
        meta: 'Valladolid · Internship → Permanent contract (11/2024)',
        period: '05/2024 — Present',
        bullets: [
          'Operate and support production workloads on AWS (EC2, Lambda, ECS/Fargate, App Runner, API Gateway, and S3) across distributed REST microservices.',
          'Edge security & observability: manage WAF, ALB, and Security Groups; perform HTTP/API traceability via CloudWatch (Logs Insights) and automated alerting in Grafana.',
          'Develop Python automations and operational tooling to accelerate root-cause analysis and reduce incident resolution times under N1/N2 SLAs.',
          'Administer production MySQL and PostgreSQL databases, writing optimized analytical/operational queries, stored procedures, and data traceability checks.',
          'Drive agile incident and release workflows (JIRA Scrum / JSM, Git/Bitbucket, Postman), Microsoft 365 administration, and regulated video-identification compliance checks.',
        ],
      },
    ],
    projects: [
      {
        name: 'carlosdiaz.pro — Full-Stack & Cloud Platform',
        urlLabel: 'carlosdiaz.pro',
        href: 'https://carlosdiaz.pro',
        period: '2025 — Present',
        description:
          'Decoupled production architecture built from scratch: React 19 + TypeScript SPA and Dockerized FastAPI + SQLAlchemy + MySQL 8.4 REST API on AWS EC2 behind Nginx/TLS, S3 storage, and SaaS-oriented LLM agentic workflows.',
        stack: ['FastAPI', 'Python', 'React', 'TypeScript', 'Docker', 'AWS EC2/S3', 'Nginx', 'MySQL'],
      },
      {
        name: 'CD / learn — Open Technical Knowledge Base',
        urlLabel: 'learn.carlosdiaz.pro',
        href: 'https://learn.carlosdiaz.pro/en/',
        period: '2026 — Present',
        description:
          'Bilingual (ES/EN) engineering documentation hub covering cloud architecture, Linux server hardening, deployments, and real production troubleshooting.',
        stack: ['Astro', 'Starlight', 'TypeScript', 'Pagefind', 'Docs-as-Code'],
      },
    ],
    stackGroups: [
      {
        label: 'Cloud & Infra',
        items: ['AWS (EC2, ECS/Fargate, Lambda, S3, App Runner, API Gateway)', 'WAF · ALB · Security Groups', 'Linux', 'Docker', 'Nginx'],
      },
      {
        label: 'Backend & Data',
        items: ['Python', 'FastAPI', 'SQL', 'MySQL', 'PostgreSQL', 'REST APIs'],
      },
      {
        label: 'Observability & SecOps',
        items: ['Grafana', 'CloudWatch', 'Linux Hardening', 'CyberOps', 'Git / Bitbucket', 'JIRA / JSM'],
      },
      {
        label: 'Frontend & AI',
        items: ['TypeScript', 'React', 'Tailwind CSS', 'LLM APIs', 'Agentic Workflows'],
      },
    ],
    education: [
      {
        title: 'Higher Technical Degree in Multiplatform Application Development (DAM)',
        institution: 'Universae · Valladolid',
        period: '2026',
      },
      {
        title: 'CyberOps Associate (200-201 CBROPS)',
        institution: 'Cisco Networking Academy',
        period: '2026',
        badge: 'In progress',
      },
      {
        title: 'Cybersecurity Fundamentals (250h · 10 ECTS)',
        institution: 'Universidad de Nebrija',
        period: '2024',
      },
      {
        title: 'Python Programming (150h)',
        institution: 'PUE DATA · Valladolid',
        period: '2023',
      },
      {
        title: 'Industrial Engineering (University Studies)',
        institution: 'Universidad Privada del Norte',
        period: '2014 — 2018',
      },
    ],
    languages: [
      { name: 'Spanish', level: 'Native' },
      { name: 'English', level: 'Intermediate Technical (Cisco English for IT)' },
    ],
  },
}
