# Mapa de Contexto — portfolio

Índice rápido para localizar módulos y responsabilidades sin escanear el repositorio completo.

## Backend (`backend/`)

| Ruta | Responsabilidad | Puntos de entrada |
| :--- | :--- | :--- |
| `backend/app/main.py` | Instancia FastAPI, CORS, rate limiter (`slowapi`), registro de routers y `/health` | `app` |
| `backend/app/core/config.py` | Carga y validación de variables de entorno (`Settings`) | `settings` |
| `backend/app/core/security.py` | Hash/verificación `bcrypt`, emisión/validación JWT y dependencia `get_current_admin` | `get_current_admin`, `create_access_token` |
| `backend/app/core/s3.py` | Cliente `boto3` para subida y borrado de imágenes en S3 | `get_s3_client` |
| `backend/app/db/session.py` | Engine SQLAlchemy y sesión por petición | `get_db` |
| `backend/app/models/project.py` | Modelos ORM `Project` y `ProjectImage` | `Project`, `ProjectImage` |
| `backend/app/schemas/project.py` | Esquemas Pydantic (`ProjectCreate`, `ProjectUpdate`, `ProjectOut`, `ProjectImageOut`) | — |
| `backend/app/schemas/cv.py` | Esquemas Pydantic para acceso y desbloqueo OAuth del CV (`CvAccessStatusOut`, `LinkedInAuthorizeOut`, `LinkedInExchangeIn`, `CvUnlockedOut`) | — |
| `backend/app/api/auth.py` | Login admin con rate limit (`5/minute`) y JWT Bearer | `POST /auth/login` |
| `backend/app/api/cv.py` | Verificación efímera con LinkedIn OpenID Connect (sin cookies) y desbloqueo de contacto directo / PDF del CV | `/cv/status`, `/cv/linkedin/authorize`, `/cv/linkedin/exchange` |
| `backend/app/api/projects.py` | CRUD de proyectos (lectura pública, escritura protegida por JWT) | `/projects` |
| `backend/app/api/uploads.py` | Subida y borrado de imágenes en S3 (JPEG/PNG/WebP, máx. 5 MB) | `/projects/{id}/images` |
| `backend/alembic/` | Migraciones de esquema de MySQL | `alembic.ini` |
| `backend/docker-compose*.yml` | Orquestación de `api` + `db` (MySQL 8.4) para local y producción | `docker-compose.yml`, `docker-compose.prod.yml` |

## Frontend (`frontend/`)

| Ruta | Responsabilidad | Puntos de entrada |
| :--- | :--- | :--- |
| `frontend/src/main.tsx` | Montaje de React y providers globales (`QueryClient`, `Theme`, `Language`) | `main.tsx` |
| `frontend/src/AppRouter.tsx` | Enrutador principal con carga diferida (`lazy` + `Suspense`) de `/cv`, `/tech-news` (con redirects desde `/pulse` y `/radar` preservando query params) y `/admin` | `AppRouter.tsx` |
| `frontend/src/App.tsx` | Composición de rutas públicas y sección principal | `App.tsx` |
| `frontend/src/sections/` | Secciones de la landing (`Hero`, `About`, `Projects`, `Contact`), incluyendo la tarjeta viva de **Novedades Tech** (`PulseProjectShowcase`) integrada en `Projects` | `Projects.tsx` |
| `frontend/src/pulse/` | Aplicación `/tech-news` (**Novedades Tech** / *What's New in Tech*): explorador curado con vista rápida / ficha de extracción (`NewsDetailDrawer`), filtros por categoría/prioridad/método/país, planeta 3D/2D WebGL (`cobe`) sin arcos mostrando orígenes reales y países mencionados (`PulseGlobe`, `PulseNetworkView`) e inspector de arquitectura | `PulsePage.tsx` |
| `frontend/src/cv/` | CV interactivo bilingüe `/cv` con widgets Bento, pipeline táctil de Sovereign AI y bottom-sheet móvil por pulsación (`CvPage`, `cvData`, `CvIcons`, `DetailSheet`) | `CvPage.tsx` |
| `frontend/src/admin/` | Panel de administración (`AdminApp`, `AdminLogin`, `AdminDashboard`, `ProjectForm`) | `AdminApp.tsx` |
| `frontend/src/components/` | Componentes visuales reutilizables (`NavBar`, `LanguageSwitcher`, `ThemeToggleButton`, `PulseProjectShowcase`, `IntelBanner`, `Panel`, `Footer`, `GlassPanel`, `BackgroundGlow`, `RevealOnScroll`) | `PulseProjectShowcase.tsx` |
| `frontend/src/lib/` | Cliente HTTP (`api.ts`), radar técnico con Zod (`radar.ts`), auth (`auth.ts`), proyectos destacados (`projects.ts`), tema con View Transitions (`theme.tsx`, `theme-context.ts`) e i18n en 6 idiomas ES/EN/PL/DE/FR/IT (`i18n.tsx`, `language.ts`) | `api.ts`, `radar.ts`, `auth.ts` |

## Raíz y Despliegue

| Ruta | Responsabilidad |
| :--- | :--- |
| `vercel.json` | Configuración de build y salida (`frontend/dist`) en Vercel |
| `docs/` | Documentación técnica local (enlazada al vault en `formation/40_projects/portfolio`) |
