# Arquitectura — portfolio

## Resumen

Aplicación web fullstack desacoplada en dos despliegues independientes:

- **Frontend (`carlosdiaz.pro`):** SPA en React 19 + Vite servida por Vercel con HTTPS automático.
- **Backend (`api.carlosdiaz.pro`):** API REST en FastAPI dentro de Docker en AWS EC2, expuesta únicamente a través de Nginx (reverse proxy + TLS con Certbot) y conectada a MySQL 8.4 en red interna Docker y a AWS S3 para almacenamiento de imágenes.

Para el detalle completo de red (DNS en Porkbun, TLS, CORS y Nginx), ver [flujo-comunicaciones.md](./flujo-comunicaciones.md).

## Componentes Principales

- `frontend/`: Interfaz pública del portfolio (`/`), proyecto destacado en vivo **Novedades Tech** integrado en la sección `Proyectos` (`PulseProjectShowcase`), aplicación completa en `/tech-news` (redirección automática desde `/pulse` y `/radar`), consumo solo lectura de `https://data.carlosdiaz.pro` validado con Zod, ficha de extracción interactiva (`NewsDetailDrawer`), mapa global WebGL 3D/2D con `cobe` mostrando orígenes reales y países mencionados, selector i18n en 6 idiomas (`es`, `en`, `pl`, `de`, `fr`, `it`), transición de tema con View Transitions API, currículum técnico interactivo (`/cv`) y panel `/admin`. Consume la API mediante `fetch` + TanStack React Query.
- `backend/`: API FastAPI con autenticación JWT de administrador único, verificación efímera OAuth2/OIDC con LinkedIn para desbloqueo de datos directos del CV (sin cookies ni almacenamiento de PII), rate limiting (`slowapi`), ORM SQLAlchemy 2.0 + Alembic y subida/presigned URLs en AWS S3 (`boto3`).
- `db` (MySQL 8.4): Persistencia relacional de `Project` y `ProjectImage`, accesible solo en la red privada de Docker.
- `S3`: Almacenamiento de objetos para imágenes de proyectos (`projects/{project_id}/{uuid}.{ext}`) y distribución opcional del PDF privado del CV mediante URLs pre-firmadas de corta duración.

## Flujo de Datos

```mermaid
flowchart LR
  User["Navegador"] -->|HTTPS| Vercel["Vercel (React SPA)"]
  User -->|HTTPS api.carlosdiaz.pro| Nginx["EC2 Nginx :443"]
  Nginx -->|HTTP localhost:8000| API["FastAPI (Docker)"]
  API --> MySQL["MySQL 8.4 (Docker)"]
  API -->|boto3| S3["AWS S3 (Imágenes)"]
```

## Decisiones (ADRs)

Ver [adr/](./adr/).
